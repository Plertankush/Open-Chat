/** A small value kept in this browser (localStorage) that components can follow. Frontend-only stand-in for a backend table. */

export type LocalStore<T> = {
  get: () => T;
  /** What the server and the first browser render see. */
  getServer: () => T;
  set: (value: T) => void;
  subscribe: (listener: () => void) => () => void;
};

/**
 * Creates a store saved under `storageKey`.
 * @param fallback Used on the server, when nothing is saved, and when the saved value is invalid.
 * @param parse Checks a saved value and returns it as `T`, or `null` when it is not valid.
 */
export function createLocalStore<T>(
  storageKey: string,
  fallback: T,
  parse: (saved: unknown) => T | null
): LocalStore<T> {
  const listeners = new Set<() => void>();
  let cache: T | undefined;

  const read = (): T => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        return parse(JSON.parse(raw)) ?? fallback;
      }
    } catch {
      // Blocked storage or invalid JSON: start from the fallback.
    }
    return fallback;
  };

  return {
    get: () => {
      if (typeof window === "undefined") {
        return fallback;
      }
      cache ??= read();
      return cache;
    },
    getServer: () => fallback,
    set: (value) => {
      cache = value;
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(value));
      } catch {
        // Not saved this time. The value still applies until the page closes.
      }
      for (const listener of listeners) {
        listener();
      }
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
