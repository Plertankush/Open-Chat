<h1 align="center">Planwise</h1>

<p align="center">
  <b>Open-source chat UI and UX for AI-style apps.</b><br>
  A ready-made, polished interface in the style of modern AI assistants, so you do not have to design and build the frontend from scratch.
</p>

<p align="center">
  <a href="https://planwise-delta.vercel.app"><b>Live preview</b></a> ·
  <a href="docs/PAGES.md">All pages</a> ·
  <a href="docs/CUSTOMIZING.md">Customize</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue.svg"></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-App%20Router-black">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61dafb">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-38bdf8">
  <img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg">
</p>

## Preview

<table>
  <tr>
    <td width="33%" align="center">
      <img src="screenshots/planwise-chat.webp" alt="Planwise chat screen with rich message blocks" width="100%">
      <br><sub>Chat</sub>
    </td>
    <td width="33%" align="center">
      <img src="screenshots/planwise-sidebar.webp" alt="Planwise sidebar with history, clusters, skills, artifacts and library" width="100%">
      <br><sub>Sidebar</sub>
    </td>
    <td width="33%" align="center">
      <img src="screenshots/planwise-settings.webp" alt="Planwise settings home with profile, appearance and accessibility pages" width="100%">
      <br><sub>Settings</sub>
    </td>
  </tr>
</table>

Try it yourself: **https://planwise-delta.vercel.app**

## Why Planwise

Every AI product needs the same screens: a chat window, a message box, history, settings, a place for files and documents. Building and polishing them takes weeks. Planwise gives you all of them, already designed and connected, with the UX details people expect from the best AI assistants. Start from a finished interface and spend your time on what makes your product different.

## What you get

**Chat**
- Chat screen with copy, regenerate, branch and quote-selected-text on messages.
- Message box with file attachments, voice recording, a slash-command menu and a skills button.
- Ask and Create modes, with starter cards and prompt suggestions on the home screen.
- Sidebar with history, search, pin, archive and delete. It becomes a drawer on phones.
- 122 rich block types a reply can show: text and lists, tables and charts, diagrams, forms and inputs, cards and callouts, and more.

**Workspace**
- **Artifacts:** documents and files in 11 categories (documents, web, code, data, slides, diagrams, interactive, config, API, testing, business). Preview, edit, style, review and version history. Export to Markdown, PDF, PowerPoint, SQLite and more.
- **Clusters:** groups of related chats that share instructions, notes and files.
- **Projects:** folders and files with tags.
- **Skills:** 23 built-in skills in 7 categories. Turn them on or off, or create your own.
- **Library:** all your files in one place, filtered by type.
- **Search:** a search box over saved chats.

**Account and settings**
- Login and register pages.
- Profile, appearance, accessibility, language and region, memory, notifications, privacy, data export, archived chats, general, AI preferences, plan and usage, and help and about.

**Design**
- Dark-first, flat 2D design with a light theme, accent colours, high-contrast mode and keyboard shortcuts.
- A custom icon set, a logo you can swap, and an animated loader.

See [docs/PAGES.md](docs/PAGES.md) for all 29 pages.

## Tech stack

[Next.js](https://nextjs.org) (App Router) · [React 19](https://react.dev) · [TypeScript](https://www.typescriptlang.org) · [Tailwind CSS 4](https://tailwindcss.com) · [shadcn/ui](https://ui.shadcn.com) and [Radix UI](https://www.radix-ui.com) · [Framer Motion](https://motion.dev) · [AI SDK](https://ai-sdk.dev) · [SWR](https://swr.vercel.app) · [Vitest](https://vitest.dev)

## Quick start

Requirements: Node.js 22+ and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/Plertankush/Open-Chat.git
cd Open-Chat
pnpm install
pnpm dev
```

Open http://localhost:3000.

```bash
pnpm build   # production build
pnpm start   # serve the production build
pnpm test    # unit tests (Vitest)
pnpm check   # lint and format check
pnpm fix     # auto-fix lint and format
```

## Make it yours

Rename the app, swap the logo, change colours, edit skills and starter prompts. The full list of files is in [docs/CUSTOMIZING.md](docs/CUSTOMIZING.md).

## Project structure

| Path | What is inside |
| --- | --- |
| `app/` | Pages and layouts |
| `components/chat/` | Chat screen, message box, sidebar and message blocks |
| `components/ai-elements/` | Prompt input, code block and tool UI |
| `components/artifacts/` | Artifact pages and workspace |
| `components/clusters/`, `components/projects/`, `components/library/` | Clusters, Projects and Library pages |
| `components/skills/` | Skills page |
| `components/settings/` | Settings pages |
| `components/icons/`, `components/brand/` | Icon set, logo and loader |
| `lib/chat-blocks/` | Block schema, parser and tests |
| `lib/artifacts/` | Artifact types, templates, styles, versions, review and export |
| `lib/api/`, `lib/db/`, `lib/auth.ts` | Sample data that fills the screens |
| `styles/` | Surfaces, accents and loader animation |
| `docs/` | Page list and customization guide |

## FAQ

**What is Planwise?** A complete chat interface (screens, layout, components and UX) for AI-style apps, released as open source.

**Is it a full product?** No. It is the frontend: the UI and UX. You add your own data and logic on top.

**Can I use it in a commercial project?** Yes. It is licensed under Apache-2.0. Keep the license and notice files (see [License](#license)).

**Can I change the name, logo and colours?** Yes. See [docs/CUSTOMIZING.md](docs/CUSTOMIZING.md).

**Does it work on phones?** The layout adapts to small screens, and the sidebar becomes a drawer.

## Contributing

Pull requests, bug reports and ideas are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, and follow the [Code of Conduct](CODE_OF_CONDUCT.md). For security problems, see [SECURITY.md](SECURITY.md).

## License

Licensed under the [Apache License 2.0](LICENSE). Credits are in [NOTICE](NOTICE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

The chat UI started from [vercel/ai-chatbot](https://github.com/vercel/ai-chatbot) (Apache-2.0), which is why this project stays under Apache-2.0. The Planwise name and logo are not licensed for use as your own branding.

Planwise is an independent project. It is not affiliated with, endorsed by or sponsored by any AI product or company. Product names mentioned in comparisons belong to their owners.

## Author

Built by [Plert](https://github.com/Plertankush).
