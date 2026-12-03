# Customizing Planwise

Everything below is plain code in this repository. Change it, then run `pnpm dev` to see the result.

## Name

Search the project for `Planwise` and replace it with your own name. It appears in the page titles, the sidebar, the login screen, the settings pages, the README and `package.json`. Also update `NEXT_PUBLIC_APP_URL` (see below) and the metadata in `app/layout.tsx`.

## Logo and icons

| What | Where |
| --- | --- |
| Logo component | `components/brand/logo.tsx` |
| Logo files | `public/logo.svg`, `public/logo-white.svg` |
| Browser and app icons | `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico` |
| Social preview image | `app/opengraph-image.png`, `app/twitter-image.png` |
| Default profile picture | `public/avatar.svg` |
| Animated loader | `components/brand/mascot.tsx` and `styles/mascot.css` |
| Icon set | `components/icons/` |

## Colours and theme

- Light and dark colours are tokens in `app/globals.css`. Change the token values and the whole app follows.
- The brand colour is `--brand`.
- Accent colour choices shown in Settings are defined in `lib/accents.ts` and `styles/accents.css`.
- Flat surfaces and borders are in `styles/`.

## Text on the home screen

| What | Where |
| --- | --- |
| Greeting title and subtitle | `components/chat/greeting.tsx` |
| Message box placeholder | `components/chat/multimodal-input.tsx` |
| Starter cards and their prompts | `lib/suggestion-categories.ts` |
| Ask and Create modes | `lib/mode.ts` |

## Skills

Built-in skills are rows in `lib/skills.ts`. Each row has seven values, in this order:

```ts
["id", "Name", "Category", "icon", "Description", "Inputs; separated; by semicolons", "Outputs; separated; by semicolons"]
```

The categories are the list `SKILL_CATEGORIES` in the same file.

## Plans and usage page

Plan names, taglines and features are in `lib/pricing.ts`.

## Artifact types

Artifact categories are in `lib/artifacts/catalog.ts`. Each type is defined in a file under `lib/artifacts/`, for example `documents.ts`. Export formats are in `lib/artifacts/export/`.

## Sample data

The screens are filled with sample data from `lib/api/`, `lib/db/` and `lib/auth.ts`. Demo projects are in `lib/projects/seed.ts`. Replace these files with your own data layer when you build on Planwise.

## Environment variables

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Public address of your site, used for the sitemap and social preview | `https://planwise-delta.vercel.app` |
| `BASE_PATH` | Serve the app from a sub-path, for example `/app` | empty |

Copy `.env.example` to `.env.local` to set them.
