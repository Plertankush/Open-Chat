/** User preferences saved in this browser (localStorage). Frontend only, no account needed. */

import { SKILL_CATEGORIES, type SkillCategory } from "@/lib/skills";

/** "none" is the plain black and white look. "gradient" (the default) is the smoky orange gradient. */
export const ACCENT_NAMES = ["none", "orange", "gradient"] as const;
export type AccentName = (typeof ACCENT_NAMES)[number];

/** A skill the person wrote themselves. */
export type CustomSkill = {
  id: string;
  name: string;
  /** One of the skill categories. */
  category: SkillCategory;
  description: string;
  /** What Planwise should do, in the person's words. */
  instructions: string;
  /** What the person expects back, items separated by ";". */
  expectedOutput: string;
  /** What the person will provide, items separated by ";". */
  inputs: string;
};

export const START_PAGES = ["new", "last"] as const;
export type StartPage = (typeof START_PAGES)[number];
export const SIDEBAR_DEFAULTS = ["expanded", "collapsed"] as const;
export type SidebarDefault = (typeof SIDEBAR_DEFAULTS)[number];
export const TEXT_SIZES = ["small", "medium", "large"] as const;
export type TextSize = (typeof TEXT_SIZES)[number];
export const DENSITIES = ["comfortable", "compact"] as const;
export type Density = (typeof DENSITIES)[number];
export const RESPONSE_LENGTHS = ["concise", "balanced", "detailed"] as const;
export type ResponseLength = (typeof RESPONSE_LENGTHS)[number];
export const RESPONSE_LANGUAGES = ["auto", "en", "hi", "es", "fr", "de"] as const;
export type ResponseLanguage = (typeof RESPONSE_LANGUAGES)[number];
export const DATE_FORMATS = ["auto", "dmy", "mdy", "ymd"] as const;
export type DateFormat = (typeof DATE_FORMATS)[number];
export const TIME_FORMATS = ["auto", "12h", "24h"] as const;
export type TimeFormat = (typeof TIME_FORMATS)[number];
export const NUMBER_FORMATS = ["auto", "comma", "dot", "indian"] as const;
export type NumberFormat = (typeof NUMBER_FORMATS)[number];

export type Preferences = {
  /** Accent colour of buttons and highlights. */
  accent: AccentName;
  /** Show the planning cards under the composer on an empty chat. */
  showSuggestions: boolean;
  /** Show the model's reasoning block in replies. */
  showReasoning: boolean;
  /** Show the "Quote" button when text in a reply is selected. */
  quoteOnSelect: boolean;
  /** Ask a short question first when a request is unclear. */
  askClarifying: boolean;
  /** Let Planwise remember useful facts across chats. */
  memoryEnabled: boolean;
  /** Which page opens when Planwise starts. */
  startPage: StartPage;
  /** Enter sends the message. Off: Enter makes a new line and Ctrl or Cmd + Enter sends. */
  enterToSend: boolean;
  /** Give new chats a title automatically. */
  autoTitles: boolean;
  /** Show the time under each message. */
  showTimestamps: boolean;
  /** Ask before something is deleted for good. */
  confirmDelete: boolean;
  /** Whether the sidebar is open when Planwise starts on a computer. */
  sidebarDefault: SidebarDefault;
  /** Scroll down by itself while a reply is written. */
  autoScroll: boolean;
  /** Size of the text in menus, pages and buttons. */
  textSize: TextSize;
  /** Size of the text in chat messages. */
  chatTextSize: TextSize;
  /** Size of code blocks. */
  codeTextSize: TextSize;
  /** How much room messages and lists take. */
  density: Density;
  /** E-mail me when someone signs in to my account. */
  notifyLogins: boolean;
  /** E-mail me about my account. */
  notifyAccount: boolean;
  /** Product announcements. */
  notifyAnnouncements: boolean;
  /** New feature updates. */
  notifyFeatures: boolean;
  /** Product news. */
  notifyNews: boolean;
  /** Warn me before the message limit is reached. */
  notifyUsage: boolean;
  /** Warn me before storage is full. */
  notifyStorage: boolean;
  /** Tell me when the AI limit is reached. */
  notifyAiLimit: boolean;
  /** Send notifications by e-mail. */
  notifyEmail: boolean;
  /** Send notifications in the browser (needs the browser's permission). */
  notifyBrowser: boolean;
  /** How long answers are. */
  responseLength: ResponseLength;
  /** Language of AI answers. "auto" follows the language of the question. */
  responseLanguage: ResponseLanguage;
  /** Let selected Skills guide the answer. */
  useSkills: boolean;
  /** Let the open Cluster (its instructions and notes) inform the answer. */
  useWorkspaceContext: boolean;
  /** Reduce animations and transitions. */
  reduceMotion: boolean;
  /** Stronger contrast between text and background. */
  highContrast: boolean;
  /** Show a ring around the item picked with the keyboard. */
  focusIndicators: boolean;
  /** Region used for formats. "auto" uses the device. */
  region: string;
  /** Time zone used for times. "auto" uses the device. */
  timeZone: string;
  dateFormat: DateFormat;
  timeFormat: TimeFormat;
  numberFormat: NumberFormat;
  /** Ids of the skills the person switched off. Every skill is on until it is listed here. */
  disabledSkills: string[];
  /** Skills the person added with the + button on the Skills page. */
  customSkills: CustomSkill[];
  /** Ids of the skills used in the last messages, newest first. */
  recentSkills: string[];
  /** Ids of the artifacts opened last, newest first. */
  recentArtifacts: string[];
};

