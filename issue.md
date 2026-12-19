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

### ISSUE-021: Service worker would not register in the Claude app's browser pane
- **Date:** 2026-12-19
- **Area:** build
- **Status:** worked around
- **Symptom:** In the browser pane built into the Claude desktop app, `navigator.serviceWorker.register('/sw.js')` failed with "An unknown error occurred when fetching the script", even though `/sw.js` loaded fine with a 200 and the right content type.
- **Cause:** That pane is a packaged Electron browser whose session does not support service workers. Nothing was wrong with our script.
- **Fix:** Verified in a standard Chromium through Playwright instead: the worker activated and pre-cached `/`, `/fest`, `/treat`, `/scene` and `/impact`. Registration failures only log a warning, so the app works the same without it.
- **Lesson:** Test PWA features in a real Chrome or on a phone, not inside an embedded browser.

### ISSUE-020: Demo spotlight hid behind the caption bar
- **Date:** 2026-12-19
- **Area:** ui
- **Status:** fixed
- **Symptom:** In the guided demo, the highlighted section on the home page was half covered by the caption bar at the bottom of the screen.
- **Cause:** `scrollIntoView({ block: "center" })` centres the element in the whole window and ignores both the sticky header and the fixed caption bar.
- **Fix:** Scroll so the element's top sits just below the header (112 px offset). The bar also adds a spacer at the end of the page so the last section can scroll above it.
- **Lesson:** With fixed overlays on screen, compute the scroll position yourself.

### ISSUE-019: Gemini free tier replied 503 on the first live search
- **Date:** 2026-12-19
- **Area:** scene-to-plate
- **Status:** fixed
- **Symptom:** With the key set, the first search fell back to the offline match. The server log said `Gemini replied 503`.
- **Cause:** Google's free tier for `gemini-2.5-flash` is sometimes overloaded and answers 503 (or 429 when rate limited).
- **Fix:** On 503 or 429 the route retries once on `gemini-2.5-flash-lite`, inside the same 6 s deadline. The offline fallback still covers anything else.
- **Lesson:** Free AI tiers are not reliable on stage. Always have a second model and an offline answer.

### ISSUE-018: Treat setup seemed stuck when the name was empty
- **Date:** 2026-12-19
- **Area:** treat-planner
- **Status:** fixed
- **Symptom:** A teammate filled the form, pressed "Find places" and nothing happened, so they could not move on to choosing a place.
- **Cause:** The only error message sat under the name box at the top of the form, off screen from the button at the bottom.
- **Fix:** On submit with no name, the page scrolls to the name box and focuses it, and "Add your name above to continue." appears next to the button. The field is marked `aria-invalid`.
- **Lesson:** Show a validation error where the user clicked, and move focus to the field that needs fixing.

### ISSUE-017: Issue entries 008 to 014 were never saved
- **Date:** 2026-12-19
- **Area:** other
- **Status:** fixed
- **Symptom:** The Milestone 4 and 5 notes link to ISSUE-008 to ISSUE-014, but `issue.md` stopped at ISSUE-007.
- **Cause:** The entries were drafted during those milestones but the edit to `issue.md` never landed before the commits.
- **Fix:** Rewrote ISSUE-008 to 014 below from the milestone notes during Milestone 6.
- **Lesson:** Before each milestone commit, check `git diff --stat` includes `issue.md` whenever the milestone notes mention a new issue.

### ISSUE-016: Flag emoji showed as letters on Windows
- **Date:** 2026-12-19
- **Area:** scene-to-plate
- **Status:** fixed
- **Symptom:** The "Seoul street-stall night" card showed the letters "KR" instead of a Korean flag.
- **Cause:** Windows has no flag emoji in its system font, so it draws the two regional-indicator letters instead. Most demo laptops run Windows.
- **Fix:** Used 🥢 instead, and the Gemini prompt now says never to answer with a flag emoji.
- **Lesson:** Check emoji on Windows, not only on a phone or a Mac.

### ISSUE-015: Ramen search ranked rice dishes above ramen
- **Date:** 2026-12-19
- **Area:** scene-to-plate
- **Status:** fixed
- **Symptom:** "naruto ramen but make it spicy" showed Bisi Bele Bath and Andhra Meals among the top results, above ramen.
- **Cause:** `scoreTags` counted every matching tag equally, so any spicy rice comfort dish tied with ramen. Also the typed word "spicy" was put first, pushing out the scene's main flavour.
- **Fix:** Tags are now ordered most important first and weighted by position (first tag counts most). The scene's main tag stays first; words the user typed come next. The top three are now all ramen. Test added.
- **Lesson:** Tag matching needs a notion of what matters most, not only how many tags match.

