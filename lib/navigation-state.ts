/**
 * Small record of how the person moves through the app, shared by the back button, the sidebar and the page cover.
 * Everything here runs in the browser only.
 */

type NavigationApi = { canGoBack: boolean };

let popCount = 0;
let depth = 0;
let isListening = false;

/** Counts Back / Forward presses (`popstate`). Safe to call more than once. */
export function listenForBackAndForward(): void {
  if (isListening || typeof window === "undefined") {
    return;
  }

  isListening = true;
  window.addEventListener("popstate", () => {
    popCount += 1;
  });
}

/** How many Back / Forward presses have happened so far. Compare two readings to know if one happened in between. */
export function getPopCount(): number {
  return popCount;
}

/** Notes one page change. `wasBackOrForward` comes from comparing two `getPopCount()` readings. */
export function recordPageChange(wasBackOrForward: boolean): void {
  depth = wasBackOrForward ? Math.max(0, depth - 1) : depth + 1;
}

/**
 * True when the page before this one belongs to Planwise, so going back stays inside the app.
 * Uses the browser's Navigation API where it exists, otherwise the page changes counted here.
 */
export function canGoBackInApp(): boolean {
  const navigation = (window as Window & { navigation?: NavigationApi }).navigation;
  return navigation ? navigation.canGoBack : depth > 0;
}

listenForBackAndForward();
