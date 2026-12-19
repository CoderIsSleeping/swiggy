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
| 6. Scene-to-Plate | Next |
| 7 to 9 | See [PLAN.md](PLAN.md) |

## Running locally

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

| Script | What it does |
|---|---|
| `npm run build` | Production build |
| `npm test` | Data integrity tests (Vitest) |
| `npm run check` | ESLint + route types + TypeScript + tests |
| `npm run format` | Prettier (also sorts Tailwind classes) |

## Tech

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Motion, Zustand, Radix UI, Lucide icons, Vitest.

## Project layout

```
app/            routes: / (home), /restaurant/[slug], /fest, /treat, /scene
components/     shared UI (header, home sections, placeholders)
lib/data/       mock dataset: campus, 24 restaurants, menus, Instamart items, DIY kits
lib/store/      cart and campus-mode state
lib/            helpers and module config
tests/          Vitest tests
app/globals.css design tokens (colors, radius, shadows)
```