/** Preference keys that hold a plain on/off value. */
export type BooleanPreferenceKey = {
  [K in keyof Preferences]: Preferences[K] extends boolean ? K : never;
}[keyof Preferences];

export const DEFAULT_PREFERENCES: Preferences = {
  accent: "gradient",
  askClarifying: true,
  customSkills: [],
  disabledSkills: [],
  memoryEnabled: true,
  autoScroll: true,
  autoTitles: true,
  chatTextSize: "medium",
  codeTextSize: "medium",
  confirmDelete: true,
  dateFormat: "auto",
  density: "comfortable",
  enterToSend: true,
  focusIndicators: true,
  highContrast: false,
  notifyAccount: true,
  notifyAiLimit: true,
  notifyAnnouncements: false,
  notifyBrowser: false,
  notifyEmail: false,
  notifyFeatures: false,
  notifyLogins: true,
  notifyNews: false,
  notifyStorage: true,
  notifyUsage: true,
  numberFormat: "auto",
  reduceMotion: false,
  region: "auto",
  responseLanguage: "auto",
  responseLength: "balanced",
  showTimestamps: true,
  sidebarDefault: "expanded",
  startPage: "new",
  textSize: "medium",
  timeFormat: "auto",
  timeZone: "auto",
  useSkills: true,
  useWorkspaceContext: true,
  quoteOnSelect: true,
  recentArtifacts: [],
  recentSkills: [],
  showReasoning: true,
  showSuggestions: true,
};

const STORAGE_KEY = "planwise:prefs:v1";

type Listener = () => void;

const listeners = new Set<Listener>();
let cache: Preferences | null = null;

const isCustomSkill = (skill: unknown): skill is Partial<CustomSkill> & Pick<CustomSkill, "id" | "name" | "description"> =>
  typeof skill === "object" &&
  skill !== null &&
  typeof (skill as CustomSkill).id === "string" &&
  typeof (skill as CustomSkill).name === "string" &&
  typeof (skill as CustomSkill).description === "string";

/** Skills saved by an older version lack the newer fields: give them empty ones. */
function withSkillDefaults(
  skill: Partial<CustomSkill> & Pick<CustomSkill, "id" | "name" | "description">
): CustomSkill {
  return {
    category: SKILL_CATEGORIES.includes(skill.category as SkillCategory)
      ? (skill.category as SkillCategory)
      : "Other",
    description: skill.description,
    expectedOutput: skill.expectedOutput ?? "",
    id: skill.id,
    inputs: skill.inputs ?? "",
    instructions: skill.instructions ?? "",
    name: skill.name,
  };
}

