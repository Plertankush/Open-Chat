import { MemorySection } from "@/components/settings/memory-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="Memory">
      <MemorySection />
    </SettingsPage>
  );
}
