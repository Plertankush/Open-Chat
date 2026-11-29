import { useSyncExternalStore } from "react";

/** A slow page load must not leave the old page on screen, so the target is kept here until the address changes. */
const GIVE_UP_AFTER_MS = 8000;

let pendingPath: string | null = null;
let giveUpTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

/** Marks a page as "opening now". The sidebar highlights it and a placeholder covers the old page. */
export function startPendingNavigation(path: string): void {
  pendingPath = path;
  clearTimeout(giveUpTimer);
  giveUpTimer = setTimeout(endPendingNavigation, GIVE_UP_AFTER_MS);
  emit();
}

/** Called once the new page is on screen. */
export function endPendingNavigation(): void {
  clearTimeout(giveUpTimer);
  if (pendingPath !== null) {
    pendingPath = null;
    emit();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The path that is opening right now, or `null`. */
export function usePendingPath(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => pendingPath,
    () => null
  );
}
