"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { UserAvatar } from "@/components/chat/sidebar-user-nav";
import { Icon, type IconName } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/use-current-user";
import { signOut } from "@/lib/fake-auth";
import { SettingsGroup, SettingsRow } from "./settings-list";
import { SettingsPage } from "./settings-page";
import { SettingsConfirmDialog } from "./ui/settings-confirm-dialog";

type SettingsCategory = {
  name: string;
  rows: readonly {
    href: string;
    icon: IconName;
    label: string;
    description: string;
    soon?: boolean;
  }[];
};

/** The pages of settings, grouped by topic. Each topic is its own card under a small heading. */
const CATEGORIES: readonly SettingsCategory[] = [
  {
    name: "Account",
    rows: [
      { description: "Manage your account information and picture.", href: "/settings/profile", icon: "user", label: "Profile" },
      { description: "Control your default chat and app behaviour.", href: "/settings/general", icon: "sliders", label: "General" },
      { description: "Personalize themes, colours and text display.", href: "/settings/appearance", icon: "palette", label: "Appearance" },
      { description: "Control account and product notifications.", href: "/settings/notifications", icon: "bell", label: "Notifications" },
    ],
  },
  {
    name: "AI & Intelligence",
    rows: [
      { description: "Control how Planwise responds and uses AI tools.", href: "/settings/ai", icon: "bot", label: "AI Preferences" },
      { description: "Manage information Planwise remembers about you.", href: "/settings/memory", icon: "bookmark", label: "Memory" },
    ],
  },
  {
    name: "Plan & Usage",
    rows: [
      { description: "View your plan, limits and resource usage.", href: "/settings/pricing", icon: "chart", label: "Plan & Usage" },
    ],
  },
  {
    name: "Privacy & Data",
    rows: [
      { description: "Manage account security and data protection.", href: "/settings/privacy", icon: "shield", label: "Privacy & Security" },
      { description: "Export, manage and delete your stored data.", href: "/settings/data", icon: "database", label: "History & Data" },
      { description: "Restore or permanently delete archived chats.", href: "/settings/archived", icon: "archive", label: "Archived Chats" },
    ],
  },
  {
    name: "Language & Accessibility",
    rows: [
      { description: "Choose your language and regional preferences.", href: "/settings/language", icon: "languages", label: "Language & Region" },
      { description: "Adjust accessibility and keyboard shortcuts.", href: "/settings/accessibility", icon: "command", label: "Accessibility & Shortcuts" },
    ],
  },
  {
    name: "Developer",
    rows: [
      { description: "Developer tools and API configuration.", href: "/settings/developer", icon: "key", label: "Developer Settings", soon: true },
    ],
  },
  {
    name: "Help",
    rows: [
      { description: "Get help and view Planwise information.", href: "/settings/about", icon: "info", label: "Help & About" },
    ],
  },
];

/** Main settings page: who you are, then the pages as cards by topic, and the log out button. */
export function SettingsHome() {
  const user = useCurrentUser();
  const router = useRouter();
  const [isLogOutOpen, setIsLogOutOpen] = useState(false);

  const handleAskLogOut = useCallback(() => {
    setIsLogOutOpen(true);
  }, []);

  const handleLogOut = useCallback(() => {
    signOut();
    router.replace("/register");
  }, [router]);

  return (
    <SettingsPage backHref="/">
      <section className="flex items-center gap-3">
        <UserAvatar className="size-12" user={user} />
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="truncate font-semibold text-base">{user.name}</h1>
          <p className="truncate text-muted-foreground text-sm">{user.email}</p>
        </div>
        <Button asChild size="sm">
          <Link href="/settings/pricing">Upgrade</Link>
        </Button>
      </section>

      {CATEGORIES.map((category) => (
        <section className="flex flex-col gap-2" key={category.name}>
          <h2 className="px-1 font-medium text-muted-foreground text-xs">{category.name}</h2>
          <SettingsGroup>
            {category.rows.map((row) => (
              <SettingsRow key={row.href} {...row} />
            ))}
          </SettingsGroup>
        </section>
      ))}

      <Button className="h-11 w-full gap-2" onClick={handleAskLogOut} variant="outline">
        <Icon className="size-5" name="doorOpen" />
        Log out
      </Button>

      <SettingsConfirmDialog
        confirmLabel="Log out"
        description="You will be signed out on this device. Your chats and settings stay saved here and are back when you sign in again."
        onConfirm={handleLogOut}
        onOpenChange={setIsLogOutOpen}
        open={isLogOutOpen}
        title="Log out of Planwise?"
      />
    </SettingsPage>
  );
}
