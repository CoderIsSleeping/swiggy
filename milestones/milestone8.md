# Milestone 8: Polish + QA

- **Date:** 2026-12-19
- **Status:** Done
- **Branch:** `feat/m8-polish-qa`, merged into `main`

## Goal

Make the prototype safe to present: readable for everyone, fast on a phone, no console errors, and a guided demo that runs the same way every time.

## What changed

### 1. Accessibility (Lighthouse a11y 86–91 → 100 on every page)
- **Colour contrast.** Swiggy orange `#ff5200` stays for fills, the hero and charts. Orange *text* now uses `--brand-ink` `#c93f00`, and white-on-orange buttons use a darker `--brand-strong` `#d24400`. Faint grey, veg/success green and danger red were darkened until every pair passed 4.5:1 (computed, not eyeballed). See [ISSUE-025](../issue.md).
- The rotating hero word is white with a yellow underline instead of pale yellow on orange.
- Campus pulse: older lines get a dimmer background instead of faded text.
- Names for controls that had none: the campus-mode switch, the Scene-to-Plate submit button, and titles on both QR codes.
- The first-year ramp chart scrolls sideways on narrow phones instead of squashing its labels.

### 2. Speed
- **Home:** Chrome reported *no* Largest Contentful Paint at all, so Lighthouse assumed the worst. Two causes, found by removing sections one at a time: the rotating hero word ([ISSUE-022](../issue.md)) and offer cards sliding in sideways inside a horizontal scroller ([ISSUE-024](../issue.md)). Mobile perf 70 → 88–94.
- **Scene-to-Plate:** `useSearchParams` had made the whole hero request-time; it now lives in a tiny `UrlQueryWatcher`, so the hero prerenders. LCP 4.1 s → 0.8 s ([ISSUE-023](../issue.md)).
- **Fest workspace:** demo events render straight from the starting data instead of a skeleton, so the page HTML is real content ([ISSUE-026](../issue.md)). Dates are formatted in `Asia/Kolkata` so server and browser agree.

### 3. Reduced motion
- Motion already honours the OS setting (`MotionConfig reducedMotion="user"`, global CSS, confetti skipped).
- New: the hero's rotating word, the Scene-to-Plate placeholder and the campus pulse ticker stop auto-changing when reduced motion is on. The pulse also pauses on keyboard focus, not only hover.

### 4. Error pages
- `app/not-found.tsx`: a friendly 404 with links to the three modules (served with HTTP 404).
- `app/error.tsx`: "Something went wrong" with **Try again** and **Go home**.

## Checks

- `npm run check`: lint, types and **62 tests** pass. `npm run build`: 50 pages.
- **Lighthouse 13.9.1, production build** (`next start`):

  | Page | Mobile perf | Desktop perf | A11y | Best practices | SEO |
  |---|---|---|---|---|---|
  | Home | 88–94 | 100 | 100 | 100 | 100 |
  | Fest Desk | 91–94 | 100 | 100 | 100 | 100 |
  | Fest workspace | 79–87 | 100 | 100 | 100 | 100 |
  | Treat Planner | 90–96 | 100 | 100 | 100 | 100 |
  | Treat workspace | 69–76 | 96 | 100 | 100 | 100 |
  | Scene-to-Plate | 87–91 | 100 | 100 | 100 | 100 |
  | Impact | 90–100 | 100 | 100 | 100 | 100 |
  | Restaurant | 92–100 | 100 | 100 | 100 | 100 |

  Ranges are across runs on the same laptop. The two workspaces paint their largest element in **0.7–0.8 s** in the real trace; the mobile score shows a *simulated* 4 s LCP because Lighthouse's slow-phone model charges all the JavaScript to anything that paints after scripts run. The treat workspace still waits for saved data because its calendar depends on today's date (see Limits).
- **Console sweep** on the production build across all 16 routes, including `/scene?q=` deep links and the 404: no errors except the service worker refusing to register inside the Claude app's browser pane ([ISSUE-021](../issue.md), works in Chromium).
- **Saved data still wins:** an event saved as "Approved, 300 guests" replaced the prerendered demo copy after a cold reload, with no hydration warnings.
- **Guided demo rehearsed 3× (automated, production build):** all 12 steps opened the right page and spotlighted their element in all three runs. Step 10 (guest vote page) has no spotlight by design. On the very first run the Scene step waited for the live search before scrolling; runs 2 and 3 were instant.

## Problems hit

- [ISSUE-022](../issue.md): the rotating word kept moving the LCP later.
- [ISSUE-023](../issue.md): `useSearchParams` kept the Scene hero out of the static HTML.
- [ISSUE-024](../issue.md): sideways slide-ins inside a horizontal scroller wiped the LCP.
- [ISSUE-025](../issue.md): brand colours failed text contrast.
- [ISSUE-026](../issue.md): the demo fest event rendered a skeleton first.

## Limits

- Mobile Lighthouse is over 90 on most pages but not all: the treat workspace (69–76) and fest workspace (79–87) are held back by the simulated slow-phone model, not by what a user sees. Prerendering the treat workspace would need its "this week" calendar to be computed in the browser only.
- The demo rehearsal was automated. Do one live run on the projector laptop before the pitch, with the network on (for Gemini) and once with it off (offline fallback).
