"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { usePanelNavigate } from "@/hooks/use-panel-navigation";
import type { LocalUser } from "@/lib/auth";
import { Fragment, useCallback } from "react";
import useSWRInfinite from "swr/infinite";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { groupChatsIntoSections } from "@/lib/chat-sections";
import type { Chat } from "@/lib/db/schema";
import { fetcher } from "@/lib/api/client";
import { Icon } from "@/components/icons/icon";
import { ChatItem } from "./sidebar-history-item";

export type ChatHistory = {
  chats: Chat[];
  hasMore: boolean;
};

const PAGE_SIZE = 20;

export function getChatHistoryPaginationKey(
  pageIndex: number,
  previousPageData: ChatHistory
) {
  if (previousPageData && previousPageData.hasMore === false) {
    return null;
  }

  if (pageIndex === 0) {
    return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/history?limit=${PAGE_SIZE}`;
  }

  const firstChatFromPage = previousPageData.chats.at(-1);

  if (!firstChatFromPage) {
    return null;
  }

  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/history?ending_before=${firstChatFromPage.id}&limit=${PAGE_SIZE}`;
}

export function SidebarHistory({ user }: { user: LocalUser | undefined }) {
  const navigate = usePanelNavigate();
  const handleChatPress = useCallback(() => navigate(), [navigate]);
  const pathname = usePathname();
  const id = pathname?.startsWith("/chat/") ? pathname.split("/")[2] : null;

  const {
    data: paginatedChatHistories,
    setSize,
    isValidating,
    isLoading,
  } = useSWRInfinite<ChatHistory>(
    user ? getChatHistoryPaginationKey : () => null,
    fetcher,
    { fallbackData: [], revalidateOnFocus: false }
  );

  const chats = (paginatedChatHistories ?? []).flatMap((page) => page.chats);

  const hasReachedEnd = paginatedChatHistories
    ? paginatedChatHistories.some((page) => page.hasMore === false)
    : false;

  const hasEmptyChatHistory = paginatedChatHistories
    ? paginatedChatHistories.every((page) => page.chats.length === 0)
    : false;

  const handleViewportEnter = useCallback(() => {
    if (!isValidating && !hasReachedEnd) {
      setSize((size) => size + 1);
    }
  }, [hasReachedEnd, isValidating, setSize]);

  if (!user) {
    return (
      <SidebarGroup className="group-data-[collapsible=icon]:hidden">
        <SidebarGroupContent>
          <div className="flex w-full flex-row items-center justify-center gap-2 px-2 text-[13px] text-sidebar-foreground/60">
            Login to save and revisit previous chats!
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  }

  if (isLoading) {
    return (
      <SidebarGroup className="group-data-[collapsible=icon]:hidden">
        <SidebarGroupContent>
          <div className="flex flex-col gap-0.5 px-1">
            {[44, 32, 28, 64, 52].map((item) => (
              <div
                className="flex h-8 items-center gap-2 rounded-lg px-2"
                key={item}
              >
                <div
                  className="h-3 max-w-(--skeleton-width) flex-1 animate-pulse rounded-md bg-sidebar-foreground/[0.06]"
                  style={
                    {
                      "--skeleton-width": `${item}%`,
                    } as React.CSSProperties
                  }
                />
              </div>
            ))}
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  }

  if (hasEmptyChatHistory) {
    return (
      <SidebarGroup className="group-data-[collapsible=icon]:hidden">
        <SidebarGroupContent>
          <div className="flex w-full flex-row items-center justify-center gap-2 px-2 text-[13px] text-sidebar-foreground/60">
            Your conversations will appear here once you start chatting!
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  }

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupContent>
        <SidebarMenu>
          {groupChatsIntoSections(chats).map((section, index) => (
            <Fragment key={section.label}>
              {index > 0 ? (
                <SidebarSeparator className="mx-1 my-2 bg-foreground/15" />
              ) : null}
              <div className="px-2.5 pt-1 pb-1.5 font-medium text-sidebar-foreground/60 text-xs">
                {section.label}
              </div>
              {section.chats.map((chat) => (
                <ChatItem
                  chat={chat}
                  isActive={chat.id === id}
                  key={chat.id}
                  onNavigate={handleChatPress}
                />
              ))}
            </Fragment>
          ))}
        </SidebarMenu>

        <motion.div onViewportEnter={handleViewportEnter} />

        {hasReachedEnd ? null : (
          <div className="mt-1 flex flex-row items-center gap-2 px-4 py-2 text-sidebar-foreground/50">
            <div className="animate-spin">
              <Icon name="spinner" />
            </div>
            <div className="text-[11px]">Loading...</div>
          </div>
        )}
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
