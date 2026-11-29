// Copies the SQLite engine (sql.js) into public/ so the browser can load it when someone exports a SQLite file.
// Runs after `pnpm install`. If sql.js is not installed yet, it does nothing and the export explains what is missing.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "sql.js", "dist", "sql-wasm.wasm");
const target = join(root, "public", "sql-wasm.wasm");

if (existsSync(source)) {
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source, target);
}
