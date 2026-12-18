# Milestone 4: Fest Desk

- **Date:** 2026-12-18
- **Status:** Done
- **Branch:** `feat/m4-fest-desk`, merged into `main`

## Goal

The first full module. A club coordinator can plan food for a whole fest, keep it inside a fixed budget, get it signed off by a faculty advisor, send it out in delivery waves and receive one GST invoice. This is the end-to-end story for the demo.

## The flow

```
/fest  →  /fest/new (3-step wizard)  →  /fest/[id] (draft: build the menu)
       →  Send to advisor  →  /fest/[id]/approve (advisor: approve / ask for changes / reject)
       →  Place order  →  delivery waves map  →  /fest/[id]/invoice (one GST invoice)
```

A demo event, **TechnoFest 2026 Day 1 Lunch** (240 guests, ₹60,000), is preloaded as a draft, so the pitch never starts from an empty screen. A finished event (Dance Society, already ordered) shows the end state. **Reset demo data** on `/fest` restores both.

## What we built

### 1. Logic (`lib/fest/`, all tested)

| File | What it does |
|---|---|
| `types.ts` | `FestEvent`, `OrderLine`, statuses (`draft → pending → changes / approved / rejected → ordered`) and the approval history entries |
| `billing.ts` | Turns order lines into a bill: bulk discount per restaurant, then 5% GST. Counts servings (main courses only) and veg servings |
| `budget-optimizer.ts` | **Fit my budget.** Builds a complete menu for a headcount, budget and veg share. Two strategies: **Best food** (highest-rated dish that fits ~75% of the per-head budget) and **Save the most** (cheapest per serving). Two restaurants for 40+ guests for variety, respects each restaurant's minimum order, adds a drink and a dessert only if money is left, falls back to "Save the most" if "Best food" goes over. Explains every choice in plain English |
| `wave-planner.ts` | Splits the order into delivery waves 20 minutes apart. The last wave lands 10 minutes before serving. Each restaurant is spread across waves (at least 20 servings a stop), and small orders go in the last wave so food arrives hot. Works out riders per wave (40 servings a rider) |
| `policy.ts` | Five automatic checks the advisor sees: within budget, under ₹300 a guest (the college rule), every guest fed, enough veg meals, venue big enough |
| `demo.ts` | The demo event id, kept separate so server pages can use it without loading the store |

### 2. State (`lib/store/fest.ts`)

A Zustand store saved to `localStorage` (`swiggy-campus-fest`). Actions: `createEvent` (runs Fit my budget automatically), `setLines`, `submitForApproval`, `approve`, `requestChanges`, `reject`, `reopen`, `placeOrder`, `resetDemo`. Every action writes to the event's history with who did it and when.

### 3. Screens

| Route | What is on it |
|---|---|
| `/fest` | Orange hero, 4-step "how it works", live stats (events, meals planned, money saved with bulk pricing), event cards with status and a mini budget bar |
| `/fest/new` | 3-step wizard with an animated progress bar and sliding steps. Step 1: club, name, date, serve time, venue. Step 2: guest slider, budget with ₹/guest presets, veg/non-veg slider with a split bar, warnings for venue capacity and the ₹300 cap. Step 3: review plus a live preview of the menu Fit my budget will build |
| `/fest/[id]` | The workspace. Changes with status: **draft** shows the editable menu, strategy toggle and Fit my budget; **pending** shows a "what the advisor sees" window right on the page, which is great for a live demo with one laptop; **approved** shows Place order; **ordered** shows the waves map and the invoice link. A sticky side column holds the budget meter, bill and approval trail |
| `/fest/[id]/approve` | The advisor's page, built for a phone. Summary, policy checks, line items, note box, Approve / Ask for changes / Reject. A note is required to reject or ask for changes |
| `/fest/[id]/invoice` | One consolidated GST invoice in the club's name: items, bulk discount, CGST + SGST, who approved it, "replaces N restaurant bills". **Download PDF** uses the browser's print dialog; the site header and footer are hidden in print |

### 4. Components (`components/fest/`)

| Component | Notes |
|---|---|
| `budget-meter.tsx` | Spring-animated bar with a shimmer. Green, then amber at 90%, then red and a shake when over. Per-head and left-over / over-by figures. `role="meter"` |
| `order-builder.tsx` | Menu lines with steppers (10 at a time for single servings), remove, strategy pill toggle (`layoutId` animation), Fit my budget, optimizer notes |
| `add-dishes-sheet.tsx` | Search across restaurants that accept this group size. Each tap adds about 10 servings |
| `approver-panel.tsx` | Policy checks animate in one by one; confetti on approve |
| `approval-timeline.tsx` | History with icons and notes, plus a dashed "next step" |
| `delivery-waves.tsx` | SVG campus map: restaurants on an arc around the venue, numbered riders travel in each wave on a loop, pulsing venue pin, wave cards with time, servings and riders |
| `event-workspace.tsx`, `fest-home.tsx`, `new-event-wizard.tsx`, `approver-screen.tsx`, `invoice.tsx` | The screens above |

Shared additions: `components/ui/quantity-stepper.tsx`, `components/ui/animated-number.tsx`, `lib/confetti.ts` (respects reduced motion), `lib/use-hydrated.ts`, and a `shimmer` keyframe in `globals.css`.

## How we checked it

- `npm run check`: lint, types and **25 tests** pass (16 for Fest Desk: billing maths, optimizer scenarios, variety, extras, shortfall, fallback, strategies, wave splitting and timing).
- `npm run build`: 39 pages, including the prerendered demo event, approve and invoice pages.
- Full flow by hand in the browser:
  - Created "Hackathon Night Dinner" (150 guests, ₹30,000). The wizard blocked an empty name.
  - Pushed the order to ₹44,595. The meter turned red and Send was disabled.
  - Ran "Save the most" with Fit my budget. The total dropped to ₹26,832 and four notes explained the choices.
  - Sent it to the advisor, and all 5 policy checks passed.
  - Tried "Ask for changes" without a note and was blocked. With a note, the status became "changes" and the coordinator saw the note.
  - Resubmitted, then approved on the advisor's phone-sized page. Confetti played and the history was complete.
  - Placed the order. It produced 3 waves (12:10, 12:30, 12:50) on the map.
  - Checked the invoice: ₹28,596 − ₹3,042 = ₹25,554, plus CGST ₹639 and SGST ₹639, total ₹26,832.
- A fresh tab on `/fest`, the demo event, `/fest/new` and an unknown event id showed **no console errors**. An unknown id shows a friendly "not found" screen.
- Mobile (375 px): no horizontal scroll. Map labels near the edges were clipped, so they now grow inwards.

## Problems hit

- [ISSUE-008](../issue.md): Fit my budget spent only a quarter of the budget. Added the "Best food" strategy.
- [ISSUE-009](../issue.md): the build crashed because Zustand's `persist` API does not exist on the server.
- [ISSUE-010](../issue.md): delivery waves sent most food 50 minutes early. Rewrote the spreading logic.

## Not done (on purpose)

- Events live in this browser only (no backend). The approval link works on the same device. That is enough for a one-laptop demo; a real version needs a server and auth.
- "Download PDF" is the browser's Save as PDF, not a PDF library. It looks the same and adds no weight.
- Rider dots loop on fixed routes. There is no real GPS.
- Delivery time is not checked against restaurant opening hours.
