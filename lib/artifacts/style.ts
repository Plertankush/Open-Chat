import { contrastRatio, readableOn } from "../chat-blocks/tech";

/**
 * The look of one artifact: colours, fonts, sizes, cards, headings, cover and tables.
 * It is written per artifact (by the model when it makes the artifact, or by the person in the Style panel), not picked from a list of presets.
 * The preview, PDF, DOCX, EPUB, HTML, slides and sheet exports all read the same object, so one look is the same everywhere.
 *
 * Whatever writes a style, only values this file can describe get through: colours are `#rrggbb`, fonts and shapes are names from a short
 * list, numbers are clamped. Nothing from a style is ever pasted into CSS or XML as free text.
 * Changing a style never creates a new version.
 */

export const FONT_IDS = ["sans", "serif", "mono", "humanist", "classic"] as const;
export type FontId = (typeof FONT_IDS)[number];

const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const SERIF = 'Georgia, "Times New Roman", Times, serif';
const MONO = 'ui-monospace, "SF Mono", Consolas, "Liberation Mono", monospace';
const HUMANIST = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
const CLASSIC = '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif';

/** For each font: the CSS stack, and the single font name a Word, PowerPoint or Excel file can rely on. */
export const FONTS: Record<FontId, { label: string; css: string; office: string }> = {
  classic: { css: CLASSIC, label: "Classic serif", office: "Palatino Linotype" },
  humanist: { css: HUMANIST, label: "Humanist sans", office: "Trebuchet MS" },
  mono: { css: MONO, label: "Monospace", office: "Consolas" },
  sans: { css: SANS, label: "Clean sans", office: "Arial" },
  serif: { css: SERIF, label: "Serif", office: "Georgia" },
};

export const COLOR_KEYS = ["background", "text", "muted", "heading", "link", "accent", "surface", "border", "codeBackground", "codeText"] as const;
export type ColorKey = (typeof COLOR_KEYS)[number];

export const WIDTHS = ["narrow", "normal", "wide"] as const;
export const CARDS = ["flat", "outlined", "raised"] as const;
export const CARD_TOPS = ["none", "bar", "tint"] as const;
export const HEADING_STYLES = ["plain", "underline", "bar", "caps"] as const;
export const COVERS = ["none", "band", "full"] as const;
export const TABLES = ["lines", "zebra", "plain"] as const;

export type ArtifactStyle = Record<ColorKey, string> & {
  headingFont: FontId;
  bodyFont: FontId;
  codeFont: FontId;
  /** Body text size in pixels (a page; slides scale from it). */
  baseSize: number;
  lineHeight: number;
  /** Multiplies the size of every heading. */
  headingScale: number;
  width: (typeof WIDTHS)[number];
  /** Corner radius in pixels of code blocks, quotes and cards. 0 is square. */
  radius: number;
  card: (typeof CARDS)[number];
  /** The top edge of a card: nothing, a bar in the accent colour, or a soft tint of it. */
  cardTop: (typeof CARD_TOPS)[number];
  headingStyle: (typeof HEADING_STYLES)[number];
  cover: (typeof COVERS)[number];
  table: (typeof TABLES)[number];
};

/** Plain black on white. Used only for a value that is missing or not valid, never offered as a "theme". */
export const PLAIN_STYLE: ArtifactStyle = {
  accent: "#1f4fbf",
  background: "#ffffff",
  baseSize: 16,
  border: "#d9d9d9",
  bodyFont: "sans",
  card: "outlined",
  cardTop: "none",
  codeBackground: "#f3f3f3",
  codeFont: "mono",
  codeText: "#111111",
  cover: "none",
  heading: "#111111",
  headingFont: "sans",
  headingScale: 1.2,
  headingStyle: "plain",
  lineHeight: 1.6,
  link: "#1f4fbf",
  muted: "#555555",
  radius: 6,
  surface: "#f3f3f3",
  table: "lines",
  text: "#111111",
  width: "normal",
};

const NUMBER_RANGES = { baseSize: [13, 20], headingScale: [1, 1.6], lineHeight: [1.3, 2], radius: [0, 24] } as const;
type NumberKey = keyof typeof NUMBER_RANGES;
const NUMBER_STEPS: Record<NumberKey, number> = { baseSize: 1, headingScale: 0.05, lineHeight: 0.05, radius: 1 };
const FONT_KEYS = ["headingFont", "bodyFont", "codeFont"] as const;
const CHOICES = { card: CARDS, cardTop: CARD_TOPS, cover: COVERS, headingStyle: HEADING_STYLES, table: TABLES, width: WIDTHS } as const;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** `#rgb` or `#rrggbb` in any case becomes `#rrggbb`. Anything else (names, rgb(), CSS tricks) is refused. */
export function normalizeColor(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!match) {
    return null;
  }
  const digits = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join("") : match[1];
  return `#${digits.toLowerCase()}`;
}

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

