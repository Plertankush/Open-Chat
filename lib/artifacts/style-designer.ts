import type { ArtifactFamily } from "./family";
import { type ArtifactStyle, normalizeStyle } from "./style";

/**
 * Designs a style for one artifact. This is the stand-in for the planner model: until a model is connected, it makes a look that is
 * different for each artifact (from its title, type and a seed) instead of choosing from a list. The model will fill the same
 * `ArtifactStyle` object, and the same checks in `style.ts` apply to whatever it writes.
 */

export type DesignRequest = {
  title: string;
  typeId: string;
  family: ArtifactFamily;
  /** Change it to get a different look for the same artifact ("Redesign"). */
  seed?: string;
};

/** A small, repeatable random generator, so the same request always gives the same look. */
function randomFrom(text: string): () => number {
  let hash = 2166136261;
  for (const char of text) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  }
  let state = hash >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** A colour from hue (0 to 360), saturation and lightness (0 to 100) as `#rrggbb`. */
export function hsl(hue: number, saturation: number, lightness: number): string {
  const s = saturation / 100;
  const l = lightness / 100;
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return `#${[channel(0), channel(8), channel(4)].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

function pick<T>(random: () => number, options: readonly (readonly [T, number])[]): T {
  const total = options.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = random() * total;
  for (const [value, weight] of options) {
    roll -= weight;
    if (roll < 0) {
      return value;
    }
  }
  return options[0][0];
}

export function designStyle({ title, typeId, family, seed = "" }: DesignRequest): ArtifactStyle {
  const random = randomFrom(`${typeId}|${title.trim().toLowerCase()}|${seed}`);
  const hue = Math.floor(random() * 360);
  const slides = family === "slides";
  const accentLightness = 34 + random() * 14;
  const dark = random() < 0.4;
  const background = pick(random, [
    [hsl(hue, 20, 99), 5],
    [hsl(hue, 35, 96), 3],
    [hsl(40, 45, 96), 2],
  ]);
  const surface = hsl(hue, 28, 93);
  const headingFont = pick(random, [
    ["sans", slides ? 5 : 4],
    ["serif", slides ? 1 : 3],
    ["classic", slides ? 0 : 2],
    ["humanist", 2],
  ] as const);
  const bodyFont = pick(random, [
    [headingFont, 5],
    ["sans", 3],
    ["humanist", 1],
    ["serif", 1],
  ] as const);

  return normalizeStyle({
    accent: hsl(hue, 55 + random() * 25, accentLightness),
    background,
    baseSize: slides ? 18 : 15 + Math.floor(random() * 3),
    border: hsl(hue, 20, 85),
    bodyFont,
    card: pick(random, [["flat", 2], ["outlined", 4], ["raised", 2]] as const),
    cardTop: pick(random, [["none", 4], ["bar", 3], ["tint", 2]] as const),
    codeBackground: dark ? hsl(hue, 25, 14) : surface,
    codeText: dark ? hsl(hue, 20, 90) : hsl(hue, 25, 12),
    cover: slides ? "full" : pick(random, [["none", 3], ["band", 4], ["full", 2]] as const),
    heading: random() < 0.5 ? hsl(hue, 25, 10) : hsl(hue, 60, 22),
    headingFont,
    headingScale: 1.1 + Math.floor(random() * 6) * 0.05,
    headingStyle: pick(random, [["plain", 3], ["underline", 3], ["bar", 2], ["caps", 1]] as const),
    lineHeight: 1.5 + Math.floor(random() * 5) * 0.05,
    link: hsl(hue, 65, 30),
    muted: hsl(hue, 12, 34),
    radius: pick(random, [[0, 2], [2, 2], [6, 2], [10, 3], [14, 2], [18, 1]] as const),
    surface,
    table: pick(random, [["lines", 3], ["zebra", 3], ["plain", 1]] as const),
    text: hsl(hue, 25, 10),
    width: pick(random, [["narrow", 2], ["normal", 5], ["wide", 1]] as const),
  });
}
