"use client";

import { useCallback } from "react";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { usePreferences } from "@/hooks/use-preferences";
import type { BooleanPreferenceKey } from "@/lib/preferences";
import { SettingsControlRow } from "./settings-control-row";

type SettingsToggleProps = {
  prefKey: BooleanPreferenceKey;
  title: string;
  description?: string;
  /** Called after the value changes, for example to ask the browser for a permission. */
  onChange?: (checked: boolean) => void;
  /** A switch that is on and cannot be turned off, for example critical security alerts. */
  locked?: boolean;
};

/** An on/off setting saved as a preference. Saves at once. */
export function SettingsToggle({ prefKey, title, description, onChange, locked }: SettingsToggleProps) {
  const { preferences, setPreference } = usePreferences();

  const handleChange = useCallback(
    (checked: boolean) => {
      setPreference(prefKey, checked);
      onChange?.(checked);
    },
    [onChange, prefKey, setPreference]
  );

  return (
    <SettingsControlRow description={description} title={title}>
      <ToggleSwitch
        checked={locked ? true : preferences[prefKey]}
        className={locked ? "pointer-events-none opacity-60" : undefined}
        label={title}
        onCheckedChange={handleChange}
      />
    </SettingsControlRow>
  );
}
