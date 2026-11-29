const STORAGE_KEY = "planwise:last-page";

/** Pages that are never worth coming back to at start. */
const SKIPPED = (path: string) =>
  path === "/" || path === "/login" || path === "/register" || path.startsWith("/settings");

/** Remembers the page the person is on, for Settings > General > "Last opened page". */
export function rememberLastPage(path: string): void {
  if (SKIPPED(path)) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, path);
  } catch {
    // Without storage, Planwise just starts on a new chat.
  }
}

/** The page remembered by `rememberLastPage`, or `null`. */
export function readLastPage(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}
