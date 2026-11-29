"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { LocalUser } from "@/lib/auth";
import { getAvatarSrc } from "@/lib/avatars";
import { cn } from "@/lib/utils";

/** "demo@example.com" becomes "@demo". */
function toHandle(email: string): string {
  return `@${email.split("@")[0]}`;
}

type UserAvatarProps = {
  user: LocalUser;
  className?: string;
};

/** The person's profile picture, shown as a circle. */
export function UserAvatar({ user, className }: UserAvatarProps) {
  return (
    <span
      className={cn("block shrink-0 overflow-hidden rounded-full", className)}
    >
      <Image
        alt=""
        className="size-full object-cover"
        height={96}
        src={user.photo ?? getAvatarSrc(user.avatar)}
        unoptimized={Boolean(user.photo)}
        width={96}
      />
    </span>
  );
}

/**
 * Profile row at the bottom of the sidebar: avatar, name, handle and a small Upgrade button.
 * The avatar and name open the settings page. When the sidebar is collapsed only the avatar shows.
 */
export function SidebarUserNav() {
  const user = useCurrentUser();
  const { isMobile, state } = useSidebar();
  const isCollapsed = state === "collapsed" && !isMobile;

  if (isCollapsed) {
    return (
      <Link
        aria-label="Settings"
        className="mx-auto"
        href="/settings"
        title="Settings"
      >
        <UserAvatar className="size-8" user={user} />
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-sidebar-accent">
      <Link className="flex min-w-0 flex-1 items-center gap-2.5" href="/settings">
        <UserAvatar className="size-9" user={user} />
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-medium text-sm text-sidebar-foreground">
            {user.name}
          </span>
          <span className="truncate text-sidebar-foreground/70 text-xs">
            {toHandle(user.email)}
          </span>
        </span>
      </Link>
      <Button asChild className="shrink-0" size="xs">
        <Link href="/settings/pricing">Upgrade</Link>
      </Button>
    </div>
  );
}
