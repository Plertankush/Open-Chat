import type { ReactNode } from "react";
import { SettingsGroup } from "../settings-list";

type SettingsSectionProps = {
  title?: string;
  /** One short line under the title. */
  description?: string;
  children: ReactNode;
};

/** A titled block of settings: a small heading, an optional line of help, and a card of rows. */
export function SettingsSection({ title, description, children }: SettingsSectionProps) {
  return (
    <section className="flex flex-col gap-2">
      {title ? (
        <div className="px-1">
          <h2 className="font-medium text-muted-foreground text-xs">{title}</h2>
          {description ? <p className="mt-0.5 text-muted-foreground text-xs">{description}</p> : null}
        </div>
      ) : null}
      <SettingsGroup>{children}</SettingsGroup>
    </section>
  );
}
