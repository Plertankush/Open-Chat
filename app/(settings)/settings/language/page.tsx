import { LanguageSection } from "@/components/settings/language-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="Language & Region">
      <LanguageSection />
    </SettingsPage>
  );
}
