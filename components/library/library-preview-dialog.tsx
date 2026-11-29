"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { LibraryItem } from "@/lib/db/schema";
import { getFileCategory } from "@/lib/file-category";

/** What the dialog shows for a file: the real thing when the browser can display it. */
type Preview =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "image" | "pdf"; url: string }
  | { kind: "text"; text: string }
  | { kind: "none" };

const MAX_PREVIEW_CHARS = 20_000;

async function buildPreview(
  item: LibraryItem,
  readFile: (id: string) => Promise<Blob | null>
): Promise<Preview> {
  const file = await readFile(item.id);

  if (!file) {
    return { kind: "missing" };
  }

  const category = getFileCategory(item.name, item.mimeType);

  if (category === "Images") {
    return { kind: "image", url: URL.createObjectURL(file) };
  }
  if (category === "PDFs") {
    return { kind: "pdf", url: URL.createObjectURL(file) };
  }
  if (category === "Code" || item.mimeType.startsWith("text/") || /\.(txt|md|csv|tsv)$/i.test(item.name)) {
    return { kind: "text", text: (await file.text()).slice(0, MAX_PREVIEW_CHARS) };
  }
  return { kind: "none" };
}

type LibraryPreviewDialogProps = {
  item: LibraryItem | null;
  onClose: () => void;
  readFile: (id: string) => Promise<Blob | null>;
  onDownload: (item: LibraryItem) => void;
};

function PreviewBody({ preview, name }: { preview: Preview; name: string }) {
  switch (preview.kind) {
    case "loading":
      return <p className="py-10 text-center text-muted-foreground text-sm">Loading…</p>;
    case "missing":
      return (
        <p className="py-10 text-center text-muted-foreground text-sm">
          This file is no longer stored in this browser, so it cannot be opened.
        </p>
      );
    case "image":
      return (
        <Image
          alt={name}
          className="mx-auto h-auto max-h-[60dvh] w-auto rounded-lg object-contain"
          height={600}
          src={preview.url}
          unoptimized
          width={800}
        />
      );
    case "pdf":
      return <iframe className="h-[60dvh] w-full rounded-lg border" src={preview.url} title={name} />;
    case "text":
      return (
        <pre className="max-h-[60dvh] overflow-auto whitespace-pre-wrap rounded-lg bg-muted p-3 text-xs">
          {preview.text}
        </pre>
      );
    default:
      return (
        <p className="py-10 text-center text-muted-foreground text-sm">
          This type of file cannot be previewed here. You can download it instead.
        </p>
      );
  }
}

/** Opens a Library file: image, PDF or text shown for real, anything else with a download button. */
export function LibraryPreviewDialog({
  item,
  onClose,
  readFile,
  onDownload,
}: LibraryPreviewDialogProps) {
  const [preview, setPreview] = useState<Preview>({ kind: "loading" });

  useEffect(() => {
    if (!item) {
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;
    setPreview({ kind: "loading" });

    buildPreview(item, readFile).then((result) => {
      if (cancelled) {
        if ("url" in result) {
          URL.revokeObjectURL(result.url);
        }
        return;
      }
      objectUrl = "url" in result ? result.url : null;
      setPreview(result);
    });

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [item, readFile]);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        onClose();
      }
    },
    [onClose]
  );

  const handleDownload = useCallback(() => {
    if (item) {
      onDownload(item);
    }
  }, [item, onDownload]);

  return (
    <Dialog onOpenChange={handleOpenChange} open={item !== null}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="truncate">{item?.name}</DialogTitle>
        </DialogHeader>
        {item ? <PreviewBody name={item.name} preview={preview} /> : null}
        <DialogFooter>
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
          {item && preview.kind !== "missing" ? (
            <Button onClick={handleDownload}>Download</Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
