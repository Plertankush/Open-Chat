import { NotificationsSection } from "@/components/settings/notifications-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="Notifications">
      <NotificationsSection />
    </SettingsPage>
  );
}
