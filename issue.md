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

### ISSUE-036: Taps sometimes hung for 20 seconds (the service worker held them)
- **Date:** 2026-12-20
- **Area:** ui
- **Status:** fixed
- **Symptom:** Now and then, opening a restaurant took about 20 s even though Vercel answered every request from its cache in about 0.3 s. In traces, several page-data requests (`?_rsc=`) stayed open for about 20 s and then all finished at the same moment. It only happened from the second visit on, which is why fresh test browsers were usually fast.
- **Cause:** Our offline service worker (`public/sw.js`) answered every request, including the router's page-data and prefetch requests, network-first with no time limit. When the Wi-Fi stalled for a moment, each request waited for the browser's own network timeout before the worker gave up. It also copied every prefetch into Cache Storage.
- **Fix:** The worker no longer touches router data requests (`?_rsc` or the `RSC` header); those go straight to the network, as the Next.js router expects. Full page loads are still network-first, but if there is no answer within 3 s and a saved copy exists, it shows the saved copy and refreshes it in the background. The cache was renamed to `swiggy-campus-v2`, so old entries are deleted on update. Checked: 0 of 30 data requests pass through the worker, and offline page loads still open.
- **Lesson:** A service worker sits in front of every request. Give network-first a timeout, and keep it away from framework data requests unless you fully understand them.

### ISSUE-035: Proceed to pay did nothing
- **Date:** 2026-12-20
- **Area:** ui
- **Status:** fixed
- **Symptom:** Adding a burger (or a Scene-to-Plate kit) and tapping Proceed to pay in the cart did nothing, so the demo dead-ended at the most important moment.
- **Cause:** The button had no handler; checkout was never built.
- **Fix:** A simulated checkout. Tapping pay shows "Paying…" for about a second (UPI, clearly marked simulated), then the cart becomes a placed order with a number and a live tracker: confirmed → being prepared → out for delivery → delivered, at demo speed (about 18 s in all). The order is kept in the cart store, so closing and reopening the cart shows where it has got to. Done clears it. No money moves anywhere.
- **Lesson:** In a demo every primary button must lead somewhere, even if what happens behind it is pretend.

### ISSUE-034: Pages felt slow to open, and people tapped twice
- **Date:** 2026-12-20
- **Area:** ui
- **Status:** fixed
- **Symptom:** Opening a restaurant, Plan a fest order or View GST invoice sometimes took 3 to 5 s with nothing on screen, so the user tapped again.
- **Cause:** Not the server: every page and page-data request is served from Vercel's cache in about 0.3 s (checked with curl and in a real browser; a click took 0.2 to 0.5 s on a normal CPU). The waits come from the device or the local dev server, which compiles each page on its first visit. With 6× CPU throttling a restaurant took about 2 s, all of it on the phone's main thread. During that time the app showed no sign that the tap had worked.
- **Fix:** Instant feedback everywhere. A brand-coloured progress bar starts the moment any link is tapped. Every route now has a `loading.tsx` skeleton, so the new page's outline appears at once. The invoice button prefetches the whole invoice page as soon as the order is placed, and shows "Opening invoice…" with a spinner while it opens.
- **Lesson:** Measure before blaming the server. And the user cannot see your fast backend: they see whether the screen reacted to their tap.

### ISSUE-033: Fit my budget doubled a student's budget instead of staying inside it
- **Date:** 2026-12-20
- **Area:** fest-desk
- **Status:** fixed
- **Symptom:** 160 guests on ₹10,000. The review step showed a ₹20,415 menu, "Over budget by ₹10,415. Go back and raise the budget", and Create was disabled. Moving the guest slider also quietly rescaled the budget the user had typed.
- **Cause:** The optimizer only knew one goal, a full meal for every guest. When even the cheapest full meal did not fit, it returned that over-budget menu and told the user to find more money, which a student club usually can't.
- **Fix:** `budgetChoices` now lists what the budget *can* do: snacks and chai for everyone, full meals for some plus snacks for the rest, or a full meal for as many guests as it allows. All of these stay within budget. The full meal for everyone is still shown, marked over budget, with an explicit "Raise budget to ₹X" button. The wizard picks a within-budget plan by default. In the order builder, an over-budget menu shows `suggestCuts`: which dish to reduce or remove, the exact saving and how many fewer guests it feeds. The budget step says up front what a full meal costs, and the guest slider no longer touches the budget.
- **Lesson:** A budget is a limit, not a starting bid. When the ideal plan does not fit, offer choices within the limit instead of asking for more money.

