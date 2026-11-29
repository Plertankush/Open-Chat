import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));

/** Unit tests live next to the code they test (`*.test.ts`). `@/` works the same as in the app. */
export default defineConfig({
  resolve: { alias: [{ find: /^@\//, replacement: `${root}` }] },
  test: { environment: "node", include: ["lib/**/*.test.ts", "hooks/**/*.test.ts"] },
});
