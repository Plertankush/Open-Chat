import { describe, expect, it } from "vitest";
import { sheetsToSql } from "./sheet-sql";

describe("sheetsToSql", () => {
  it("makes one table per sheet and infers column types", () => {
    const sql = sheetsToSql([{ name: "Plans", rows: [["Name", "Seats", "Price", "Code"], ["Free", "1", "0", "007"], ["Pro", "5", "9.5", "x"]] }]);
    expect(sql).toContain('CREATE TABLE "Plans" ("Name" TEXT, "Seats" INTEGER, "Price" REAL, "Code" TEXT);');
    expect(sql).toContain("INSERT INTO \"Plans\" VALUES ('Free', 1, 0, '007');");
    expect(sql).toContain("INSERT INTO \"Plans\" VALUES ('Pro', 5, 9.5, 'x');");
  });

  it("escapes quotes in names and values, and turns empty cells into NULL", () => {
    const sql = sheetsToSql([{ name: 'A"B', rows: [["It's"], [""], ["O'Neil"]] }]);
    expect(sql).toContain('CREATE TABLE "A""B" ("It\'s" TEXT);');
    expect(sql).toContain('INSERT INTO "A""B" VALUES (NULL);');
    expect(sql).toContain("INSERT INTO \"A\"\"B\" VALUES ('O''Neil');");
  });

  it("names empty and repeated columns, and keeps formulas as text", () => {
    const sql = sheetsToSql([{ name: "S", rows: [["a", "A", ""], ["=1+1", "2", "3"]] }]);
    expect(sql).toContain('("a" TEXT, "A_2" INTEGER, "column_3" INTEGER)');
    expect(sql).toContain("VALUES ('=1+1', 2, 3)");
  });

  it("skips sheets without a header and returns an empty script when nothing is left", () => {
    expect(sheetsToSql([{ name: "Empty", rows: [] }])).toBe("");
  });

  it("wraps everything in one transaction", () => {
    const sql = sheetsToSql([{ name: "S", rows: [["a"]] }]);
    expect(sql.startsWith("BEGIN;\n")).toBe(true);
    expect(sql.endsWith("COMMIT;\n")).toBe(true);
  });
});
