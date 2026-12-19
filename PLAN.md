# Build Plan

> How we build the Swiggy Campus prototype. Product reasoning lives in [project.md](project.md) and [solution.md](solution.md).

## 1. Guiding principles

1. **The demo cannot break.** Every external dependency (AI, maps, network) has an offline fallback. Mock data ships with the app.
2. **Looks like Swiggy, moves better than Swiggy.** Swiggy's orange, card layout, rounded corners and dense food grids, plus deliberate motion on every key moment.
3. **One story, three modules.** Shared cart, shared design system, one guided demo that walks all three.
4. **Mobile-first.** Designed at 390px, scales up to desktop. Judges may see it on a phone.
5. **Production habits on a hackathon clock.** Typed code, small components, linting, preview deploys on every push, decisions written down.

## 2. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16 (App Router, Cache Components) + TypeScript + React 19** | Routing, API routes for the AI call, one-click Vercel deploy |
| Styling | **Tailwind CSS v4** with design tokens in `app/globals.css` | Fast to match Swiggy's look; tokens keep colors consistent |
| Motion | **Motion (Framer Motion)** + a little **GSAP** for the hero and rider map | Layout animations, shared-element transitions, spring physics |
| State | **Zustand** (persisted to localStorage) | Cart, events, treats survive refresh during the demo |
| UI primitives | **Radix UI** (dialog, sheet, slider, tabs) | Accessible building blocks, we style them |
| Icons | **Lucide** | Clean, consistent |
| Charts | **Recharts** | Budget meter, heatmap, impact dashboard |
| AI | **Google Gemini API** (free tier) via a Next.js route handler | Scene-to-Plate mapping; key stays on the server. Changed from Claude in M6 because the team has a free Gemini key |
| AI fallback | Local keyword + curated mapping in JSON | Demo works with no key and no internet |
| PDF | **@react-pdf/renderer** | GST invoice download |
| QR | **qrcode.react** | Share links for fest choices and treat votes |
| Confetti | **canvas-confetti** | Approval and booking moments |
| Hosting | **Vercel** | Preview URL per push, production URL for judges |
| Quality | ESLint, Prettier, TypeScript strict | Clean codebase for anyone reviewing the repo |

## 3. Folder structure

```
swiggy/
├── app/
│   ├── layout.tsx              # header, campus toggle, cart drawer
│   ├── page.tsx                # Swiggy-style home with Campus hub
│   ├── fest/                   # Fest Desk
│   │   ├── page.tsx            # events list
│   │   ├── new/page.tsx        # create event wizard
│   │   └── [id]/
│   │       ├── page.tsx        # event dashboard (menu, budget, slots)
│   │       ├── approve/page.tsx# approver view
│   │       └── invoice/page.tsx
│   ├── treat/                  # Treat Planner
│   │   ├── page.tsx            # set up a treat
│   │   └── [id]/
│   │       ├── page.tsx        # matches + heatmap
│   │       └── vote/page.tsx   # guest vote view
│   ├── scene/                  # Scene-to-Plate
│   │   └── page.tsx
│   ├── impact/page.tsx         # business metrics dashboard
│   └── api/
│       └── scene-search/route.ts
├── components/
│   ├── ui/                     # buttons, cards, chips, sheets (design system)
│   ├── fest/  treat/  scene/   # module components
│   └── demo/                   # guided demo overlay
├── lib/
│   ├── data/                   # mock JSON: restaurants, menus, instamart, campuses
│   ├── budget-optimizer.ts     # fit-my-budget algorithm
│   ├── slot-planner.ts         # delivery wave planner
│   ├── scene-mapper.ts         # offline fallback for Scene-to-Plate
│   └── store/                  # Zustand stores
├── public/                     # food images, icons, PWA manifest
├── docs/                       # deck assets, screenshots, demo script
├── project.md  solution.md  PLAN.md  issue.md  README.md
```

## 4. Data model (mock)

```ts
Restaurant   { id, name, cuisine[], rating, etaMin, distanceKm, priceForTwo, veg, image, dineout?: { seats, offPeakDiscount, slots[] } }
MenuItem     { id, restaurantId, name, price, veg, tags[], image, servesPerUnit }
InstamartItem{ id, name, price, unit, tags[], image }
Kit          { id, name, items: InstamartItem[], tags[] }
FestEvent    { id, club, name, headcount, budget, venue, date, items: {menuItemId, qty}[], status: draft|pending|approved|rejected, approvals: Approval[], waves: Wave[] }
Approval     { by, role, action, note, at }
Wave         { time, meals, riders }
Treat        { id, occasion, host, guests, budgetPerHead, window, shortlist: restaurantId[], votes: Record<guest, restaurantId>, booking? }
SceneResult  { query, profile: { dish, flavours[], mood }, menuMatches: MenuItem[], kits: Kit[], explanation[] }
```

Data is themed around one fictional campus so the demo feels real: around 25 restaurants, 200 menu items, 60 Instamart items, 12 kits.

