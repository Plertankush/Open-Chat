"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { type BrowserNotificationState, useBrowserNotifications } from "@/hooks/use-browser-notifications";
import { usePreferences } from "@/hooks/use-preferences";
import { SettingsControlRow } from "./ui/settings-control-row";
import { SettingsPageIntro } from "./ui/settings-page-intro";
import { SettingsSection } from "./ui/settings-section";
import { SettingsToggle } from "./ui/settings-toggle";

const PERMISSION_TEXT: Record<BrowserNotificationState, string> = {
  default: "The browser has not been asked yet. Turning this on asks it.",
  denied: "Blocked in the browser. Allow notifications for this site in the browser settings first.",
  granted: "Allowed by the browser.",
  unsupported: "This browser cannot show notifications.",
};

/** Browser notifications are on only when the person wants them and the browser allows them. */
function BrowserNotificationsRow() {
  const { preferences, setPreference } = usePreferences();
  const { request, state } = useBrowserNotifications();
  const isOn = preferences.notifyBrowser && state === "granted";

  const handleChange = useCallback(
    async (checked: boolean) => {
      if (!checked) {
        setPreference("notifyBrowser", false);
        return;
      }
      const isAllowed = await request();
      setPreference("notifyBrowser", isAllowed);
      if (!isAllowed) {
        toast.error("Browser notifications were not allowed");
      }
    },
    [request, setPreference]
  );

  return (
    <SettingsControlRow description={PERMISSION_TEXT[state]} title="Browser notifications">
      <ToggleSwitch
        checked={isOn}
        className={state === "unsupported" ? "pointer-events-none opacity-60" : undefined}
        label="Browser notifications"
        onCheckedChange={handleChange}
      />
    </SettingsControlRow>
  );
}

/** Notifications page: what Planwise may tell you, grouped by topic, and how it reaches you. */
export function NotificationsSection() {
  return (
    <>
      <SettingsPageIntro>Choose which updates and alerts Planwise can send you.</SettingsPageIntro>

      <SettingsSection title="Account & security">
        <SettingsToggle
          description="Always on. You are told about anything that puts your account at risk."
          locked
          prefKey="notifyAccount"
          title="Important security alerts"
        />
        <SettingsToggle description="When someone signs in to your account." prefKey="notifyLogins" title="Login activity alerts" />
        <SettingsToggle description="Changes to your account and plan." prefKey="notifyAccount" title="Account notifications" />
      </SettingsSection>

      <SettingsSection title="Product updates">
        <SettingsToggle description="Big news about Planwise." prefKey="notifyAnnouncements" title="Product announcements" />
        <SettingsToggle description="When a new feature arrives." prefKey="notifyFeatures" title="New feature updates" />
        <SettingsToggle description="Tips and stories from the team." prefKey="notifyNews" title="Product news" />
      </SettingsSection>

      <SettingsSection title="Usage">
        <SettingsToggle description="Before you reach your message limit." prefKey="notifyUsage" title="Usage limit approaching" />
        <SettingsToggle description="Before your storage is full." prefKey="notifyStorage" title="Storage limit approaching" />
        <SettingsToggle description="When you have used all your AI messages." prefKey="notifyAiLimit" title="AI usage limit reached" />
      </SettingsSection>

      <SettingsSection title="Delivery">
        <SettingsToggle description="Send these notifications to your e-mail address." prefKey="notifyEmail" title="E-mail notifications" />
        <BrowserNotificationsRow />
      </SettingsSection>

      <p className="px-1 text-muted-foreground text-xs">
        Preview: e-mails and usage alerts start when real accounts and plan limits arrive. Your choices are saved in this
        browser until then.
      </p>
    </>
  );
}