/** Saved values from older versions (for example the removed purple accent or the old gradient setting) fall back to the default. */
/** Preferences with a fixed list of allowed values. A saved value outside its list falls back to the default. */
const CHOICES = {
  dateFormat: DATE_FORMATS,
  density: DENSITIES,
  chatTextSize: TEXT_SIZES,
  codeTextSize: TEXT_SIZES,
  numberFormat: NUMBER_FORMATS,
  responseLanguage: RESPONSE_LANGUAGES,
  responseLength: RESPONSE_LENGTHS,
  sidebarDefault: SIDEBAR_DEFAULTS,
  startPage: START_PAGES,
  textSize: TEXT_SIZES,
  timeFormat: TIME_FORMATS,
} as const;

/** Keeps a saved value only when it has the type of the default, and is allowed when the preference has a list. */
function sanitizeScalars(merged: Preferences): Partial<Preferences> {
  const clean: Record<string, unknown> = {};
  for (const key of Object.keys(DEFAULT_PREFERENCES) as (keyof Preferences)[]) {
    const fallback = DEFAULT_PREFERENCES[key];
    if (typeof fallback !== "string" && typeof fallback !== "boolean") {
      continue;
    }
    const allowed: readonly string[] | undefined = CHOICES[key as keyof typeof CHOICES];
    const value = merged[key];
    const isValid = typeof value === typeof fallback && (!allowed || allowed.includes(value as string));
    clean[key] = isValid ? value : fallback;
  }
  return clean as Partial<Preferences>;
}

function sanitize(saved: Partial<Record<keyof Preferences, unknown>>): Preferences {
  const merged = { ...DEFAULT_PREFERENCES, ...saved } as Preferences;
  return {
    ...merged,
    ...sanitizeScalars(merged),
    accent: ACCENT_NAMES.includes(merged.accent)
      ? merged.accent
      : DEFAULT_PREFERENCES.accent,
    customSkills: Array.isArray(merged.customSkills)
      ? merged.customSkills.filter(isCustomSkill).map(withSkillDefaults)
      : DEFAULT_PREFERENCES.customSkills,
    disabledSkills: Array.isArray(merged.disabledSkills)
      ? merged.disabledSkills.filter((id) => typeof id === "string")
      : DEFAULT_PREFERENCES.disabledSkills,
    recentArtifacts: Array.isArray(merged.recentArtifacts)
      ? merged.recentArtifacts.filter((id) => typeof id === "string")
      : DEFAULT_PREFERENCES.recentArtifacts,
    recentSkills: Array.isArray(merged.recentSkills)
      ? merged.recentSkills.filter((id) => typeof id === "string")
      : DEFAULT_PREFERENCES.recentSkills,
  };
}

function read(): Preferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return sanitize(JSON.parse(raw) as Partial<Record<keyof Preferences, unknown>>);
    }
  } catch {
    // localStorage can be blocked or hold invalid JSON. Fall back to defaults.
  }
  return DEFAULT_PREFERENCES;
}

export function getPreferences(): Preferences {
  if (typeof window === "undefined") {
    return DEFAULT_PREFERENCES;
  }
  if (!cache) {
    cache = read();
  }
  return cache;
}

export function getServerPreferences(): Preferences {
  return DEFAULT_PREFERENCES;
}

export function setPreference<K extends keyof Preferences>(
  key: K,
  value: Preferences[K]
): void {
  cache = { ...getPreferences(), [key]: value };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Not saved this time. The value still applies until the page closes.
  }
  for (const listener of listeners) {
    listener();
  }
}

/** Puts the given preferences back to their defaults. */
export function resetPreferences(keys: readonly (keyof Preferences)[]): void {
  const defaults = Object.fromEntries(keys.map((key) => [key, DEFAULT_PREFERENCES[key]]));
  cache = { ...getPreferences(), ...defaults };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Not saved this time. The values still apply until the page closes.
  }
  for (const listener of listeners) {
    listener();
  }
}

export function subscribePreferences(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