## 5. Key logic

- **Fit my budget (Fest Desk):** greedy plus small knapsack over menu items. Inputs: headcount, budget, veg ratio, dietary flags. Output: quantities per item, total, per-head cost, savings. Runs in the browser, instant.
- **Delivery waves:** split meals into waves capped by kitchen capacity and riders; each wave 20 to 30 minutes apart; animated on a map.
- **Treat ranking:** score = budget fit × seat availability × rating × off-peak bonus, re-ranked live as the slider moves.
- **Scene-to-Plate:** server route (`app/api/scene/route.ts`) sends the query to Gemini with a strict JSON schema whose tags are an enum of our food tags. The app then matches tags against local menu and kit data. With no key, a 6 s timeout or any error, `lib/scene/offline.ts` uses the curated offline mapping. Responses are cached per query and rate-limited per client.

## 6. Design and motion plan

- **Tokens:** Swiggy orange as primary, near-black text, warm grey surfaces, green for veg, red for non-veg, success green for approvals.
- **Signature moments** (each one is a demo beat):
  1. Campus toggle: header morphs, three module cards spring in
  2. Budget meter: liquid fill, color shifts near the limit
  3. Approval: timeline step lights up, confetti, status chip morphs
  4. Delivery waves: riders move along routes on a stylised campus map
  5. Treat vote: bars race as votes come in
  6. Scene-to-Plate: typing animation, results arrive as staggered poster cards, kit items fly into the cart
- **Rules:** animate transform and opacity only, 150 to 400 ms durations, respect `prefers-reduced-motion`, skeleton loaders for anything over 300 ms.

## 7. Extra features that make it a winning entry

| Feature | Effort | Impact on judges |
|---|---|---|
| Guided demo mode with captions and a progress bar | M | Very high: flawless pitch every time |
| Approver view side by side with coordinator view | S | High: shows a real workflow, not a form |
| Impact dashboard (illustrative numbers, clearly labelled) | S | High: answers "what is the business value?" |
| PWA install + demo on a real phone | S | Medium |
| GST invoice PDF download | S | Medium: feels finished |
| Voice search in Scene-to-Plate (Web Speech API) | S | Medium: memorable |
| Off-peak heatmap for Dineout | S | Medium: ties to restaurant economics |
| "Campus pulse" live ticker (mock): "Robotics Club just ordered 120 meals" | S | Medium: makes the app feel alive |
| Dark mode | S | Low |

Priority order if time runs short: demo mode → approver view → impact dashboard → invoice → the rest.

## 8. Milestones

| # | Milestone | Done when |
|---|---|---|
| 1 | **Scaffold** ✅ | Next.js + Tailwind + tokens + lint + Prettier; home page shell; module routes. Vercel hookup pending (needs repo owner) |
| 2 | **Design system + home** ✅ | Header, campus toggle, cards, chips, sheet, cart drawer; Swiggy-like home with Campus hub |
| 3 | **Mock data** ✅ | Restaurants, menus, Instamart, kits, one campus; typed loaders |
| 4 | **Fest Desk** ✅ | Wizard, fit-my-budget, budget meter, approval flow + approver view, waves map, invoice (print to PDF) |
| 5 | **Treat Planner** ✅ | Setup, ranked matches, slider, heatmap, vote page with QR, booking + split |
| 6 | **Scene-to-Plate** ✅ | Search UI, API route with Gemini, offline fallback, kits to cart, voice search |
| 7 | **Winning layer** ✅ | Guided demo mode, impact dashboard, campus pulse, PWA |
| 8 | **Polish + QA** ✅ | Mobile pass, reduced motion, Lighthouse > 90, no console errors, demo rehearsed 3× |
| 9 | **Deck support** ✅ | Screenshots and short screen recordings in `docs/` for the PPT |

## 9. Git workflow

- `main` is always demo-ready and auto-deploys to production.
- Work on short branches: `feat/fest-desk-budget`, `fix/cart-total`.
- Small commits with clear messages (`feat(fest): add fit-my-budget optimizer`).
- Every time we get stuck, add an entry to [issue.md](issue.md) in the same commit as the fix.

## 10. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Wi-Fi fails during the pitch | Offline fallback for AI; mock data bundled; recorded backup video in `docs/` |
| AI returns bad or slow output | Strict JSON schema, 2.5s timeout, curated fallback for demo queries |
| Too much scope for the time | Milestone order is also priority order; cut from the bottom of section 7 |
| Looks like a copy of Swiggy rather than a feature for it | Clear "Campus" branding inside the Swiggy look; mock data disclaimer |
| Show names and copyrighted imagery | Use show names only as search text; all images are generic food photos |

## 11. Open decisions

- ~~AI key for the live demo~~: answered, the team has a free Gemini key (set `GEMINI_API_KEY` in `.env.local`).
- Hackathon deadline and judging format (live demo, video, or both)
- Team name and member names for the README and deck
- Real campus name or fictional one
