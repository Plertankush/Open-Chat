"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useMemo } from "react";
import { toast } from "sonner";
import { useSWRConfig } from "swr";
import { apiFetch } from "@/lib/api/client";
import { chatToMarkdown } from "@/lib/chat-export";
import type { Chat } from "@/lib/db/schema";
import { type ExportFormat, exportContent } from "@/lib/export-content";
import type { ChatMessage } from "@/lib/types";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const CHAT_URL = `${BASE_PATH}/api/chat`;

/** Every cached list or record that shows a chat: the history lists, the archived list, single chats and clusters (which list their chats). */
const isChatCacheKey = (key: unknown) =>
  typeof key === "string" &&
  (key.includes("/api/history") ||
    key.includes("/api/chat?id=") ||
    key.includes("/api/cluster"));

type ChatChanges = {
  title?: string;
  pinned?: boolean;
  archived?: boolean;
  /** A cluster id adds the chat to that cluster, `null` takes it out. */
  clusterId?: string | null;
};

/**
 * Everything a person can do to a chat: share, export, rename, pin, archive, restore, delete, move to a cluster, and branch a new chat from a reply.
 * The sidebar and the chat header both use it, so the behaviour and the messages stay the same.
 */
export function useChatActions() {
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const pathname = usePathname();

  const refresh = useCallback(() => mutate(isChatCacheKey), [mutate]);

  const leaveIfOpen = useCallback(
    (chatId: string) => {
      if (pathname === `/chat/${chatId}`) {
        router.replace("/");
      }
    },
    [pathname, router]
  );

  const update = useCallback(
    async (chatId: string, changes: ChatChanges) => {
      await apiFetch(CHAT_URL, {
        body: JSON.stringify({ id: chatId, ...changes }),
        method: "PATCH",
      });
      await refresh();
    },
    [refresh]
  );

  const share = useCallback(async (chatId: string) => {
    const link = `${window.location.origin}${BASE_PATH}/chat/${chatId}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  }, []);

  const exportChat = useCallback(
    async (chat: Pick<Chat, "id" | "title">, format: ExportFormat) => {
      const response = await apiFetch(
        `${BASE_PATH}/api/messages?chatId=${chat.id}`
      );

      if (!response.ok) {
        toast.error("Could not export this chat");
        return;
      }

      const { messages }: { messages: ChatMessage[] } = await response.json();
      exportContent(chat.title, chatToMarkdown(chat.title, messages), format);
    },
    []
  );

  const moveToCluster = useCallback(
    async (chatId: string, cluster: { id: string; name: string } | null) => {
      await update(chatId, { clusterId: cluster?.id ?? null });
      toast.success(
        cluster ? `Added to ${cluster.name}` : "Removed from cluster"
      );
    },
    [update]
  );

  const rename = useCallback(
    async (chatId: string, title: string) => {
      await update(chatId, { title });
      toast.success("Chat renamed");
    },
    [update]
  );

  const togglePin = useCallback(
    async (chat: Pick<Chat, "id" | "pinned">) => {
      await update(chat.id, { pinned: !chat.pinned });
      toast.success(chat.pinned ? "Chat unpinned" : "Chat pinned");
    },
    [update]
  );

  const unarchive = useCallback(
    async (chatId: string) => {
      await update(chatId, { archived: false });
      toast.success("Chat restored");
    },
    [update]
  );

  const archive = useCallback(
    async (chatId: string) => {
      leaveIfOpen(chatId);
      await update(chatId, { archived: true });
      toast.success("Chat archived", {
        action: { label: "Undo", onClick: () => unarchive(chatId) },
      });
    },
    [leaveIfOpen, unarchive, update]
  );

  const branch = useCallback(
    async (chatId: string, messageId: string) => {
      const response = await apiFetch(`${CHAT_URL}/branch`, {
        body: JSON.stringify({ chatId, messageId }),
        method: "POST",
      });

      if (!response.ok) {
        toast.error("Could not start a new chat from this reply");
        return;
      }

      const newChat: Chat = await response.json();
      await refresh();
      router.push(`/chat/${newChat.id}`);
    },
    [refresh, router]
  );

  const remove = useCallback(
    async (chatId: string) => {
      leaveIfOpen(chatId);
      await apiFetch(`${CHAT_URL}?id=${chatId}`, { method: "DELETE" });
      await refresh();
      toast.success("Chat deleted");
    },
    [leaveIfOpen, refresh]
  );

  const unarchiveMany = useCallback(
    async (chatIds: readonly string[]) => {
      await Promise.all(
        chatIds.map((id) =>
          apiFetch(CHAT_URL, { body: JSON.stringify({ archived: false, id }), method: "PATCH" })
        )
      );
      await refresh();
      toast.success(chatIds.length === 1 ? "Chat restored" : `${chatIds.length} chats restored`);
    },
    [refresh]
  );

  const removeMany = useCallback(
    async (chatIds: readonly string[]) => {
      await Promise.all(chatIds.map((id) => apiFetch(`${CHAT_URL}?id=${id}`, { method: "DELETE" })));
      await refresh();
      toast.success(chatIds.length === 1 ? "Chat deleted" : `${chatIds.length} chats deleted`);
    },
    [refresh]
  );

  return useMemo(
    () => ({
      archive,
      branch,
      exportChat,
      moveToCluster,
      remove,
      removeMany,
      rename,
      share,
      togglePin,
      unarchive,
      unarchiveMany,
    }),
    [
      archive,
      branch,
      exportChat,
      moveToCluster,
      remove,
      removeMany,
      rename,
      share,
      togglePin,
      unarchive,
      unarchiveMany,
    ]
  );
}