/**
 * Any value (a model's answer, stored data, a form) as a complete, valid style.
 * A field that is missing or not valid takes the plain value. This keeps what the person chose; `resolveStyle` also guarantees readable text.
 */
export function normalizeStyle(input: unknown): ArtifactStyle {
  const source = isRecord(input) ? input : {};
  const style: ArtifactStyle = { ...PLAIN_STYLE };

  for (const key of COLOR_KEYS) {
    style[key] = normalizeColor(source[key]) ?? PLAIN_STYLE[key];
  }
  for (const key of FONT_KEYS) {
    const value = source[key];
    style[key] = typeof value === "string" && (FONT_IDS as readonly string[]).includes(value) ? (value as FontId) : PLAIN_STYLE[key];
  }
  for (const key of Object.keys(NUMBER_RANGES) as NumberKey[]) {
    const value = Number(source[key]);
    if (typeof source[key] === "number" && Number.isFinite(value)) {
      const [min, max] = NUMBER_RANGES[key];
      style[key] = Number(roundTo(Math.min(max, Math.max(min, value)), NUMBER_STEPS[key]).toFixed(2));
    }
  }
  for (const key of Object.keys(CHOICES) as (keyof typeof CHOICES)[]) {
    const value = source[key];
    const allowed: readonly string[] = CHOICES[key];
    if (typeof value === "string" && allowed.includes(value)) {
      (style as Record<string, unknown>)[key] = value;
    }
  }
  return style;
}

const MIN_CONTRAST = 4.5;

/** Every pair of text and background the style puts on a page, with the contrast it reaches. */
export function styleContrasts(style: ArtifactStyle): { pair: string; ratio: number }[] {
  return [
    { pair: "Text on background", ratio: contrastRatio(style.text, style.background) },
    { pair: "Muted text on background", ratio: contrastRatio(style.muted, style.background) },
    { pair: "Headings on background", ratio: contrastRatio(style.heading, style.background) },
    { pair: "Links on background", ratio: contrastRatio(style.link, style.background) },
    { pair: "Muted text on cards", ratio: contrastRatio(style.muted, style.surface) },
    { pair: "Code text on code background", ratio: contrastRatio(style.codeText, style.codeBackground) },
  ];
}

/** The pairs that fall below 4.5:1, for the Style panel to warn about. */
export const styleProblems = (style: ArtifactStyle) => styleContrasts(style).filter((entry) => entry.ratio < MIN_CONTRAST);

/** The color if it reads on the background, otherwise the fallback. */
const readable = (color: string, background: string, fallback: string) => (contrastRatio(color, background) >= MIN_CONTRAST ? color : fallback);

/**
 * The style as it is drawn: the person's choices, with any text colour that cannot be read replaced by one that can.
 * Every renderer calls this, so a poor choice never produces a page nobody can read.
 */
export function resolveStyle(input: unknown): ArtifactStyle {
  const style = normalizeStyle(input);
  const text = readable(style.text, style.background, readableOn(style.background));
  const muted = readable(style.muted, style.background, text);
  return {
    ...style,
    codeText: readable(style.codeText, style.codeBackground, readableOn(style.codeBackground)),
    heading: readable(style.heading, style.background, text),
    link: readable(style.link, style.background, text),
    muted: readable(muted, style.surface, text),
    text,
  };
}

/** Black or white, whichever reads better on the accent colour (cover bands, slide covers). */
export const onAccent = (style: ArtifactStyle): string => readableOn(style.accent);

/** The CSS font stacks and the Office font names of the three roles. */
export function fontsOf(style: ArtifactStyle) {
  return {
    css: { body: FONTS[style.bodyFont].css, code: FONTS[style.codeFont].css, heading: FONTS[style.headingFont].css },
    office: { body: FONTS[style.bodyFont].office, code: FONTS[style.codeFont].office, heading: FONTS[style.headingFont].office },
  };
}

/** Page width in pixels for the on-screen page and the HTML export. */
export const PAGE_WIDTH = { narrow: 640, normal: 780, wide: 1000 } as const;
