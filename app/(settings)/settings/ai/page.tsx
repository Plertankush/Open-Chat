import { AiSection } from "@/components/settings/ai-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="AI Preferences">
      <AiSection />
    </SettingsPage>
  );
}
