import type { Sheet } from "./workbook";

/**
 * Turns sheets into a SQL script (one table per sheet) that SQLite can run. Pure text in, text out, so it is easy to test.
 * Column types are worked out from the data: a column of whole numbers is INTEGER, of other numbers REAL, anything else TEXT.
 * A formula cell (starting with `=`) is kept as text, because SQLite cannot work it out.
 */

const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;
const WHOLE_NUMBER = /^-?(?:0|[1-9]\d{0,14})$/;
// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are exactly what a name must not contain
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/g;

const quoteName = (name: string) => `"${name.replace(/"/g, '""')}"`;
const quoteText = (value: string) => `'${value.replace(/'/g, "''")}'`;

type ColumnType = "INTEGER" | "REAL" | "TEXT";

/** Names that are not empty and not repeated (SQLite compares names without regard to case). */
function uniqueNames(raw: readonly string[], fallbackPrefix: string): string[] {
  const used = new Set<string>();
  return raw.map((name, index) => {
    const base = name.replace(CONTROL_CHARACTERS, " ").trim() || `${fallbackPrefix}_${index + 1}`;
    let candidate = base;
    for (let suffix = 2; used.has(candidate.toLowerCase()); suffix += 1) {
      candidate = `${base}_${suffix}`;
    }
    used.add(candidate.toLowerCase());
    return candidate;
  });
}

function columnType(values: readonly string[]): ColumnType {
  const filled = values.map((value) => value.trim()).filter((value) => value !== "");
  if (filled.length === 0 || !filled.every((value) => NUMBER.test(value))) {
    return "TEXT";
  }
  return filled.every((value) => WHOLE_NUMBER.test(value)) ? "INTEGER" : "REAL";
}

function valueSql(cell: string | undefined, type: ColumnType): string {
  const value = cell ?? "";
  if (value.trim() === "") {
    return "NULL";
  }
  return type === "TEXT" ? quoteText(value) : value.trim();
}

/** The SQL that builds every sheet that has a header row as a table, inside one transaction. */
export function sheetsToSql(sheets: readonly Sheet[]): string {
  const tableNames = uniqueNames(
    sheets.map((sheet) => sheet.name),
    "table"
  );
  const statements: string[] = [];

  sheets.forEach((sheet, sheetIndex) => {
    const [header, ...body] = sheet.rows;
    if (!header || header.length === 0) {
      return;
    }
    const width = Math.max(header.length, ...body.map((row) => row.length));
    const columns = uniqueNames(Array.from({ length: width }, (_, index) => header[index] ?? ""), "column");
    const types = columns.map((_, index) => columnType(body.map((row) => row[index] ?? "")));
    const table = quoteName(tableNames[sheetIndex]);

    statements.push(`CREATE TABLE ${table} (${columns.map((name, index) => `${quoteName(name)} ${types[index]}`).join(", ")});`);
    for (const row of body) {
      statements.push(`INSERT INTO ${table} VALUES (${columns.map((_, index) => valueSql(row[index], types[index])).join(", ")});`);
    }
  });

  return statements.length === 0 ? "" : `BEGIN;\n${statements.join("\n")}\nCOMMIT;\n`;
}
