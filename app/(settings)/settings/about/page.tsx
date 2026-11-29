import { AboutSection } from "@/components/settings/about-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="Help & About">
      <AboutSection />
    </SettingsPage>
  );
}
