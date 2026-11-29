/**
 * What a new artifact of a file format starts with: a small file that is valid for its tool, so it can be saved
 * and used straight away. The tsconfig starter is based on the Next.js and Strictest bases of tsconfig/bases (MIT);
 * see THIRD_PARTY_NOTICES.md.
 */

const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
const clean = (text: string) => text.replace(/[<>&"]/g, "");
const markdownDeck = (title: string) => `# ${title}\n\nA one-line promise\n\n---\n\n## The problem\n\n- Who has it\n- What it costs them\n\n---\n\n## The solution\n\n- What it does\n- Why it is better\n\n---\n\n## Next steps\n\n- One clear ask\n`;
const hello = (comment: string) => `${comment} Hello from Planwise`;

const NODE_IGNORE = ["node_modules/", ".next/", "dist/", "build/", "coverage/", ".env", ".env.*", "!.env.example", "*.log", ".DS_Store", ".idea/", ".vscode/*", "!.vscode/extensions.json"].join("\n");

const FILE_MAP = (files: Record<string, string>) => json(files);

const WEB_FILES = (title: string) =>
  FILE_MAP({
    "app.js": 'document.querySelector("#app").textContent = "Hello from Planwise";\n',
    "index.html": `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width,initial-scale=1">\n  <title>${clean(title)}</title>\n</head>\n<body>\n  <main id="app"></main>\n  <script src="app.js"></script>\n</body>\n</html>\n`,
  });

const STARTERS: Record<string, (title: string) => string> = {
  md: (title) => `# ${title}\n\n`,
  mdx: (title) => `# ${title}\n\nWrite Markdown here. Components can be used too.\n`,
  txt: () => "",
  pdf: (title) => `# ${title}\n\n`,
  docx: (title) => `# ${title}\n\n`,
  doc: (title) => `# ${title}\n\n`,
  epub: (title) => `# ${title}\n\n## Chapter 1\n\n`,
  sqlite: () => "CREATE TABLE example (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL\n);\n",
  astro: () => '---\nconst title = "Hello from Planwise";\n---\n\n<h1>{title}</h1>\n',
  bash: () => '#!/usr/bin/env bash\nset -euo pipefail\n\necho "Hello from Planwise"\n',
  bpmn: (title) => `<?xml version="1.0" encoding="UTF-8"?>\n<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL" id="defs" targetNamespace="http://planwise.app/bpmn">\n  <process id="process" name="${clean(title)}" isExecutable="false">\n    <startEvent id="start"/>\n    <task id="task" name="Do the work"/>\n    <endEvent id="end"/>\n    <sequenceFlow id="f1" sourceRef="start" targetRef="task"/>\n    <sequenceFlow id="f2" sourceRef="task" targetRef="end"/>\n  </process>\n</definitions>\n`,
  c: () => '#include <stdio.h>\n\nint main(void) {\n  printf("Hello from Planwise\\n");\n  return 0;\n}\n',
  cmake: (title) => `cmake_minimum_required(VERSION 3.20)\nproject(${clean(title).replace(/\s+/g, "_")} LANGUAGES CXX)\n\nset(CMAKE_CXX_STANDARD 20)\nadd_executable(app main.cpp)\n`,
  cpp: () => '#include <iostream>\n\nint main() {\n  std::cout << "Hello from Planwise\\n";\n}\n',
  csharp: () => 'Console.WriteLine("Hello from Planwise");\n',
  css: () => ":root {\n  --accent: #ff4f18;\n}\n\nbody {\n  margin: 0;\n  font-family: system-ui, sans-serif;\n}\n",
  d2: () => "start: Start\nwork: Do the work\nend: Done\n\nstart -> work -> end\n",
  dart: () => "void main() {\n  print('Hello from Planwise');\n}\n",
  "db-migration": () => "-- Up\nBEGIN;\n\nCOMMIT;\n\n-- Down\nBEGIN;\n\nCOMMIT;\n",
  "docker-compose": () => 'services:\n  web:\n    build: .\n    ports:\n      - "3000:3000"\n    env_file:\n      - .env\n    restart: unless-stopped\n',
  dockerfile: () => 'FROM node:22-alpine AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:22-alpine\nWORKDIR /app\nENV NODE_ENV=production\nCOPY --from=build /app ./\nEXPOSE 3000\nCMD ["npm", "start"]\n',
  "drizzle-schema": () => 'import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";\n\nexport const users = pgTable("users", {\n  id: serial("id").primaryKey(),\n  email: text("email").notNull().unique(),\n  createdAt: timestamp("created_at").defaultNow().notNull(),\n});\n',
  drawio: (title) => `<mxfile host="planwise"><diagram name="${clean(title)}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/></root></mxGraphModel></diagram></mxfile>\n`,
  editorconfig: () => "root = true\n\n[*]\nindent_style = space\nindent_size = 2\nend_of_line = lf\ncharset = utf-8\ntrim_trailing_whitespace = true\ninsert_final_newline = true\n",
  "eslint-config": () => 'import js from "@eslint/js";\n\nexport default [js.configs.recommended, { ignores: ["dist/", ".next/"] }];\n',
  env: () => "# Copy to .env and fill in. Never commit real values.\nDATABASE_URL=<your-database-url>\nAPP_URL=http://localhost:3000\n",
  gantt: (title) => `gantt\n  title ${clean(title)}\n  dateFormat YYYY-MM-DD\n  section Plan\n  Research :a1, 2026-01-05, 7d\n  Build :after a1, 14d\n`,
  go: () => 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello from Planwise")\n}\n',
  graphql: () => "type Query {\n  hello: String!\n}\n",
  "github-actions": () => "name: CI\n\non:\n  push:\n    branches: [main]\n  pull_request:\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 22\n          cache: npm\n      - run: npm ci\n      - run: npm run lint --if-present\n      - run: npm test --if-present\n",
  gitignore: () => `${NODE_IGNORE}\n`,
  "html-slides": markdownDeck,
  ics: () => "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Planwise//Artifacts//EN\nEND:VCALENDAR\n",
  ipynb: () => json({ cells: [{ cell_type: "markdown", metadata: {}, source: ["# Notebook"] }, { cell_type: "code", execution_count: null, metadata: {}, outputs: [], source: ['print("Hello from Planwise")'] }], metadata: { kernelspec: { display_name: "Python 3", language: "python", name: "python3" } }, nbformat: 4, nbformat_minor: 5 }),
  java: () => 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello from Planwise");\n  }\n}\n',
  js: () => 'console.log("Hello from Planwise");\n',
  jsonl: () => '{"id":1}\n',
  jsx: () => 'export function App() {\n  return <h1>Hello from Planwise</h1>;\n}\n',
  kotlin: () => 'fun main() {\n  println("Hello from Planwise")\n}\n',
  makefile: () => ".PHONY: dev build test\n\ndev:\n\tnpm run dev\n\nbuild:\n\tnpm run build\n\ntest:\n\tnpm test\n",
  "md-slides": markdownDeck,
  mermaid: () => "flowchart TD\n  A[Start] --> B[Next step]\n",
  flowchart: () => "flowchart TD\n  A[Start] --> B{Decision}\n  B -->|Yes| C[Do it]\n  B -->|No| D[Stop]\n",
  "architecture-diagram": () => "flowchart LR\n  user([User]) --> web[Web app]\n  web --> api[API]\n  api --> db[(Database)]\n",
  "sequence-diagram": () => "sequenceDiagram\n  participant U as User\n  participant A as App\n  U->>A: Request\n  A-->>U: Response\n",
  "uml-diagram": () => "classDiagram\n  class Account {\n    +String id\n    +login()\n  }\n",
  mindmap: (title) => `mindmap\n  root((${clean(title)}))\n    Branch one\n    Branch two\n`,
  "dependency-graph": () => "flowchart LR\n  A[Feature A] --> B[Feature B]\n  A --> C[Feature C]\n",
  "er-diagram": () => "erDiagram\n  USER ||--o{ ORDER : places\n",
  plantuml: () => "@startuml\nAlice -> Bob: Hello\nBob --> Alice: Hi\n@enduml\n",
  "next-config": () => 'import type { NextConfig } from "next";\n\nconst config: NextConfig = {\n  reactStrictMode: true,\n};\n\nexport default config;\n',
  npmrc: () => "engine-strict=true\nsave-exact=true\n",
  nvmrc: () => "22\n",
  "package-json": (title) => json({ name: clean(title).toLowerCase().replace(/\s+/g, "-"), private: true, scripts: { build: "next build", dev: "next dev", lint: "eslint .", start: "next start" }, version: "0.1.0" }),
  php: () => "<?php\n\necho \"Hello from Planwise\\n\";\n",
  postman: (title) => json({ info: { name: clean(title), schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" }, item: [{ name: "Health check", request: { method: "GET", url: { host: ["{{baseUrl}}"], path: ["health"], raw: "{{baseUrl}}/health" } } }], variable: [{ key: "baseUrl", value: "http://localhost:3000" }] }),
  powershell: () => 'Write-Host "Hello from Planwise"\n',
  "prettier-config": () => json({ printWidth: 100, semi: true, singleQuote: false, trailingComma: "all" }),
  "prisma-schema": () => 'generator client {\n  provider = "prisma-client-js"\n}\n\ndatasource db {\n  provider = "postgresql"\n  url      = env("DATABASE_URL")\n}\n\nmodel User {\n  id        String   @id @default(cuid())\n  email     String   @unique\n  createdAt DateTime @default(now())\n}\n',
  procfile: () => "web: npm start\n",
  pwa: (title) => FILE_MAP({ "index.html": `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width,initial-scale=1">\n  <link rel="manifest" href="manifest.webmanifest">\n  <title>${clean(title)}</title>\n</head>\n<body>\n  <main id="app">Hello from Planwise</main>\n  <script>if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");</script>\n</body>\n</html>\n`, "manifest.webmanifest": json({ background_color: "#ffffff", display: "standalone", name: clean(title), short_name: clean(title).slice(0, 12), start_url: "/", theme_color: "#ff4f18" }), "sw.js": 'self.addEventListener("fetch", () => {});\n' }),
  py: () => 'def main() -> None:\n    print("Hello from Planwise")\n\n\nif __name__ == "__main__":\n    main()\n',
  pyproject: (title) => `[project]\nname = "${clean(title).toLowerCase().replace(/\\s+/g, "-")}"\nversion = "0.1.0"\nrequires-python = ">=3.11"\ndependencies = []\n`,
  "react-app": (title) => FILE_MAP({ "index.html": `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>${clean(title)}</title>\n</head>\n<body>\n  <div id="root"></div>\n  <script type="module" src="/src/main.jsx"></script>\n</body>\n</html>\n`, "package.json": json({ dependencies: { react: "^19.0.0", "react-dom": "^19.0.0" }, devDependencies: { "@vitejs/plugin-react": "^5.0.0", vite: "^7.0.0" }, name: "react-app", private: true, scripts: { build: "vite build", dev: "vite" }, type: "module", version: "0.1.0" }), "src/App.jsx": "export function App() {\n  return <h1>Hello from Planwise</h1>;\n}\n", "src/main.jsx": 'import { createRoot } from "react-dom/client";\nimport { App } from "./App.jsx";\n\ncreateRoot(document.getElementById("root")).render(<App />);\n', "vite.config.js": 'import react from "@vitejs/plugin-react";\nimport { defineConfig } from "vite";\n\nexport default defineConfig({ plugins: [react()] });\n' }),
  "react-component": () => 'type Props = { title: string };\n\nexport function Card({ title }: Props) {\n  return <section><h2>{title}</h2></section>;\n}\n',
  "requirements-txt": () => "# One package per line, pinned: name==1.2.3\n",
  "robots-txt": () => "User-agent: *\nAllow: /\n\nSitemap: https://example.com/sitemap.xml\n",
  ruby: () => 'puts "Hello from Planwise"\n',
  rust: () => 'fn main() {\n    println!("Hello from Planwise");\n}\n',
  scss: () => "$accent: #ff4f18;\n\n.button {\n  background: $accent;\n\n  &:hover {\n    opacity: 0.9;\n  }\n}\n",
  "sitemap-xml": () => '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>https://example.com/</loc>\n  </url>\n</urlset>\n',
  sql: () => "-- SQL script\nSELECT 1;\n",
  svelte: () => '<script>\n  let name = "Planwise";\n</script>\n\n<h1>Hello from {name}</h1>\n',
  svg: (title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" role="img" aria-label="${clean(title)}"><rect width="400" height="240" fill="#ffffff"/></svg>\n`,
  swift: () => 'print("Hello from Planwise")\n',
  "tailwind-config": () => 'import type { Config } from "tailwindcss";\n\nconst config: Config = {\n  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],\n  theme: { extend: {} },\n};\n\nexport default config;\n',
  toml: () => 'title = "Settings"\n\n[server]\nport = 3000\n',
  tsconfig: () => json({ compilerOptions: { esModuleInterop: true, incremental: true, isolatedModules: true, jsx: "preserve", lib: ["dom", "dom.iterable", "esnext"], module: "esnext", moduleResolution: "bundler", noEmit: true, noFallthroughCasesInSwitch: true, noImplicitOverride: true, noImplicitReturns: true, noUncheckedIndexedAccess: true, paths: { "@/*": ["./*"] }, plugins: [{ name: "next" }], resolveJsonModule: true, skipLibCheck: true, strict: true }, exclude: ["node_modules"], include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"] }),
  ts: () => 'export const greeting: string = "Hello from Planwise";\n',
  "vite-config": () => 'import { defineConfig } from "vite";\n\nexport default defineConfig({\n  server: { port: 5173 },\n});\n',
  "unit-tests": () => 'import { describe, expect, it } from "vitest";\n\ndescribe("example", () => {\n  it("adds numbers", () => {\n    expect(1 + 1).toBe(2);\n  });\n});\n',
  "integration-tests": () => 'import { describe, expect, it } from "vitest";\n\ndescribe("api", () => {\n  it("answers the health check", async () => {\n    const response = await fetch("http://localhost:3000/health");\n    expect(response.status).toBe(200);\n  });\n});\n',
  "e2e-tests": () => 'import { expect, test } from "@playwright/test";\n\ntest("home page loads", async ({ page }) => {\n  await page.goto("/");\n  await expect(page).toHaveTitle(/.+/);\n});\n',
  "interactive-html": (title) => `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width,initial-scale=1">\n  <title>${clean(title)}</title>\n  <style>body{font-family:system-ui,sans-serif;margin:2rem}</style>\n</head>\n<body>\n  <h1>${clean(title)}</h1>\n  <button id="go">Click me</button>\n  <script>document.getElementById("go").onclick = () => alert("Hello from Planwise");</script>\n</body>\n</html>\n`,
  "js-app": WEB_FILES,
  "interactive-dashboard": WEB_FILES,
  "interactive-chart": WEB_FILES,
  "interactive-table": WEB_FILES,
  html: (title) => `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>${clean(title)}</title>\n</head>\n<body>\n</body>\n</html>\n`,
  json: () => "{}\n",
  tsv: () => "A\tB\tC\n",
  tsx: () => 'export function App() {\n  return <h1>Hello from Planwise</h1>;\n}\n',
  vue: () => '<script setup lang="ts">\nconst name = "Planwise";\n</script>\n\n<template>\n  <h1>Hello from {{ name }}</h1>\n</template>\n',
  yaml: () => "name: example\nversion: 1\n",
};

/** The starter text for a file format, or undefined when the format has none (a spreadsheet header, for example). */
export function formatStarter(id: string, title: string): string | undefined {
  return STARTERS[id]?.(title);
}
