import Link from "next/link";
import { memo } from "react";
import { Icon } from "@/components/icons/icon";
import type { Chat } from "@/lib/db/schema";
import {
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
} from "../ui/sidebar";
import { ChatActionsMenu } from "./chat-actions-menu";

const PureChatItem = ({
  chat,
  isActive,
  onNavigate,
}: {
  chat: Chat;
  isActive: boolean;
  /** Called when the chat link is pressed: closes the panel on phones and notes where Back should return. */
  onNavigate: () => void;
}) => {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        className="h-9 rounded-lg px-2.5 text-sm font-normal text-sidebar-foreground transition-colors duration-150 hover:bg-sidebar-accent hover:text-sidebar-foreground data-[active=true]:bg-brand/10 data-[active=true]:font-medium data-[active=true]:text-sidebar-foreground"
        isActive={isActive}
      >
        <Link href={`/chat/${chat.id}`} onClick={onNavigate}>
          <span className="min-w-0 flex-1 truncate">{chat.title}</span>
        </Link>
      </SidebarMenuButton>

      <ChatActionsMenu chat={chat}>
        <SidebarMenuAction
          className="mr-0.5 w-6 rounded-full text-sidebar-foreground ring-0 transition-colors duration-150 focus-visible:ring-0 hover:text-sidebar-foreground data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground [&>svg]:size-5"
        >
          <Icon name="more" />
          <span className="sr-only">More</span>
        </SidebarMenuAction>
      </ChatActionsMenu>
    </SidebarMenuItem>
  );
};

/** Re-renders when the active chat changes or the chat itself (title, pin) changes. */
export const ChatItem = memo(PureChatItem, (prevProps, nextProps) => {
  return (
    prevProps.isActive === nextProps.isActive &&
    prevProps.chat.title === nextProps.chat.title &&
    prevProps.chat.pinned === nextProps.chat.pinned &&
    prevProps.chat.clusterId === nextProps.chat.clusterId
  );
});
