# Milestone 7: Winning layer

- **Date:** 2026-12-19
- **Status:** Done
- **Branch:** `feat/m7-winning-layer`, merged into `main`

## Goal

Turn three working modules into a pitch that cannot go wrong: a guided demo that walks the judges through the story, an impact dashboard that answers "what is this worth to Swiggy?", a live-feeling campus feed, and an app that installs on a phone and opens offline.

## What was built

### 1. Guided demo mode
- Start it from **Watch the guided demo** on the home page or **Demo** in the header.
- A dark caption bar at the bottom walks through **12 steps**: campus switch, campus pulse, Fest Desk (budget, approval, delivery waves, GST invoice), Treat Planner (ranking, group vote, off-peak heatmap, guest phone view), Scene-to-Plate and Impact.
- Each step opens its page, scrolls to one element and outlines it with a pulsing orange spotlight (`data-demo="..."` markers).
- Controls: Next / Back, click any progress segment to jump, **Auto-play** (9 s a step), keyboard ← → and Esc. Finish ends with confetti.
- **Starts from a clean slate:** fresh fest and treat mock data, empty cart, campus mode on.
- **Self-healing steps:** the approval step puts TechnoFest into "Awaiting approval" if it is not already, so skipping steps never breaks the story.
- Kept in `sessionStorage`, so a page reload mid-pitch keeps the place.

### 2. Impact dashboard (`/impact`)
- Sliders for campuses, students per campus and the share using it monthly.
- Monthly order value (GMV) with an animated counter, split by module, plus four tiles: orders, active students, off-peak Dineout seats filled, Instamart kits sold.
- **First-year ramp chart:** campuses join evenly through the year and take 6 months to reach full use. One series, one colour, hover or keyboard focus shows each month.
- **In this demo so far:** real counts from what was clicked in this browser (approved fest orders, booked treats, votes, cart).
- Every assumption is listed on the page and the numbers are labelled **illustrative, not Swiggy data**.
- Default case, worked by hand in the tests: 50 campuses × 8,000 students × 25% = 1 lakh active students → about **₹8.24 Cr a month**.

### 3. Campus pulse
- A dark "live" card under the module grid on the home page: a ticking order counter and a feed of mock events ("Robotics Club just ordered 180 meals for Main Auditorium", "Diya booked a birthday treat for 12 at Thali Tales").
- Events come from templates with a seeded random, so they are the same on server and client, and only name restaurants and kits that exist in the mock data. Pauses on hover; each line links to its module.

### 4. Installable app (PWA)
- `app/manifest.ts` with name, theme colour and shortcuts to the three modules.
- Icons generated at build time with `ImageResponse` (192, 512 and a maskable 512) plus an Apple touch icon: the white graduation cap on Swiggy orange.
- `public/sw.js`: build assets cache-first, pages network-first with the last copy as fallback, main pages pre-cached on install, `/api` never cached. Registered in production builds only, served with `no-cache`.
- **Install the app** button appears on the home hero when the browser offers installation.

### Also
- The dead **Search** and **Help** header buttons are now **Search** (→ Scene-to-Plate), **Impact** and **Demo**.

## Files

| File | What it is |
|---|---|
| `lib/demo/steps.ts` | The 12-step script: page, spotlight target, caption, optional `prepare` |
| `lib/demo/start.ts` | Resets mock data and starts the demo |
| `lib/store/demo.ts` | Demo state in `sessionStorage` |
| `components/demo/demo-bar.tsx` | Caption bar, navigation, spotlight, keyboard and auto-play |
| `components/demo/demo-button.tsx`, `install-button.tsx` | Start demo; install app |
| `lib/impact/model.ts` | Assumptions, GMV model, first-year ramp, lakh/crore formatting |
| `components/impact/*` | Dashboard, ramp chart, live demo tally |
| `lib/pulse.ts`, `components/home/campus-pulse.tsx` | Mock live feed |
| `app/manifest.ts`, `app/apple-icon.tsx`, `app/pwa-icons/[size]/route.tsx`, `lib/pwa/icon-art.tsx` | PWA manifest and icons |
| `public/sw.js`, `components/providers/service-worker.tsx` | Offline service worker |
| `tests/impact.test.ts` | 7 tests: model by hand, scaling, ramp, formats, pulse events |

## Checks

- `npm run check`: lint, types and **62 tests** pass (7 new).
- `npm run build`: 50 pages, including the manifest, Apple icon and three PWA icons.
- Guided demo: all 12 steps opened the right page and spotlighted the right element; Esc exits; a reload resumes.
- Production build in standard Chromium (Playwright): service worker active, main pages pre-cached; manifest icons return PNGs.
- Mobile: `/`, `/impact`, `/scene`, `/treat` and the fest workspace fit 375 px, header included.
- No console errors on a fresh load.

## Problems hit

- [ISSUE-020](../issue.md): the spotlight hid behind the caption bar.
- [ISSUE-021](../issue.md): service workers do not work in the Claude app's browser pane; verified in Chromium instead.

## Limits

- Impact numbers are our assumptions, clearly labelled. Campus pulse events are mock.
- Offline mode was checked by inspecting the cache, not by pulling the network cable. Try it once on the demo phone: open the installed app, turn on airplane mode, reopen.
- Install needs HTTPS (Vercel) or localhost; on iPhone use Share → Add to Home Screen.
