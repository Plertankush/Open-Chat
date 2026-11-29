import { ArchivedSection } from "@/components/settings/archived-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="Archived Chats">
      <ArchivedSection />
    </SettingsPage>
  );
}
