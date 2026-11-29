/** Pure helpers for the technical and design blocks. */

const HEX = /^#([0-9a-fA-F]{6})$/;
const SECRET_NAME = /key|secret|token|password|passwd|credential|private/i;
const SQL_NAME = /[^A-Za-z0-9_]/g;

function channel(hex: string, start: number): number {
  const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
  return value <= 0.039_28 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance of a `#rrggbb` colour (WCAG 2). Anything else counts as black. */
export function luminance(hex: string): number {
  const match = HEX.exec(hex);
  if (!match) {
    return 0;
  }
  const digits = match[1];
  return 0.2126 * channel(digits, 0) + 0.7152 * channel(digits, 2) + 0.0722 * channel(digits, 4);
}

/** WCAG contrast ratio between two colours, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** White or black, whichever reads better on the given background. */
export function readableOn(background: string): "#ffffff" | "#000000" {
  return contrastRatio(background, "#ffffff") >= contrastRatio(background, "#000000") ? "#ffffff" : "#000000";
}

/** The WCAG level text of normal size reaches at this ratio. */
export function wcagLevel(ratio: number): "AAA" | "AA" | "Fails AA" {
  if (ratio >= 7) {
    return "AAA";
  }
  return ratio >= 4.5 ? "AA" : "Fails AA";
}

/** True when a variable's name suggests its value is a secret. */
export function isSecretName(name: string): boolean {
  return SECRET_NAME.test(name);
}

type Column = { name: string; type: string; key?: "pk" | "fk" | "unique"; nullable?: boolean };

/** A `CREATE TABLE` statement for the table block, so it can be copied into a database tool. */
export function toCreateTable(name: string, columns: readonly Column[]): string {
  const safe = (text: string) => text.replace(SQL_NAME, "_");
  const primary = columns.filter((column) => column.key === "pk").map((column) => safe(column.name));
  const body = columns.map((column) => {
    const parts = [`  ${safe(column.name)} ${column.type}`];
    if (column.nullable !== true && column.key !== "pk") {
      parts.push("NOT NULL");
    }
    if (column.key === "unique") {
      parts.push("UNIQUE");
    }
    return parts.join(" ");
  });
  if (primary.length > 0) {
    body.push(`  PRIMARY KEY (${primary.join(", ")})`);
  }
  return `CREATE TABLE ${safe(name)} (\n${body.join(",\n")}\n);`;
}

/** A font family that is safe to put in a style: letters, digits, spaces and hyphens only. */
export function safeFontFamily(family: string): string | undefined {
  return /^[\w\s-]{1,60}$/.test(family) ? `"${family.trim()}", sans-serif` : undefined;
}
