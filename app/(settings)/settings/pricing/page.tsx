import { PricingSection } from "@/components/settings/pricing-section";
import { SettingsPage } from "@/components/settings/settings-page";

export default function Page() {
  return (
    <SettingsPage backHref="/settings" title="Plan & Usage">
      <PricingSection />
    </SettingsPage>
  );
}
