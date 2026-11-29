import { SettingsControlRow } from "@/components/settings/ui/settings-control-row";
import { SettingsPageIntro } from "@/components/settings/ui/settings-page-intro";
import { SettingsSection } from "@/components/settings/ui/settings-section";
import { SettingsSoonRow } from "@/components/settings/ui/settings-soon-row";

const VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "Unknown";
const BUILD = process.env.NEXT_PUBLIC_BUILD_SHA || "Local build";

function InfoRow({ title, value }: { title: string; value: string }) {
  return (
    <SettingsControlRow title={title}>
      <span className="text-muted-foreground text-sm">{value}</span>
    </SettingsControlRow>
  );
}

/** Help & About: what version this is and where help will be. There are no support or legal pages yet, so those say so. */
export function AboutSection() {
  return (
    <>
      <SettingsPageIntro>Which Planwise this is, and how to get help.</SettingsPageIntro>

      <SettingsSection title="About">
        <InfoRow title="Planwise" value="Preview" />
        <InfoRow title="Version" value={VERSION} />
        <InfoRow title="Build" value={BUILD} />
        <InfoRow title="Built on" value="vercel/ai-chatbot" />
      </SettingsSection>

      <SettingsSection description="These open when they are published." title="Help">
        <SettingsSoonRow description="Guides and answers to common questions." title="Help centre" />
        <SettingsSoonRow description="Write to the team." title="Contact support" />
        <SettingsSoonRow description="How Planwise may be used and how data is handled." title="Terms & Privacy Policy" />
      </SettingsSection>
    </>
  );
}
