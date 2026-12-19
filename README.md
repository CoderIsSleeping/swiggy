# Swiggy Campus

A Swiggy Hackathon prototype: a student layer on Swiggy, Dineout and Instamart with three modules.

- **Fest Desk:** bulk orders for clubs and fests with budget, approval, delivery waves and one invoice
- **Treat Planner:** birthday and placement treats on Dineout with a fixed budget per head
- **Scene-to-Plate:** AI search that turns a show or vibe into local dishes and Instamart DIY kits

> Prototype only. All restaurant, menu, price and business data is mock data. Not affiliated with or endorsed by Swiggy beyond the hackathon.

## Docs

| File | What it holds |
|---|---|
| [project.md](project.md) | What we are building and why |
| [solution.md](solution.md) | The proposed solution and how it solves each problem |
| [PLAN.md](PLAN.md) | Architecture, tech stack, milestones |
| [issue.md](issue.md) | Problems we hit during development and how we fixed them |
| [milestones/](milestones/) | One file per milestone: what we built, how we checked it |

## Status

| Milestone | State |
|---|---|
| 1. Scaffold | Done ([notes](milestones/milestone1.md)) |
| 2. Design system + home | Done ([notes](milestones/milestone2.md)) |
| 3. Mock data + restaurant pages | Done ([notes](milestones/milestone3.md)) |
| 4. Fest Desk | Done ([notes](milestones/milestone4.md)) |
| 5. Treat Planner | Done ([notes](milestones/milestone5.md)) |
| 6. Scene-to-Plate | Done ([notes](milestones/milestone6.md)) |
| 7. Winning layer (guided demo, impact, pulse, PWA) | Done ([notes](milestones/milestone7.md)) |
| 8. Polish + QA (accessibility, speed, reduced motion, error pages) | Done ([notes](milestones/milestone8.md)) |
| 9. Deck support (screenshots, videos, demo script) | Done ([notes](milestones/milestone9.md), [assets](docs/README.md)) |

## Running locally

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

### Presenting

Click **Watch the guided demo** on the home page (or **Demo** in the header). Use → / ← or the buttons, Esc to exit. It resets the mock data first, so every run starts the same.

### Optional: live AI for Scene-to-Plate

Scene-to-Plate works without any key, using a built-in offline matcher. To let Google Gemini read any scene:

1. Get a free key at https://aistudio.google.com/apikey
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY=...`
3. Restart `npm run dev`. Results then say "Read by Gemini".

`.env.local` is git-ignored, and the key is only used on the server. On Vercel, add `GEMINI_API_KEY` under Project Settings → Environment Variables.

Other scripts:

| Script | What it does |
|---|---|
| `npm run build` | Production build |
| `npm test` | Data integrity tests (Vitest) |
| `npm run check` | ESLint + route types + TypeScript + tests |
| `npm run format` | Prettier (also sorts Tailwind classes) |

## Tech

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Motion, Zustand, Radix UI, Lucide icons, Vitest, Google Gemini API (optional).

## Project layout

```
app/            routes: / (home), /restaurant/[slug], /fest, /treat, /scene, /impact, /api/scene
components/     shared UI (header, home sections, placeholders)
lib/data/       mock dataset: campus, 24 restaurants, menus, Instamart items, DIY kits
lib/store/      cart and campus-mode state
lib/            helpers and module config
tests/          Vitest tests
app/globals.css design tokens (colors, radius, shadows)
```
