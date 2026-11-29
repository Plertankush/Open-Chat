"use client";

import { useSyncExternalStore } from "react";

const subscribeNever = () => () => undefined;

/** False while the page renders on the server and during hydration, true afterwards. For output that depends on the device, such as its time zone. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  );
}
