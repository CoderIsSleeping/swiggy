# Milestone 5: Treat Planner

- **Date:** 2026-12-19
- **Status:** Done
- **Branch:** `feat/m5-treat-planner`, merged into `main`

## Goal

A student throwing a birthday or placement treat sets a budget per head and finds a Dineout place that fits, can seat everyone and is free at that time. Friends vote with a link or QR code, the host books in one tap and the bill is split. No bill shock, no "where do we go" group chat.

## The flow

```
/treat (set up the treat, live preview)  →  /treat/[id] (ranked places, vote, heatmap)
     →  friends vote at /treat/[id]/vote (QR / link)  →  Book  →  ticket + bill split tracker
```

Two demo treats are preloaded:
- **Kabir's Placement Treat:** 18 people, ₹400 a head, next Friday at 4 pm (off-peak), 7 votes in.
- **Ananya's Birthday Dinner:** already booked, split equally, 8 friends paid.

**Reset demo** restores both.

## What we built

### 1. Logic (`lib/treat/`, all tested)

| File | What it does |
|---|---|
| `planner.ts` | **Off-peak rule:** weekdays 3 to 6 pm. **`quoteFor`:** picks the richest set menu that fits the budget after the off-peak discount, or the cheapest if none fit. **`freeSeats`:** mock table availability, deterministic per restaurant, weekday and slot; weekend evenings are busy, weekday afternoons are empty. **`rankRestaurants`:** hides places that cannot seat the group, then scores 0 to 100 (budget use 45%, rating 25%, table free 20%, off-peak 10%) with plain reasons. **`weekHeatmap`:** a 7-day × 8-slot grid of price per head and free seats |
| `split.ts` | **`splitBill`:** host pays, or everyone pays an equal whole-rupee share and the host covers the leftover rupees, so the shares always add up exactly. **`guestNamesFor`:** uses voters' names first, then "Friend 3"... |
| `votes.ts` | Live tally for the shortlist, most votes first |
| `types.ts`, `demo.ts` | `Treat`, `Vote`, `Booking`, `Payment`, occasions; the demo treat id |

### 2. State (`lib/store/treat.ts`)

A Zustand store saved to `localStorage` (`swiggy-campus-treat`). Actions:

- `createTreat`: auto-shortlists the top 3 places that fit and have a table.
- `updatePlan`: budget, people, veg, date, slot.
- `toggleShortlist`: up to 3 places.
- `castVote`: one vote per guest; voting again changes it.
- `book`: freezes the quote and builds the payments.
- `markPaid`, `cancelBooking`, `resetDemo`.

### 3. Screens

| Route | What is on it |
|---|---|
| `/treat` | Purple hero, then the setup form: occasion chips, host name, people slider, budget per head (presets plus slider, with the total), next 7 days, time slots tagged **DEAL** when off-peak, pure veg switch. A dark **live preview** card counts the places that fit as you drag and shows the top 3. Your treats are listed below with vote counts or the booked place |
| `/treat/[id]` | **Budget slider and people stepper re-rank the list live** (cards animate to new positions). Each card has a match-% ring, price per head with the original struck through when discounted, total, and reason chips (green for deals, red for over budget or busy). **Group vote** panel: QR code, copy link, guest view, progress bar, racing vote bars with a crown for the leader, and **Simulate friends voting** for the demo. **Book a table:** choose from the shortlist, with the leader preselected. **"When is it cheapest?"** heatmap for the focused place: tap a cell to move the treat and watch the list re-rank |
| Booking sheet | Set menu × people, off-peak saving, total, and **Split equally** or **Host pays** |
| Booked view | A ticket card: booking reference, QR to show at the table, set menu, total, money saved. **Split tracker:** collected so far (animated), each friend's share with Requested or Paid status, **Remind all**, and **Simulate payments** |
| `/treat/[id]/vote` | Phone-first guest page: "Kabir invited you", name, 3 places with price per head, **Cast my vote**, then the live result. Vote again to change it |

### 4. Components (`components/treat/`)

`treat-home`, `treat-workspace`, `match-card`, `score-ring`, `vote-panel`, `vote-bars`, `offpeak-heatmap`, `booking-sheet`, `booking-confirmation`, `vote-screen`.

Shared additions:
- `formatTime12h` and `formatDay` moved into `lib/format.ts`.
- `lib/use-origin.ts` builds share links on the client.
- New dependency: `qrcode.react`.

## How we checked it

- `npm run check`: lint, types and **42 tests** pass (17 new for Treat Planner: off-peak rule, set menu choice with and without discount, fallback, seat mock, ranking filters and order, budget-use rule, over-budget rule, heatmap shape, split maths, guest names, tally).
- `npm run build`: 43 pages, including the prerendered demo treat and vote pages.
- Full flow in the browser:
  - Setup blocked an empty name. Created "Sneha's Birthday Treat" (12 people, ₹350).
  - Got 12 ranked places with 3 auto-shortlisted.
  - Simulated voting reached 11 of 11 friends: Andhra Spice House 5, Biryani Bros 3, Cafe Canvas 3.
  - Tapped a Sunday 7:30 pm heatmap cell: the treat moved and the list re-ranked. Moved it back to Monday 4 pm.
  - Booked the winner: ₹399 set menu − 20% = ₹319 × 12 = ₹3,828. Confetti, ticket and QR showed.
  - Simulated payments: 11 of 11 paid, and the shares summed to exactly ₹3,828.
  - On a phone-sized guest page, voted as "Rhea"; Andhra went from 1 to 2 votes.
- Fresh tab: no console errors.
- Mobile: every main page across the app measures exactly 375 px wide (see ISSUE-014).

## Problems hit

- [ISSUE-011](../issue.md): ranking put the cheapest place, then an over-budget place, first.
- [ISSUE-012](../issue.md): page stuck on its skeleton after hot reload.
- [ISSUE-013](../issue.md): a sticky sidebar hid the Book button.
- [ISSUE-014](../issue.md): pages wider than a phone, including Fest Desk from Milestone 4, which the old check missed.

## Not done (on purpose)

- Treats live in this browser, so the vote link works on the same device. A real version needs a backend so friends can vote from their phones.
- Table availability and payments are simulated. No money moves, and UPI requests are not sent.
- The heatmap is a plain HTML table rather than Recharts (planned in PLAN.md). It is lighter, accessible and needs no chart library.
