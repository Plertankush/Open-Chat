/** Browser and system names for the "this device" row, read from the user agent. Best effort: it can say "Unknown". */
const BROWSERS: readonly [RegExp, string][] = [
  [/Edg\//, "Edge"],
  [/OPR\//, "Opera"],
  [/Firefox\//, "Firefox"],
  [/Chrome\//, "Chrome"],
  [/Safari\//, "Safari"],
];

const SYSTEMS: readonly [RegExp, string][] = [
  [/Android/, "Android"],
  [/iPhone|iPad|iPod/, "iOS"],
  [/Windows/, "Windows"],
  [/Mac OS X|Macintosh/, "macOS"],
  [/CrOS/, "ChromeOS"],
  [/Linux/, "Linux"],
];

const nameFrom = (table: readonly [RegExp, string][], userAgent: string) =>
  table.find(([pattern]) => pattern.test(userAgent))?.[1] ?? "Unknown";

/** "Chrome on Android", from a user agent string. */
export function describeDevice(userAgent: string): string {
  return `${nameFrom(BROWSERS, userAgent)} on ${nameFrom(SYSTEMS, userAgent)}`;
}
