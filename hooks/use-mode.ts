"use client";

import { useSyncExternalStore } from "react";
import {
  getModeState,
  getServerModeState,
  type ModeState,
  setMode,
  subscribeMode,
} from "@/lib/mode";

/** Current Ask / Create mode and a setter. */
export function useMode(): ModeState & { setMode: typeof setMode } {
  const state = useSyncExternalStore(
    subscribeMode,
    getModeState,
    getServerModeState
  );
  return { ...state, setMode };
}