### ISSUE-032: Demo sometimes stayed on the old page for 10 seconds
- **Date:** 2026-12-20
- **Area:** ui
- **Status:** fixed
- **Symptom:** On the deployed site, about one run in three, steps 3 and 4 of the auto demo took 10 s each and showed the home page instead of the fest order.
- **Cause:** Traced with Playwright every 250 ms: the step number changed but `location.pathname` stayed `/` and no request was sent. The App Router silently dropped the `router.push`, so the demo waited the full 7 s for a card that was never going to appear. Never seen locally, where navigations are instant.
- **Fix:** While a step's page has not opened, the demo pushes again every 1.2 s and after 3 s loads the page normally (the demo's place is in sessionStorage, so it carries on). Steps without a spotlight now also wait for their page before the 3 s count starts.
- **Lesson:** Never assume a client-side navigation happened; check the URL and have a fallback.

### ISSUE-031: "Auto demo doesn't work": it started paused and was slow
- **Date:** 2026-12-19
- **Area:** ui
- **Status:** fixed
- **Symptom:** On the deployed site the guided demo sat on step 1 until someone pressed the small ▶ button, which the minimised pill did not even have. Once playing, each step took 9 s (15 s on Scene-to-Plate). The full-width bottom bar still sat over the page.
- **Cause:** `start()` set `isAutoPlay: false`, so "auto" needed an extra click nobody saw. The 9 s pace was chosen for reading captions aloud, not for a self-running demo.
- **Fix:** The demo plays on its own from the first step, 3 s per step counted from when the step's element is on screen (Scene waits up to 7 s for the AI answer), and stops on the last step. The explainer is now a card in the bottom-right corner (full width on phones) with a countdown in the current progress segment; play/pause is in the minimised pill too. Targets only make room for the card when it actually sits beside them. Whole demo ≈ 37 s, checked at 1536×650, 1920×900 and 390×844.
- **Lesson:** A feature called "auto" must work with zero clicks.

### ISSUE-030: Treat Planner banner hid the top of the setup form
- **Date:** 2026-12-19
- **Area:** treat-planner
- **Status:** fixed
- **Symptom:** On the deployed site the white setup card under "Throw the treat." had no visible top edge; the purple banner seemed to cut into it.
- **Cause:** The card is pulled up over the banner with `-mt-8`, but the banner is `position: relative` and the card's wrapper was not. Positioned elements paint above non-positioned ones, so the banner covered the card. The dark "Live preview" card is sticky (positioned), which is why it looked fine.
- **Fix:** Added `relative` to the form wrapper, and to the same overlap on the Fest Desk landing so it doesn't depend on its entrance animation.
- **Lesson:** Anything that overlaps a positioned neighbour with a negative margin needs `relative` (or a z-index) itself.

### ISSUE-029: The demo caption bar covered what each step was pointing at
- **Date:** 2026-12-19
- **Area:** ui
- **Status:** fixed
- **Symptom:** On a laptop screen (about 650 px of page height) the caption bar took a third of the screen and sat on top of the spotlighted card (approval checks, budget meter, vote panel). On auto-play the Scene-to-Plate step could move on before Gemini answered, so it showed only the search box.
- **Cause:** The bar stacked label, title, caption and a row of buttons (about 210 px). The spotlight scrolled targets to just under the header, ignoring the bar. Auto-play counted 9 s from the moment the step opened.
- **Fix:** A compact bar (about 110 px): title and caption beside icon buttons, caption capped at two lines, plus a minimise button that shrinks it to a small "4 / 12 · Next" pill. Targets are scrolled into the gap between header and bar, centred when they fit. Auto-play counts from when the step's element appears (waits up to 15 s). Checked at 1536×650 and 390×844; with the AI answer delayed 7 s, step 11 waited for it and then stayed 9 s.
- **Lesson:** Test the presenting view at the real screen size of the laptop that will present, not a tall monitor.

### ISSUE-028: Dish names in the fest order were cut to one letter on phones
- **Date:** 2026-12-19
- **Area:** fest-desk
- **Status:** fixed
- **Symptom:** On a 390 px phone the fest menu read "M… / Mom…", "S… / Udup…". Found while reviewing the deck screenshots.
- **Cause:** Each order line put the emoji, name, quantity stepper, price and delete button on one row; the stepper and price took all the space, so the name truncated to nothing.
- **Fix:** On small screens the stepper and price drop to a second line under the name (`flex-wrap`, `sm:flex-nowrap`). Desktop is unchanged.
- **Lesson:** Look at real phone screenshots of every list, not just a quick check that the page doesn't overflow.

### ISSUE-027: Playwright video recording wanted its own ffmpeg download
- **Date:** 2026-12-19
- **Area:** build
- **Status:** worked around
- **Symptom:** `npm run deck` captured the screenshots, then stopped: "Executable doesn't exist at …\ms-playwright\ffmpeg-1013\ffmpeg-win64.exe. Please run npx playwright install ffmpeg."
- **Cause:** `recordVideo` needs a Playwright-specific ffmpeg build that `playwright-core` does not include.
- **Fix:** The script records with Chrome's own screencast (`Page.startScreencast` over CDP) and pipes the JPEG frames into the ffmpeg from `ffmpeg-static`, repeating the last frame on a 25 fps clock so the video runs in real time. One less thing for teammates to install, and the output is MP4 straight away.
- **Lesson:** Check what a tool downloads on first use before relying on it in a script other people will run.

