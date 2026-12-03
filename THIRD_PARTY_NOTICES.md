# Third-party notices

The code in this repository is licensed under Apache-2.0 (see `LICENSE` and `NOTICE`).
The items below are used as dependencies or as the base of a template.
Each is permissively licensed (MIT or Apache-2.0); the licence text stays with the original project.

| What | Where it is used | Source | Licence |
| --- | --- | --- | --- |
| vercel/ai-chatbot | Base of the chat UI, sidebar history and artifacts panel | https://github.com/vercel/ai-chatbot | Apache-2.0 |
| Zola, prompt-kit | UX reference only; components written from scratch | https://github.com/ibelick/zola, https://github.com/ibelick/prompt-kit | Apache-2.0, MIT |
| PptxGenJS | PowerPoint export (`lib/artifacts/export/pptx.ts`), a dependency | https://github.com/gitbrent/PptxGenJS | MIT |
| Mermaid | Draws diagrams as SVG and PNG for export (`lib/artifacts/export/diagram.ts`), loaded only when a diagram is exported | https://github.com/mermaid-js/mermaid | MIT |
| sql.js | SQLite export (`lib/artifacts/export/sqlite.ts`), loaded only on export; its `.wasm` file is copied to `public/` after install | https://github.com/sql-js/sql.js | MIT |
| Vitest | Unit tests (`pnpm test`), a dev dependency | https://github.com/vitest-dev/vitest | MIT |
| tsconfig/bases (Next.js and Strictest) | Starter for the `tsconfig.json` artifact (`lib/artifacts/starters.ts`) | https://github.com/tsconfig/bases | MIT |
| prosemirror-diff | `lib/editor/diff.js` (modified) | https://github.com/hamflx/prosemirror-diff | MIT |

All other dependencies are listed in `package.json`, each under its own licence.

Product and company names that appear in this repository belong to their owners. Their use does not imply affiliation or endorsement.
