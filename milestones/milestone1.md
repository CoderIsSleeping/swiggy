# Milestone 1: Scaffold

- **Date:** 2026-12-18
- **Status:** Done
- **Commit:** `ec87a2f` (feat: scaffold Next.js app with design tokens and home page shell)

## Goal

Get a clean, working foundation for the prototype: the app runs, looks like Swiggy from the first screen, and every later milestone has a place to plug into.

## What we built

### 1. The app itself
- Next.js 16 (App Router) with React 19 and TypeScript in strict mode.
- Tailwind CSS v4 for styling.
- Libraries installed for upcoming milestones: Motion (animation), Zustand (state), Lucide (icons), clsx + tailwind-merge (class helpers).

### 2. Design tokens (`app/globals.css`)
One place for the Swiggy look, so every screen stays consistent:

| Token | Used for |
|---|---|
| `brand` (#ff5200) | Swiggy orange: buttons, highlights |
| `ink`, `ink-muted`, `ink-faint` | Text, from strong to subtle |
| `surface`, `surface-muted`, `surface-warm` | Backgrounds |
| `line` | Borders |
| `veg`, `nonveg` | Veg / non-veg markers |
| `success`, `warning`, `danger` | Status colors (approvals, budget meter) |
| `rounded-card`, `rounded-pill` | Corner radius |
| `shadow-card`, `shadow-lift` | Card shadows, hover shadows |

Also: a global orange focus ring for keyboard users, and all animation is switched off for people who ask their OS for reduced motion.

### 3. Screens
- **Header:** sticky, "Swiggy Campus" wordmark, campus/hostel location picker, Search / Help / Cart (not wired yet).
- **Hero banner:** orange banner with a rotating headline ("Order for the whole fest / a birthday treat / that K-drama scene / placement night").
- **Module cards:** Fest Desk, Treat Planner and Scene-to-Plate. They slide in on scroll and lift on hover.
- **Placeholder pages:** `/fest`, `/treat`, `/scene`, each showing which milestone builds it.
- **Footer:** mock-data disclaimer.
- Works on mobile (375px) and desktop.

### 4. Developer tooling
- ESLint (Next.js rules) and Prettier with Tailwind class sorting.
- Scripts: `npm run dev`, `build`, `check` (lint + types), `format`.
- `.claude/launch.json` so the dev server can be started from the Claude app.

## Files added

```
app/layout.tsx, app/page.tsx, app/globals.css
app/fest/page.tsx, app/treat/page.tsx, app/scene/page.tsx
components/site-header.tsx
components/home/hero.tsx, components/home/module-grid.tsx
components/module-placeholder.tsx
lib/cn.ts, lib/modules.ts
.prettierrc, .prettierignore, package.json, tsconfig.json, next.config.ts, eslint.config.mjs
```

## How we checked it
- `npm run check` passes (no lint or type errors).
- `npm run build` passes, all 5 routes prerender.
- Opened in the browser at desktop and mobile sizes, no console errors.

## Problems we hit
See [issue.md](../issue.md): ISSUE-001 (newer Next.js than planned) and ISSUE-002 (Prettier not reading our Tailwind tokens).

## Not done / carried forward
- Vercel deploy: needs the repo owner to import the repo on vercel.com.
- Header buttons (Search, Help, Cart) are visual only. Cart gets wired in Milestone 2.
