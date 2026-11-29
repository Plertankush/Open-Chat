/** Builds a SQLite database file in the browser with sql.js (SQLite compiled to WebAssembly). The library loads only when someone exports. */

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** Where `scripts/copy-sql-wasm.mjs` puts the engine file when dependencies are installed. */
const WASM_URL = `${BASE_PATH}/sql-wasm.wasm`;
const MAX_SQL_CHARS = 2_000_000;

/** Runs the SQL script in a fresh, empty in-memory database and returns the database as file bytes. */
export async function buildSqliteDatabase(sql: string): Promise<Uint8Array> {
  if (sql.trim() === "") {
    throw new Error("There is no SQL to build a database from");
  }
  if (sql.length > MAX_SQL_CHARS) {
    throw new Error("The SQL is too large to turn into a database here");
  }
  const { default: initSqlJs } = await import("sql.js");
  const engine = await initSqlJs({ locateFile: () => WASM_URL }).catch(() => {
    throw new Error("The SQLite engine could not start. Check that public/sql-wasm.wasm exists (it is copied when you run pnpm install)");
  });
  const database = new engine.Database();
  try {
    database.run(sql);
    return database.export();
  } finally {
    database.close();
  }
}