### ISSUE-026: The demo fest event showed a skeleton first, so it was slow to paint
- **Date:** 2026-12-19
- **Area:** fest-desk
- **Status:** fixed
- **Symptom:** Mobile Lighthouse LCP 4.1 s on `/fest/technofest-day-1`. The page HTML held only a grey skeleton.
- **Cause:** The workspace waited for the saved data in localStorage before rendering anything, even for the demo events that already exist in the store's starting data.
- **Fix:** If the event is in the starting data it renders straight away (and is prerendered); saved edits replace it a moment later. Events created in this browser still wait behind the skeleton. Dates are now formatted in `Asia/Kolkata`, so server and browser print the same text in any timezone. LCP 4.1 s → 0.8 s. Checked that a saved "Approved, 300 guests" version still replaces the demo copy after load.
- **Lesson:** A loading skeleton is only needed for data that truly is not known at build time.

### ISSUE-025: Orange, grey and green text failed colour contrast
- **Date:** 2026-12-19
- **Area:** ui
- **Status:** fixed
- **Symptom:** Lighthouse accessibility 86 to 90. Swiggy orange `#ff5200` text on white is 3.25:1, white on orange buttons 3.25:1, our faint grey 3.24:1, veg green 3.11:1, red chips 3.62:1. The minimum for normal text is 4.5:1.
- **Cause:** Brand colours are made for fills and big headlines, not for 12 to 14 px text.
- **Fix:** Kept `#ff5200` for fills, the hero and charts. Added `--brand-ink` `#c93f00` for orange text and darkened `--brand-strong` to `#d24400` for white-on-orange buttons. Darkened `--ink-faint` (45% → 58% ink), `--success`/`--veg` to `#0d7350`, `--danger` to `#b8293b`. Campus pulse lines no longer fade their text. Computed each pair before choosing it.
- **Lesson:** Decide a text colour and a fill colour for every brand hue on day one.

### ISSUE-024: Fading in a card sideways inside a horizontal scroller wiped the LCP
- **Date:** 2026-12-19
- **Area:** ui
- **Status:** fixed
- **Symptom:** The home page reported no Largest Contentful Paint at all in Chrome (Lighthouse traces showed only `Invalidate` events), so Lighthouse simulated a 4.3 s LCP and scored performance 70.
- **Cause:** Found by removing sections one by one on the dev server and reading LCP entries with a `PerformanceObserver`. The "Campus deals" cards slid in from `x: 24` inside the horizontally scrolling row. Removing the sideways slide brought the LCP back; a vertical slide in the same row is fine. Our best guess is that moving cards sideways changes the row's scrollable width while the page loads, which makes Chrome throw away its LCP candidates.
- **Fix:** The offer cards now rise in (`y: 12`) like the category row.
- **Lesson:** Inside a horizontal scroller, animate on the vertical axis. When Lighthouse LCP looks odd, check the trace for `largestContentfulPaint::Candidate` events.

### ISSUE-023: Scene-to-Plate hero was not in the prerendered HTML
- **Date:** 2026-12-19
- **Area:** scene-to-plate
- **Status:** fixed
- **Symptom:** Mobile Lighthouse LCP 4.1 s on `/scene` although the page is static.
- **Cause:** The whole search component called `useSearchParams()`. With Cache Components that makes it request-time, so the static shell only held the empty `<Suspense>` fallback and the hero appeared after JavaScript ran.
- **Fix:** A tiny `UrlQueryWatcher` child reads `?q=` inside its own `<Suspense>` and triggers the search; the hero and form now prerender. LCP 4.1 s → 0.8 s.
- **Lesson:** Keep `useSearchParams` in the smallest possible component.

### ISSUE-022: The rotating hero word kept moving the LCP later
- **Date:** 2026-12-19
- **Area:** ui
- **Status:** fixed
- **Symptom:** After the other fixes, each word of "Order for the whole fest / a birthday treat / …" became a new, larger LCP entry when it rotated in (2.7 s, 4.9 s…).
- **Cause:** Chrome ignores text at `opacity: 0` when choosing the LCP. Each hidden word was therefore "first painted" when it faded in, and the words are bigger than the paragraph.
- **Fix:** All words stay mounted in one grid cell; hidden ones sit at `opacity: 0.001`, so they are painted (and counted) on the first frame while staying invisible. LCP is now recorded at first paint.
- **Lesson:** Anything that animates in from fully transparent above the fold can become the LCP.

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
