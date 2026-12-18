# Clapboard

A phone-first call sheet app for film shoots. Set up a shoot day, add scenes and cast, and send one link that opens a clean call sheet on any phone, in time order. No sign-in.

**Live:** https://clapboard-wine.vercel.app/
**Repo:** https://github.com/zooperic/clapboard
**Write-up for reviewers:** [docs/WRITEUP.md](./docs/WRITEUP.md)
**Requirements and decisions:** [REQUIREMENTS.md](./REQUIREMENTS.md)

## Two apps, one deployment

| Path | What it is |
| --- | --- |
| [`/`](https://clapboard-wine.vercel.app/) (redirects to `/clapboard`) | **Clapboard**, the product: projects, shoot days, scenes and cast, a clean call sheet, per-person share links with Confirm and Add to calendar, WhatsApp sharing, print, paste-to-fill, a scene deck, calendar, scoped notes and a rule-based Ask box. One self-contained file: `public/clapboard/index.html`. |
| [`/basic`](https://clapboard-wine.vercel.app/basic) | **The base app** I built first in React, Vite and TypeScript, with 19 tests and an AI fallback for pasted scene lists. The rest of this README describes it. |

Routing lives in `vercel.json`: a temporary redirect sends `/` to `/clapboard`, and a rewrite serves the base app at `/basic`.

## Base app: what it does
- Edit the shoot day, scenes and cast on three swipeable panes. Every change is saved in the browser.
- View the call sheet: a slate card with the general call, then Cast and Scenes, each sorted by time.
- Share: the whole sheet is compressed into the link, so it opens on any phone without a backend.
- Print: a plain black-on-white layout with both sections.
- Fill from text: paste a scene list. A rule-based parser reads it first; if it misses lines, a serverless function asks an AI model.

## Base app: how it fits together
```
src/
  types.ts               the CallSheet shape everything uses
  App.tsx                decides what to show: shared link (#s=...) or my saved sheet; autosave; share
  components/
    Editor.tsx           Day / Scenes / Cast panes, add/edit/delete rows, paste box
    SheetView.tsx        read-only sheet, sorted lists, print and share buttons
    SwipePanes.tsx       tabs + CSS scroll-snap panes (no gesture library)
  lib/
    sheet.ts             sort by time, sanitize untrusted data, localStorage, share-link encode/decode
    parseScenes.ts       rule-based parser for pasted scene lists
    fillFromText.ts      parser first, AI fallback, keeps parser result if AI fails
api/
  parse.ts               POST /api/parse, Vercel serverless function
  _llm.ts                provider config, tool schema, output validation (pure, unit tested)
tests/                   Vitest: parser, sorting, share link, AI fallback
```

Data flow in one line: **input -> state in App -> saved to localStorage -> rendered sorted in SheetView -> packed into the URL on Share.**

## AI helper and self-hosted models
`/api/parse` talks to any OpenAI-compatible chat API using tool calling. The model is given one tool, `fill_scenes`, with a fixed schema, so it returns structured scenes instead of free text. The server validates every scene before returning it.

Set these in Vercel (Project settings, Environment Variables):

| Variable | Example |
| --- | --- |
| `LLM_BASE_URL` | `https://api.openai.com/v1`, or a self-hosted Ollama / vLLM server like `https://my-box.example.com/v1` |
| `LLM_API_KEY` | your key (leave empty for a self-hosted server without auth) |
| `LLM_MODEL` | `gpt-4o-mini`, `llama3.1` |

Without these, the app still works: the parser handles the paste and the endpoint answers 501.

## Deploy and live sync

Steps for GitHub, Vercel and the optional Supabase confirmations POC are in [DEPLOY.md](./DEPLOY.md).

## Run locally
```bash
npm install
npm run dev      # base app at http://localhost:5173, Clapboard at http://localhost:5173/clapboard/
                 # (the /api route needs `npx vercel dev`)
npm test         # 19 tests
npm run build
```

## How I used AI tools
[TODO: fill in honestly before submitting]
- Claude: planned the flow with me, wrote the requirement doc, scaffolded the React app, parser, serverless function and tests, and took the screenshots.
- One thing fixed by hand: [TODO]

## What I cut
Multiple shoot days, crew departments, weather and nearest hospital, night shoots past midnight, real-time collaboration, sign-in.

## What I'd do next
- Personal view: open the link with `?me=Anya` to highlight one actor's call time at the top.
- Reorder and duplicate rows; a "now / next" marker on the shoot day itself.
- Short links stored in a small KV store, so a sheet can be edited after it is shared.
- Parse cast lists from text too, not only scenes.
