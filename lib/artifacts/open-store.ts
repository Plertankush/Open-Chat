import { useSyncExternalStore } from "react";

/** Which artifact is open in the workspace. One place, so the Artifacts page and a chat reply open the same dialog. */

let openId: string | null = null;
const listeners = new Set<() => void>();

function setOpenId(id: string | null): void {
  openId = id;
  for (const listener of listeners) {
    listener();
  }
}

/** Opens an artifact in the workspace dialog. */
export function openArtifact(id: string): void {
  setOpenId(id);
}

/** Closes the workspace dialog. */
export function closeArtifact(): void {
  setOpenId(null);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The id of the artifact that is open, or `null`. */
export function useOpenArtifactId(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => openId,
    () => null
  );
}
