import { ProfileSection } from "@/components/settings/profile-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="Profile">
      <ProfileSection />
    </SettingsPage>
  );
}
