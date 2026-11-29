"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";
import { usePanelNavigate, useReopenPanelOnBack } from "@/hooks/use-panel-navigation";
import { useSidebarDefault } from "@/hooks/use-sidebar-default";
import { usePendingPath } from "@/lib/pending-navigation";
import { Logo } from "@/components/brand/logo";
import { SidebarHistory } from "@/components/chat/sidebar-history";
import { SidebarUserNav } from "@/components/chat/sidebar-user-nav";
import { Icon, type IconName } from "@/components/icons/icon";
import { SoonBadge } from "@/components/shared/soon-badge";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import type { LocalUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

type NavRowProps = {
  icon: IconName;
  label: string;
  href?: string;
  /** Called with the row's address when the row is pressed. */
  onNavigate?: (href?: string) => void;
  /** Shows a "Soon" badge: the page behind the row is a coming-soon page. */
  soon?: boolean;
  /** The row of the page that is open: soft accent background and accent icon. */
  isActive?: boolean;
};

/** One row of the sidebar menu: icon and label. */
function NavRow({ icon, label, href, onNavigate, soon, isActive }: NavRowProps) {
  const handleClick = useCallback(() => onNavigate?.(href), [href, onNavigate]);

  const content = (
    <>
      <Icon className={cn("size-5", isActive && "text-brand")} name={icon} />
      <span className="flex-1">{label}</span>
      {soon ? <SoonBadge className="group-data-[collapsible=icon]:hidden" /> : null}
    </>
  );

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild={Boolean(href)}
        className="h-9 gap-3 rounded-lg px-2.5 text-sm text-sidebar-foreground data-[active=true]:bg-brand/10 data-[active=true]:font-medium data-[active=true]:text-sidebar-foreground"
        isActive={isActive}
        onClick={href ? undefined : handleClick}
        tooltip={label}
      >
        {href ? (
          <Link href={href} onClick={handleClick}>
            {content}
          </Link>
        ) : (
          content
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

/** The workspace pages under New chat. Only Projects is marked `soon` (it opens a coming-soon page). */
const WORKSPACE_PAGES: readonly Omit<NavRowProps, "onNavigate" | "isActive">[] = [
  { href: "/clusters", icon: "clusters", label: "Clusters" },
  { href: "/skills", icon: "skills", label: "Skills" },
  { href: "/projects", icon: "shapes", label: "Projects", soon: true },
  { href: "/artifacts", icon: "artifacts", label: "Artifacts" },
  { href: "/library", icon: "books", label: "Library" },
];

/** Sidebar: logo with wordmark, panel and search buttons, New chat, the workspace pages (Clusters, Skills, Projects, Artifacts, Library), then the chat history and the profile card. */
export function AppSidebar({ user }: { user: LocalUser | undefined }) {
  const router = useRouter();
  const pathname = usePathname();
  const pendingPath = usePendingPath();
  const navigate = usePanelNavigate();
  useReopenPanelOnBack();
  useSidebarDefault();

  /** The page that is open, or the one that is opening right now (it lights up the moment it is pressed). */
  const openPath = pendingPath ?? pathname ?? "";

  const handleLogoPress = useCallback(() => navigate(), [navigate]);
  const handleSearchPress = useCallback(() => navigate("/search"), [navigate]);

  const handleNewChat = useCallback(() => {
    navigate("/");
    router.push("/");
  }, [navigate, router]);

  return (
    <>
      <Sidebar collapsible="icon">
        {/* Logo, search and close stay put at the top with no bar behind them, only a short fade in the sidebar colour so chats slide away under them. */}
        <SidebarHeader className="absolute inset-x-0 top-0 z-20 h-16 justify-start bg-gradient-to-b from-sidebar from-45% to-transparent pt-1">
          <SidebarMenu>
            <SidebarMenuItem className="flex flex-row items-center justify-between">
              <Link
                aria-label="Planwise"
                className="flex h-9 items-center gap-2 rounded-lg px-1 group-data-[collapsible=icon]:hidden"
                href="/"
                onClick={handleLogoPress}
              >
                <Logo className="text-sidebar-foreground" size={24} />
                <span className="font-semibold text-[15px] text-sidebar-foreground tracking-tight">
                  Planwise
                </span>
              </Link>
              <div className="flex items-center gap-1">
                <Button
                  aria-label="Search"
                  asChild
                  className="text-sidebar-foreground group-data-[collapsible=icon]:hidden"
                  onClick={handleSearchPress}
                  size="icon-sm"
                  variant="ghost"
                >
                  <Link href="/search">
                    <Icon className="size-5" name="search" />
                  </Link>
                </Button>
                <SidebarTrigger className="text-sidebar-foreground" />
              </div>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent className="pt-14">
          <SidebarGroup className="pt-1">
            <SidebarGroupContent>
              <Button
                aria-label="New chat"
                className="h-10 w-full justify-start gap-3 rounded-lg px-3 group-data-[collapsible=icon]:size-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
                onClick={handleNewChat}
              >
                <Icon className="size-5" name="compose" />
                <span className="group-data-[collapsible=icon]:hidden">
                  New chat
                </span>
              </Button>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarSeparator className="mx-3 my-2 bg-foreground/15" />
          <SidebarGroup className="py-1">
            <SidebarGroupContent>
              <SidebarMenu>
                {WORKSPACE_PAGES.map((page) => (
                  <NavRow
                    isActive={openPath.startsWith(page.href)}
                    key={page.href}
                    onNavigate={navigate}
                    {...page}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarSeparator className="mx-3 my-2 bg-foreground/15" />
          <SidebarHistory user={user} />
        </SidebarContent>
        <SidebarFooter className="pt-2 pb-3">
          <SidebarUserNav />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
    </>
  );
}
