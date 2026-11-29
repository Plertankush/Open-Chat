const STORAGE_KEY = "planwise:panel-origin";

/** The address on screen right now, with its query. */
const currentAddress = () => `${window.location.pathname}${window.location.search}`;

/** Notes the page a person leaves through the sidebar panel, so Back can bring the panel up there again. */
export function rememberPanelOrigin(): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, currentAddress());
  } catch {
    // Without storage, Back simply returns to the page.
  }
}

/** Reads the remembered page, or `null`. */
export function readPanelOrigin(): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Forgets the remembered page. */
export function clearPanelOrigin(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
}

/** True when the page on screen is the one remembered by `rememberPanelOrigin`. */
export function isAtPanelOrigin(): boolean {
  return readPanelOrigin() === currentAddress();
}
