import { AccessibilitySection } from "@/components/settings/accessibility-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="Accessibility & Shortcuts">
      <AccessibilitySection />
    </SettingsPage>
  );
}
