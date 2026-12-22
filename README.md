# An Portfolio

Minimal personal portfolio with isolated interactive showcases, built with React, Vite (Multi-Page App), and TypeScript.

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
```

## Build & Preview

```bash
npm run build
npm run preview
```

The production output is generated in `dist/`.

## Content

Edit portfolio profile, showcase metadata, and contact info in:

```txt
content.json
```

The JSON content is validated at build/runtime in:

```txt
src/content.ts
```

## Adding a New Showcase

`vite.config.ts` automatically discovers every `showcase/*/index.html` entry, and the floating `ShowcaseBar` reads directly from `content.json`.

1. Create `showcase/<slug>/index.html` pointing to its entry script under `src/showcases/<slug>/main.tsx`.
2. Add a corresponding entry to the `showcases` array in `content.json`:
   ```json
   {
     "name": "My Showcase",
     "category": "Canvas",
     "description": "One concise sentence describing the interaction.",
     "focus": "Short focus label",
     "stack": "React, Canvas API",
     "path": "/showcase/<slug>/"
   }
   ```
   Optional: add `"notes": [{ "title": "...", "body": "..." }]` to fill the build notes behind the `Demo` button in the `ShowcaseBar`.

   Optional: add `"preview": "algorithmic" | "elastic" | "magnetic"` for a custom motif strip on the homepage card (otherwise a neutral Soft Sage grid motif is shown).

When more than 3 showcases exist in `content.json`, the homepage automatically enables category filter pills, horizontal scroll arrows, keyboard `←`/`→` navigation, and a visible range counter (`01–03 / 06`).

## Deploy To Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- Node version: `22` (pinned in `.node-version`)
- Environment variable: `SITE_URL` (for example `https://example.com`), used to build absolute `og:image` URLs for link previews. Without it the tags use root-relative paths, which some social crawlers ignore.

Link preview images live in `public/og/` (`home.jpg` plus one `<slug>.jpg` per showcase, 1200 × 630).
