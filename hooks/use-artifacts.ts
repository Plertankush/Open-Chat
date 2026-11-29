"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import type { ChatHistory } from "@/components/chat/sidebar-history";
import { apiFetch, fetcher } from "@/lib/api/client";
import type { Document } from "@/lib/db/schema";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const ARTIFACTS_KEY = `${BASE_PATH}/api/documents`;
export const HISTORY_KEY = `${BASE_PATH}/api/history?limit=100`;

/** The artifacts (newest version of each), the titles of the chats they came from, and rename / delete. */
export function useArtifacts() {
  const { data, error, isLoading, mutate } = useSWR<Document[]>(ARTIFACTS_KEY, fetcher);
  const { data: history } = useSWR<ChatHistory>(HISTORY_KEY, fetcher);

  const chatTitles = new Map((history?.chats ?? []).map((chat) => [chat.id, chat.title]));

  const rename = useCallback(
    async (id: string, title: string) => {
      const response = await apiFetch(ARTIFACTS_KEY, {
        body: JSON.stringify({ id, title }),
        method: "PATCH",
      });
      if (!response.ok) {
        toast.error("Could not rename this artifact");
      }
      await mutate();
    },
    [mutate]
  );

  const remove = useCallback(
    async (id: string) => {
      const response = await apiFetch(`${ARTIFACTS_KEY}?id=${id}`, { method: "DELETE" });
      if (response.ok) {
        toast.success("Artifact deleted");
      } else {
        toast.error("Could not delete this artifact");
      }
      await mutate();
    },
    [mutate]
  );

  return {
    chatTitles,
    documents: data ?? [],
    error,
    isLoading,
    refresh: mutate,
    remove,
    rename,
  };
}
