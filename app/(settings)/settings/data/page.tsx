import { DataSection } from "@/components/settings/data-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="History & Data">
      <DataSection />
    </SettingsPage>
  );
}
