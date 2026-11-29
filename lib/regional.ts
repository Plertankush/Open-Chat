import type { Preferences } from "@/lib/preferences";

/** The preferences that decide how dates, times and numbers are written. */
export type RegionalPreferences = Pick<
  Preferences,
  "region" | "timeZone" | "dateFormat" | "timeFormat" | "numberFormat"
>;

/** Regions the person can pick. The value is a country code, and the locale is what that country writes by default. */
export const REGIONS: readonly { value: string; label: string; locale: string }[] = [
  { label: "India", locale: "en-IN", value: "IN" },
  { label: "United States", locale: "en-US", value: "US" },
  { label: "United Kingdom", locale: "en-GB", value: "GB" },
  { label: "Canada", locale: "en-CA", value: "CA" },
  { label: "Australia", locale: "en-AU", value: "AU" },
  { label: "Germany", locale: "de-DE", value: "DE" },
  { label: "France", locale: "fr-FR", value: "FR" },
  { label: "Spain", locale: "es-ES", value: "ES" },
  { label: "Brazil", locale: "pt-BR", value: "BR" },
  { label: "Japan", locale: "ja-JP", value: "JP" },
];

/** Time zones the person can pick (IANA names). */
export const TIME_ZONES: readonly { value: string; label: string }[] = [
  { label: "Asia/Kolkata (India)", value: "Asia/Kolkata" },
  { label: "Asia/Dubai", value: "Asia/Dubai" },
  { label: "Asia/Singapore", value: "Asia/Singapore" },
  { label: "Asia/Tokyo", value: "Asia/Tokyo" },
  { label: "Europe/London", value: "Europe/London" },
  { label: "Europe/Berlin", value: "Europe/Berlin" },
  { label: "Europe/Madrid", value: "Europe/Madrid" },
  { label: "America/New_York", value: "America/New_York" },
  { label: "America/Chicago", value: "America/Chicago" },
  { label: "America/Los_Angeles", value: "America/Los_Angeles" },
  { label: "America/Sao_Paulo", value: "America/Sao_Paulo" },
  { label: "Australia/Sydney", value: "Australia/Sydney" },
  { label: "UTC", value: "UTC" },
];

const NUMBER_LOCALES = { comma: "en-US", dot: "de-DE", indian: "en-IN" } as const;

/** The locale for the chosen region, or `undefined` to use the device's own. */
function localeFor(preferences: RegionalPreferences): string | undefined {
  return REGIONS.find((region) => region.value === preferences.region)?.locale;
}

/** The time zone to show times in, or `undefined` for the device's own. */
const zoneFor = (preferences: RegionalPreferences) =>
  preferences.timeZone === "auto" ? undefined : preferences.timeZone;

/** Time of day, like `3:05 PM` or `15:05`. */
export function formatTime(date: Date, preferences: RegionalPreferences): string {
  return new Intl.DateTimeFormat(localeFor(preferences), {
    hour: "numeric",
    hour12: preferences.timeFormat === "auto" ? undefined : preferences.timeFormat === "12h",
    minute: "2-digit",
    timeZone: zoneFor(preferences),
  }).format(date);
}

/** Calendar date, like `22/11/2026`, `11/22/2026` or `2026-11-22`. With "auto" the region decides. */
export function formatDate(date: Date, preferences: RegionalPreferences): string {
  const zone = zoneFor(preferences);

  if (preferences.dateFormat === "auto") {
    return new Intl.DateTimeFormat(localeFor(preferences), { dateStyle: "medium", timeZone: zone }).format(date);
  }

  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "2-digit",
    timeZone: zone,
    year: "numeric",
  }).formatToParts(date);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const [day, month, year] = [pick("day"), pick("month"), pick("year")];

  if (preferences.dateFormat === "dmy") {
    return `${day}/${month}/${year}`;
  }
  return preferences.dateFormat === "mdy" ? `${month}/${day}/${year}` : `${year}-${month}-${day}`;
}

/** A number with the separators of the chosen format, like `1,234.5`, `1.234,5` or `12,34,567`. */
export function formatNumber(value: number, preferences: RegionalPreferences): string {
  const locale =
    preferences.numberFormat === "auto" ? localeFor(preferences) : NUMBER_LOCALES[preferences.numberFormat];
  return new Intl.NumberFormat(locale).format(value);
}
