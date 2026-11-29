import { parseCsv } from "../csv";

/**
 * A sheet artifact is stored as CSV for plain data, or as a JSON workbook when it has several sheets or formulas.
 * A cell that starts with `=` is a formula. Totals are always worked out by formulas, never typed in prose.
 */

export type Sheet = { name: string; rows: string[][] };
export type Workbook = { sheets: Sheet[] };

const MAX_SHEETS = 20;
const DEFAULT_SHEET = "Sheet1";
const FORBIDDEN_NAME = /[\\/?*[\]:]/g;

/** A sheet name Excel accepts: no `\ / ? * [ ] :`, at most 31 characters, never empty. */
export function safeSheetName(name: string, taken: readonly string[] = []): string {
  const base = name.replace(FORBIDDEN_NAME, " ").trim().slice(0, 31) || DEFAULT_SHEET;
  let candidate = base;
  for (let suffix = 2; taken.some((other) => other.toLowerCase() === candidate.toLowerCase()); suffix += 1) {
    candidate = `${base.slice(0, 31 - String(suffix).length - 1)} ${suffix}`;
  }
  return candidate;
}

function fromJson(content: string): Workbook | null {
  try {
    const data: unknown = JSON.parse(content);
    if (typeof data !== "object" || data === null || !("sheets" in data) || !Array.isArray(data.sheets)) {
      return null;
    }
    const taken: string[] = [];
    const sheets = data.sheets.slice(0, MAX_SHEETS).map((raw: unknown): Sheet => {
      const record = typeof raw === "object" && raw !== null ? (raw as { name?: unknown; rows?: unknown }) : {};
      const rows = Array.isArray(record.rows) ? record.rows.map((row: unknown) => (Array.isArray(row) ? row.map((cell) => String(cell ?? "")) : [])) : [];
      const name = safeSheetName(typeof record.name === "string" ? record.name : "", taken);
      taken.push(name);
      return { name, rows };
    });
    return sheets.length > 0 ? { sheets } : null;
  } catch {
    return null;
  }
}

/** Reads sheet content: a JSON workbook, or else CSV as one sheet. */
export function parseWorkbook(content: string): Workbook {
  const trimmed = content.trimStart();
  return (trimmed.startsWith("{") ? fromJson(content) : null) ?? { sheets: [{ name: DEFAULT_SHEET, rows: parseCsv(content) }] };
}

/** True for a cell that is a formula. */
export const isFormula = (cell: string) => cell.startsWith("=") && cell.length > 1;

/** True for a cell that holds a plain number (no thousands separators, no units). */
export const isNumber = (cell: string) => /^-?\d+(\.\d+)?$/.test(cell.trim());

/** The column letter for a zero-based column: 0 is A, 26 is AA. */
export function columnName(index: number): string {
  let name = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  }
  return name;
}
