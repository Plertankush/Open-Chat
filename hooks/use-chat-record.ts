"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api/client";
import type { Chat } from "@/lib/db/schema";

/** How often and how fast a missing chat is asked for again: a new chat is saved a moment after its first message is sent. */
const RETRY_COUNT = 10;
const RETRY_INTERVAL_MS = 400;

/** Loads one saved chat (title, pinned, archived). Pass `null` for a chat that is not saved yet. */
export function useChatRecord(chatId: string | null) {
  const { data } = useSWR<Chat>(
    chatId ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/chat?id=${chatId}` : null,
    fetcher,
    {
      errorRetryCount: RETRY_COUNT,
      errorRetryInterval: RETRY_INTERVAL_MS,
      revalidateOnFocus: false,
    }
  );

  return data ?? null;
}
