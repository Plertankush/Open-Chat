# Planwise

Open-source frontend for an AI-powered software-planning workspace: idea to requirements, architecture blueprint, risks, roadmap and developer handoff. It plans; it does not write or run code.

**[Live preview](https://plertankush.github.io/Open-Chat/)**: open it in the browser, nothing to install.

## Screenshots

<p align="center">
  <img src="screenshots/chat.png" alt="Chat with planning blocks" width="100%">
</p>
<p align="center">
  <img src="screenshots/artifacts.png" alt="Artifacts workspace" width="49%">
  <img src="screenshots/settings.png" alt="Settings" width="49%">
</p>

> **Status: frontend only.** There is no server, login, database or AI service. The chat answers with a placeholder reply and everything is saved in your browser (`localStorage` / IndexedDB). No environment variables are needed.

## Features

- Chat UI with history, search, quote-on-select, regenerate, branch, pin and archive
- Ask / Plan modes, skills menu, slash commands, voice input
- 122 rich chat block types (tables, charts, diagrams, forms, planning cards and more)
- Artifacts workspace: preview, edit, style, version history, review and export (Markdown, PDF, PowerPoint, SQLite and more)
- Clusters (groups of related chats), Projects, and a file Library
- Full settings: profile, appearance, accent colours, language and region, memory, accessibility, data export
- Dark-first, flat 2D design with a custom icon set and an animated loader

## Tech stack

Next.js (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui (Radix), Framer Motion, AI SDK, SWR.

## Getting started

Requirements: Node.js 22+ and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/Plertankush/Open-Chat.git
cd Open-Chat
pnpm install
pnpm dev
```

Open http://localhost:3000.

Other commands:

```bash
pnpm build   # production build
pnpm start   # serve the production build
pnpm test    # unit tests (Vitest)
pnpm check   # lint and format check
pnpm fix     # auto-fix lint and format
```

## Project layout

| Path | What is inside |
| --- | --- |
| `app/` | Pages and layouts; `app/globals.css` holds the dark and light design tokens |
| `components/chat/` | Chat UI, composer, sidebar, message blocks |
| `components/ai-elements/` | Prompt input, code block, tool UI |
| `components/artifacts/` | Artifact pages and workspace |
| `components/clusters/`, `components/projects/`, `components/library/` | Clusters, Projects, Library |
| `components/settings/` | Settings pages |
| `components/icons/`, `components/brand/` | Icon set, logo and loader |
| `lib/chat-blocks/` | Block schema, parser and renderers |
| `lib/artifacts/` | Artifact types, templates, styles, versions, review and exporters |
| `lib/api/`, `lib/db/`, `lib/auth.ts` | In-browser stand-ins for an API, database and sign-in (see below) |
| `lib/ai/mock-reply.ts` | Placeholder assistant reply |
| `styles/` | Flat surfaces, accents, loader keyframes |

## Connecting your own backend

The app talks to `/api/*` through `apiFetch` in `lib/api/client.ts`, which is answered in the browser by the handlers in `lib/api/routes/`. To use a real backend:

1. Move the handlers in `lib/api/routes/` into `app/api/**/route.ts` (or your own server).
2. Swap `apiFetch` for the real `fetch`.
3. Replace `lib/db/queries.ts` (data) and `lib/auth.ts` (user) with real implementations.
4. Replace `lib/ai/mock-reply.ts` with a real model call.

Components do not need to change.

## Deploying

**GitHub Pages (live preview).** The app runs fully in the browser, so it can be published as a static site. The workflow in `.github/workflows/pages.yml` builds it on every push to `main` and publishes it to `https://plertankush.github.io/Open-Chat/`. One-time setup: repo Settings > Pages > Build and deployment > Source: **GitHub Actions**.

To build the same static site locally:

```bash
GITHUB_PAGES=true pnpm build   # output goes to ./out
```

On the preview, opening a deep link directly (for example a chat URL) can show a 404 page. Start from the home page and navigate inside the app.

**Vercel or any Next.js host.** Works out of the box (`vercel.json` sets the pnpm install and build commands). Commit `pnpm-lock.yaml` after the first `pnpm install`.

## Contributing

Pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Licensed under the [Apache License 2.0](LICENSE). See [NOTICE](NOTICE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for credits.

The chat UI started from [vercel/ai-chatbot](https://github.com/vercel/ai-chatbot) (Apache-2.0), which is why this project stays under Apache-2.0. The name and logo are not licensed for use as your own branding.
