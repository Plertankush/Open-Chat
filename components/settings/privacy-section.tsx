"use client";

import { Icon } from "@/components/icons/icon";
import { SettingsControlRow } from "@/components/settings/ui/settings-control-row";
import { SettingsPageIntro } from "@/components/settings/ui/settings-page-intro";
import { SettingsSection } from "@/components/settings/ui/settings-section";
import { SettingsSoonRow } from "@/components/settings/ui/settings-soon-row";
import { useIsClient } from "@/hooks/use-is-client";
import { describeDevice } from "@/lib/device-info";
import { SettingsRow } from "./settings-list";

/** This browser and system, or an empty string while the page is still rendering on the server. */
function useDeviceName(): string {
  const isClient = useIsClient();
  return isClient ? describeDevice(navigator.userAgent) : "";
}

/** Privacy & Security: where your data lives, the one session there is, and the protections that arrive with accounts. */
export function PrivacySection() {
  const deviceName = useDeviceName();

  return (
    <>
      <SettingsPageIntro>
        Planwise is a preview that runs in your browser, so these are the facts about your data today.
      </SettingsPageIntro>

      <SettingsSection title="Your data">
        <SettingsRow description="Chats, files, memories and settings are saved on this device." icon="database" label="Stored in" value="This browser" />
        <SettingsRow description="Nothing is uploaded or shared." icon="shield" label="Sent to a server" value="Nothing" />
        <SettingsRow description="You can save a copy or delete it." href="/settings/data" icon="download" label="History & Data" />
      </SettingsSection>

      <SettingsSection title="This device">
        <SettingsControlRow description="Signed in on the browser you are using now." title={deviceName || "This browser"}>
          <span className="flex items-center gap-1.5 text-muted-foreground text-xs">
            <Icon className="size-4" name="checkCircle" />
            Current
          </span>
        </SettingsControlRow>
      </SettingsSection>

      <SettingsSection description="These need a server and real accounts." title="Account security">
        <SettingsSoonRow description="Change the password you sign in with." title="Password" />
        <SettingsSoonRow description="Ask for a code when you sign in." title="Two-factor authentication" />
        <SettingsSoonRow description="See and sign out other devices." title="Other sessions" />
        <SettingsSoonRow description="Recent sign-ins to your account." title="Login activity" />
      </SettingsSection>
    </>
  );
}
