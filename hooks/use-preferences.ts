"use client";

import { useSyncExternalStore } from "react";
import {
  getPreferences,
  getServerPreferences,
  type Preferences,
  setPreference,
  subscribePreferences,
} from "@/lib/preferences";

/** Read the saved preferences and a setter. Updates every component using it. */
export function usePreferences(): {
  preferences: Preferences;
  setPreference: typeof setPreference;
} {
  const preferences = useSyncExternalStore(
    subscribePreferences,
    getPreferences,
    getServerPreferences
  );

  return { preferences, setPreference };
}
