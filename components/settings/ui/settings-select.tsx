"use client";

import { useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePreferences } from "@/hooks/use-preferences";
import type { Preferences } from "@/lib/preferences";
import { SettingsControlRow } from "./settings-control-row";

/** Preference keys whose value is a piece of text (one of a list). */
export type ChoicePreferenceKey = {
  [K in keyof Preferences]: Preferences[K] extends string ? K : never;
}[keyof Preferences];

type SettingsSelectProps<K extends ChoicePreferenceKey> = {
  prefKey: K;
  title: string;
  description?: string;
  /** The values are the allowed values of the preference. */
  choices: readonly { value: Preferences[K]; label: string }[];
};

/** A one-of-many setting saved as a preference. Saves at once. */
export function SettingsSelect<K extends ChoicePreferenceKey>({
  prefKey,
  title,
  description,
  choices,
}: SettingsSelectProps<K>) {
  const { preferences, setPreference } = usePreferences();

  const handleChange = useCallback(
    (value: string) => {
      // The menu only offers the `choices`, which are values of this preference.
      setPreference(prefKey, value as Preferences[K]);
    },
    [prefKey, setPreference]
  );

  return (
    <SettingsControlRow description={description} title={title}>
      <Select onValueChange={handleChange} value={preferences[prefKey]}>
        <SelectTrigger aria-label={title} className="h-10 min-w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {choices.map((choice) => (
            <SelectItem key={choice.value} value={choice.value}>
              {choice.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </SettingsControlRow>
  );
}
