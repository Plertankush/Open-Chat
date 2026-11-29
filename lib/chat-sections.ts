import type { Chat } from "@/lib/db/schema";

export type ChatSection = {
  label: "Pinned" | "Recents";
  chats: Chat[];
};

/** Splits chats into the two lists shown in the sidebar and on the Search page: Pinned, then Recents. Empty lists are left out. */
export function groupChatsIntoSections(chats: Chat[]): ChatSection[] {
  const sections: ChatSection[] = [
    { chats: chats.filter((chat) => chat.pinned), label: "Pinned" },
    { chats: chats.filter((chat) => !chat.pinned), label: "Recents" },
  ];

  return sections.filter((section) => section.chats.length > 0);
}
