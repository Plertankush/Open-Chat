import { GeneralSection } from "@/components/settings/general-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="General">
      <GeneralSection />
    </SettingsPage>
  );
}