### ISSUE-014: Pages were wider than a phone screen
- **Date:** 2026-12-19
- **Area:** ui
- **Status:** fixed
- **Symptom:** On a 375 px phone, `/treat` measured 592 px wide and `/fest/technofest-day-1` 585 px, so the page scrolled sideways. `/fest` was 405 px.
- **Cause:** Grids written as `sm:grid-cols-2` with no base `grid-cols-1`. Below the breakpoint a CSS grid without columns sizes to its widest child. The Milestone 4 mobile check compared `scrollWidth` to the window's `innerWidth`, which grows with the overflow, so it passed.
- **Fix:** Added `grid-cols-1` to every responsive grid. The check now loads each page in a 375 px iframe and compares against 375.
- **Lesson:** Every grid with breakpoint columns gets a `grid-cols-1` base. Measure against a fixed width, never against the window.

### ISSUE-013: The Book button could not be reached
- **Date:** 2026-12-19
- **Area:** treat-planner
- **Status:** fixed
- **Symptom:** On a laptop screen the Book card in the treat sidebar was below the fold and scrolling never revealed it.
- **Cause:** The sidebar was `position: sticky` and taller than the viewport, so its bottom never scrolled into view.
- **Fix:** Removed sticky and reordered the sidebar: vote panel, then Book, then the heatmap.
- **Lesson:** Only make something sticky if it is guaranteed to be shorter than the screen.

### ISSUE-012: Treat page stuck on its skeleton after hot reload
- **Date:** 2026-12-19
- **Area:** treat-planner
- **Status:** fixed
- **Symptom:** After editing code in dev, the treat page showed its grey loading placeholder forever.
- **Cause:** Stores are rehydrated once by `StoreHydrator`. Hot reload re-created the store module, so the new store was never rehydrated and `useHydrated` waited forever.
- **Fix:** `useHydrated(store)` now calls `store.persist.rehydrate()` itself when the store is not hydrated yet.
- **Lesson:** A component waiting for a one-time global event should be able to trigger it itself.

### ISSUE-011: Treat ranking picked the cheapest place, then an over-budget one
- **Date:** 2026-12-19
- **Area:** treat-planner
- **Status:** fixed
- **Symptom:** At ₹400 a head, a ₹169 place ranked first. After a first fix, The Ramen Room ranked first while ₹9 over budget. Friday evenings showed every place full.
- **Cause:** The budget score rewarded cheapness, not fit; the over-budget penalty was too soft; the busy-level model was too pessimistic.
- **Fix:** Under budget the score is 0.7 + 0.3 × (price ÷ budget), so using the budget well wins. Over budget it drops steeply (0.5 − 3 × overshoot). Busy levels were relaxed. Tests cover all three.
- **Lesson:** Write the "obvious" ranking cases as tests before tuning weights.

### ISSUE-010: Delivery waves sent most food 50 minutes early
- **Date:** 2026-12-18
- **Area:** fest-desk
- **Status:** fixed
- **Symptom:** Wave 1 at 12:10 carried 366 servings while later waves were almost empty, so food sat cold.
- **Cause:** The planner assigned each restaurant whole to the first wave with room.
- **Fix:** Each restaurant is spread across waves with at least 20 servings per stop (`MIN_SERVINGS_PER_STOP`); small orders go in the last wave.
- **Lesson:** Look at the actual numbers per wave, not only that the plan was produced.

### ISSUE-009: Build crashed because `persist` did not exist on the server
- **Date:** 2026-12-18
- **Area:** build
- **Status:** fixed
- **Symptom:** `next build` failed while prerendering the fest pages: cannot read `hasHydrated` of undefined.
- **Cause:** With `skipHydration`, Zustand's `persist` API is not attached when the store is created on the server.
- **Fix:** `useHydrated` takes the store and reads `store.persist?` lazily with optional chaining.
- **Lesson:** Anything that touches browser storage must assume it may run on the server.

### ISSUE-008: "Fit my budget" spent only a quarter of the budget
- **Date:** 2026-12-18
- **Area:** fest-desk
- **Status:** fixed
- **Symptom:** For a ₹30,000 budget the optimizer picked about ₹7,500 of food.
- **Cause:** It only minimised cost per serving, so it always chose the cheapest dishes.
- **Fix:** Added a "Best food" strategy (default) that upgrades dishes while money is left, keeping "Best value" as an option.
- **Lesson:** "Fits the budget" also means "uses the budget"; say what the optimizer is optimising for.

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
