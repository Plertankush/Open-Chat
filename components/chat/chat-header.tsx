"use client";

import Link from "next/link";
import { type ComponentProps, memo, Suspense } from "react";
import { ClusterChip } from "@/components/clusters/cluster-chip";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { useChatRecord } from "@/hooks/use-chat-record";
import type { Chat } from "@/lib/db/schema";
import { ChatActionsMenu } from "./chat-actions-menu";
import { ChatHomeMenu } from "./chat-home-menu";
import { ModeSwitcher } from "./mode-switcher";

type ChatHeaderProps = {
  /** Id of the open chat, or `null` on a new chat that is not saved yet. */
  savedChatId: string | null;
};

const ICON_CLASS = "size-6";
const ICON_STROKE = 2;

/** The vertical 3-dot button of the chat header. Passes props on, so a menu trigger can wrap it. */
function ChatOptionsButton(props: ComponentProps<typeof Button>) {
  return (
    <Button aria-label="Chat options" size="icon-lg" variant="ghost" {...props}>
      <Icon className={ICON_CLASS} name="more" strokeWidth={ICON_STROKE} />
    </Button>
  );
}

/** Stands in for the chat record in the first moments after a new chat is sent, so the menu never greys out. */
const placeholderChat = (id: string): Pick<Chat, "id" | "title" | "pinned" | "clusterId"> => ({
  clusterId: null,
  id,
  pinned: false,
  title: "New chat",
});

/** Picks the 3-dot menu that fits: the home menu for an unsaved chat, the actions menu for a saved one. */
function HeaderMenu({ chat, savedChatId }: { chat: Chat | null; savedChatId: string | null }) {
  if (savedChatId === null) {
    return (
      <ChatHomeMenu>
        <ChatOptionsButton />
      </ChatHomeMenu>
    );
  }

  return (
    <ChatActionsMenu chat={chat ?? placeholderChat(savedChatId)}>
      <ChatOptionsButton />
    </ChatActionsMenu>
  );
}

/**
 * Floating controls over the chat, no navbar strip.
 * Left: the sidebar button (phones only) and the Ask / Create switch.
 * Right: one pill with New chat (phones only) and the vertical 3-dot menu. The 3-dot button works from the
 * first render: a new chat gets the places-to-go menu, a saved chat gets its actions.
 */
function PureChatHeader({ savedChatId }: ChatHeaderProps) {
  const { toggleSidebar } = useSidebar();
  const chat = useChatRecord(savedChatId);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-16 items-center justify-between px-3">
      <div className="flex items-center gap-2">
        <Button
          aria-label="Open sidebar"
          className="pointer-events-auto md:hidden"
          onClick={toggleSidebar}
          size="icon-lg"
          variant="outline"
        >
          <Icon className={ICON_CLASS} name="panelLeftOpen" strokeWidth={ICON_STROKE} />
        </Button>
        <ModeSwitcher />
        <Suspense fallback={null}>
          <ClusterChip savedClusterId={chat ? chat.clusterId : undefined} />
        </Suspense>
      </div>

      <div className="raised pointer-events-auto flex items-center rounded-full p-0.5">
        <Button
          aria-label="New chat"
          asChild
          className="md:hidden"
          size="icon-lg"
          variant="ghost"
        >
          <Link href="/">
            <Icon className={ICON_CLASS} name="compose" strokeWidth={ICON_STROKE} />
          </Link>
        </Button>

        <HeaderMenu chat={chat} savedChatId={savedChatId} />
      </div>
    </header>
  );
}

export const ChatHeader = memo(PureChatHeader);
