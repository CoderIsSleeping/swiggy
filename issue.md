# Issue Log

> Every problem we got stuck on during development, what caused it, and how we fixed it. Newest at the top. Keep entries short and honest; this is for the demo story and for anyone reading the repo later.

## How to add an entry

Copy this block to the top of the log:

```md
### ISSUE-000: short title
- **Date:** YYYY-MM-DD
- **Area:** fest-desk | treat-planner | scene-to-plate | ui | build | deploy | other
- **Status:** open | fixed | worked around | won't fix
- **Symptom:** what we saw
- **Cause:** what was actually wrong
- **Fix:** what we changed (link the commit if possible)
- **Lesson:** what to do differently next time
```

---

## Log

### ISSUE-007: "URL data outside of Suspense" warning on restaurant pages
- **Date:** 2026-12-18
- **Area:** build
- **Status:** fixed
- **Symptom:** the browser console showed `Route "/restaurant/[slug]": Next.js encountered URL data during prerendering or a navigation`.
- **Cause:** Next.js 16.3+ shares one prefetched page shell across all links to a route, so navigation feels instant. Our page read `params` (the slug) at the top level, which ties the shell to one restaurant.
- **Fix:** the page now renders the back link instantly and reads the slug inside a `<Suspense>` boundary (`RestaurantDetails`), with a skeleton as the fallback. See `app/restaurant/[slug]/page.tsx`.
- **Lesson:** in this Next.js version, never `await params` at the top of a page; pass the promise to a child inside `<Suspense>`. Docs: `node_modules/next/dist/docs/messages/instant-shell-url-data.md`.

### ISSUE-006: Tests caught a pure-veg restaurant selling chicken
- **Date:** 2026-12-18
- **Area:** other (data)
- **Status:** fixed
- **Symptom:** the new test "keeps pure-veg restaurants free of non-veg dishes" failed for Green Bowl.
- **Cause:** Green Bowl was flagged `pureVeg: true` but its menu has a Grilled Chicken Salad.
- **Fix:** set Green Bowl to `pureVeg: false` (a healthy-food place can serve chicken).
- **Lesson:** hand-written mock data drifts; data tests are cheap and catch exactly this kind of mistake before a judge sees a chicken salad under a "Pure veg" filter.

### ISSUE-005: Vitest would not install
- **Date:** 2026-12-18
- **Area:** build
- **Status:** fixed
- **Symptom:** `npm install -D vitest` failed with `ERESOLVE could not resolve`.
- **Cause:** Vitest 5 wants `@types/node` 22 or newer; the Next.js starter had installed `@types/node` 20.
- **Fix:** installed `@types/node@^22` together with Vitest (we run Node 22 anyway). Also renamed the config to `vitest.config.mts` to silence a Vite ESM warning.
- **Lesson:** read the `peerOptional` line in an ERESOLVE error; it names the exact version needed.

### ISSUE-004: Category row snapped past the left edge
- **Date:** 2026-12-18
- **Area:** ui
- **Status:** fixed
- **Symptom:** on the home page, the first food category sat a few pixels left of the section title instead of lining up with it.
- **Cause:** the row uses scroll snapping with side padding. Without matching scroll padding, the browser snaps the first item to the very edge of the scroll area, ignoring the padding.
- **Fix:** added `scroll-px-4 sm:scroll-px-6` to `components/ui/scroll-row.tsx`, the same values as the padding.
- **Lesson:** whenever a snap-scroll row has padding, give it the same scroll padding.

### ISSUE-003: Cart drawer looked stuck open while testing
- **Date:** 2026-12-18
- **Area:** ui
- **Status:** worked around (not a bug in the app)
- **Symptom:** during automated testing, pressing Escape did not seem to close the cart drawer, and the Campus switch did not swap the page content.
- **Cause:** the test browser pane was hidden, so the browser ran zero animation frames. The drawer's state had already changed to "closed"; it was waiting for its closing animation to run.
- **Fix:** no code change needed for that. We confirmed it by checking the drawer's `data-state` and by taking screenshots, which make the pane render. Also added `MotionProvider` so JavaScript animations follow the "reduce motion" setting.
- **Lesson:** if an animated element seems stuck during automated tests, check whether animation frames are running before debugging the component.

### ISSUE-002: Prettier sorted our custom Tailwind classes wrongly
- **Date:** 2026-12-18
- **Area:** build
- **Status:** fixed
- **Symptom:** after `prettier --write`, custom token classes like `border-line` and `text-ink-muted` were moved to the front of every class list, as if Tailwind did not know them.
- **Cause:** Tailwind v4 has no `tailwind.config.js`. The Prettier plugin could not find our tokens, so it treated them as unknown classes.
- **Fix:** added `"tailwindStylesheet": "./app/globals.css"` to `.prettierrc`.
- **Lesson:** with Tailwind v4, always point tooling at the CSS file that holds `@theme`.

### ISSUE-001: The Next.js we got is newer than the plan assumed
- **Date:** 2026-12-18
- **Area:** build
- **Status:** fixed
- **Symptom:** `create-next-app` installed Next.js 16.5 with Cache Components, the React Compiler and Tailwind through a Turbopack loader. The plan said Next.js 15.
- **Cause:** the plan was written from memory, not from the current release.
- **Fix:** kept the new defaults, read the docs bundled in `node_modules/next/dist/docs` before writing code, and updated PLAN.md.
- **Lesson:** check the docs that ship with the installed version, not memory. With Cache Components on, pages that were navigated away from stay mounted (hidden), so state survives Back navigation.
