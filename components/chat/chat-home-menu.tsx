"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const HOME_ACTIONS: { href: string; icon: IconName; label: string }[] = [
  { href: "/search", icon: "search", label: "Search chats" },
  { href: "/settings/archived", icon: "archive", label: "Archived chats" },
  { href: "/skills", icon: "skills", label: "Manage skills" },
  { href: "/settings/ai", icon: "sliders", label: "Chat settings" },
];

/**
 * The 3-dot menu of a new chat that is not saved yet. There is no conversation to rename, pin,
 * archive or delete, so it only holds places to go. Once the first message is sent the header
 * shows `ChatActionsMenu` instead.
 */
export function ChatHomeMenu({ children }: { children: ReactNode }) {
  return (
    <DropdownMenu modal>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        {HOME_ACTIONS.map((action) => (
          <DropdownMenuItem asChild key={action.href}>
            <Link href={action.href}>
              <Icon name={action.icon} />
              <span>{action.label}</span>
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
