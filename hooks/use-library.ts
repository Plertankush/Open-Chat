"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import { apiFetch, fetcher } from "@/lib/api/client";
import type { LibraryItem } from "@/lib/db/schema";
import { downloadBlob } from "@/lib/download";
import { deleteFile, getFile, putFile } from "@/lib/file-store";
import { createThumbnail } from "@/lib/image-thumbnail";

export const LIBRARY_URL = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/library`;

/** Biggest file the Library accepts. */
export const MAX_FILE_BYTES = 25 * 1024 * 1024;

const isDuplicate = (item: Pick<LibraryItem, "name" | "size">, file: File) =>
  item.name === file.name && item.size === file.size;

type UploadResult = "added" | "duplicate" | "failed";

/**
 * Everything the Library does: list, upload (checks size, skips duplicates, keeps the real bytes in
 * the browser's file storage), rename, remember when a file was opened, download and delete.
 */
export function useLibrary() {
  const { data, mutate } = useSWR<LibraryItem[]>(LIBRARY_URL, fetcher);
  const [isUploading, setIsUploading] = useState(false);

  const addFile = useCallback(
    async (file: File): Promise<UploadResult> => {
      const response = await apiFetch(LIBRARY_URL, {
        body: JSON.stringify({
          mimeType: file.type,
          name: file.name,
          size: file.size,
          thumbnail: file.type.startsWith("image/") ? await createThumbnail(file) : null,
        }),
        method: "POST",
      });

      if (!response.ok) {
        return "failed";
      }

      const item: LibraryItem = await response.json();

      try {
        await putFile(item.id, file);
        return "added";
      } catch {
        await apiFetch(`${LIBRARY_URL}?id=${item.id}`, { method: "DELETE" });
        return "failed";
      }
    },
    []
  );

  const upload = useCallback(
    async (files: File[]) => {
      setIsUploading(true);
      const known: Pick<LibraryItem, "name" | "size">[] = [...(data ?? [])];
      const failed: File[] = [];
      let added = 0;
      let duplicates = 0;

      for (const file of files) {
        if (known.some((item) => isDuplicate(item, file))) {
          duplicates += 1;
        } else if (file.size > MAX_FILE_BYTES) {
          failed.push(file);
          toast.error(`${file.name} is larger than 25 MB`);
        } else {
          const result = await addFile(file);
          if (result === "added") {
            added += 1;
            known.push({ name: file.name, size: file.size });
          } else {
            failed.push(file);
          }
        }
      }

      await mutate();
      setIsUploading(false);

      if (added > 0) {
        toast.success(added === 1 ? "File added to the Library" : `${added} files added to the Library`);
      }
      if (duplicates > 0) {
        toast.info(`${duplicates} already in the Library, skipped`);
      }
      const retryable = failed.filter((file) => file.size <= MAX_FILE_BYTES);
      if (retryable.length > 0) {
        toast.error(`${retryable.length} could not be saved`, {
          action: { label: "Retry", onClick: () => upload(retryable) },
        });
      }
    },
    [addFile, data, mutate]
  );

  const rename = useCallback(
    async (id: string, name: string) => {
      await apiFetch(LIBRARY_URL, { body: JSON.stringify({ id, name }), method: "PATCH" });
      await mutate();
    },
    [mutate]
  );

  const markOpened = useCallback(
    async (id: string) => {
      await apiFetch(LIBRARY_URL, { body: JSON.stringify({ id, opened: true }), method: "PATCH" });
      await mutate();
    },
    [mutate]
  );

  const readFile = useCallback((id: string) => getFile(id), []);

  const download = useCallback(async (item: LibraryItem) => {
    const file = await getFile(item.id);

    if (!file) {
      toast.error("This file is no longer stored in this browser");
      return;
    }
    downloadBlob(item.name, file);
  }, []);

  const remove = useCallback(
    async (id: string) => {
      await apiFetch(`${LIBRARY_URL}?id=${id}`, { method: "DELETE" });
      await deleteFile(id).catch(() => undefined);
      await mutate();
      toast.success("File deleted");
    },
    [mutate]
  );

  return {
    download,
    isLoading: !data,
    isUploading,
    items: data ?? [],
    markOpened,
    readFile,
    remove,
    rename,
    upload,
  };
}
