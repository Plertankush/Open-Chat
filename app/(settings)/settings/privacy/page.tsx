import { PrivacySection } from "@/components/settings/privacy-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="Privacy & Security">
      <PrivacySection />
    </SettingsPage>
  );
}
