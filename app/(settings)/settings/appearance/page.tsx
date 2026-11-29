import { AppearanceSection } from "@/components/settings/appearance-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="Appearance">
      <AppearanceSection />
    </SettingsPage>
  );
}
