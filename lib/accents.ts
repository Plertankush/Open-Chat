import type { AccentName } from "@/lib/preferences";

export type AccentOption = {
  value: AccentName;
  label: string;
  /** True for the accent a new visitor gets. The picker marks it with the word "Default". */
  isDefault?: boolean;
};

/** The accent colours a user can pick in Settings. The default comes first. */
export const ACCENT_OPTIONS: readonly AccentOption[] = [
  { isDefault: true, label: "Gradient", value: "gradient" },
  { label: "Indigo", value: "orange" },
  { label: "Black", value: "none" },
];
