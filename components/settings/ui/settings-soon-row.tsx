import { SoonBadge } from "@/components/shared/soon-badge";
import { SettingsControlRow } from "./settings-control-row";

type SettingsSoonRowProps = {
  title: string;
  description: string;
};

/** A row for a feature that is not available yet. It shows a Soon badge and does nothing. */
export function SettingsSoonRow({ title, description }: SettingsSoonRowProps) {
  return (
    <SettingsControlRow description={description} title={title}>
      <SoonBadge />
    </SettingsControlRow>
  );
}
