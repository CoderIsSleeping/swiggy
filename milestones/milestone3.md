# Milestone 3: Mock data and restaurant pages

- **Date:** 2026-12-18
- **Status:** Done
- **Branch:** `feat/m3-mock-data`, merged into `main`

## Goal

Give all three modules one realistic, consistent dataset to work from, and make the restaurants on the home page real pages with real menus.

## What we built

### 1. The dataset (`lib/data/`)

| File | What is in it |
|---|---|
| `types.ts` | Shared types: `Restaurant`, `MenuItem`, `InstamartItem`, `Kit`, `Campus`, plus a closed list of 25 food tags (spicy, crispy, korean, late-night, party, ...) |
| `campus.ts` | **North Campus**, Bengaluru (fictional): 12,000 students, 8 venues (auditorium, open air theatre, hostels...), 10 clubs |
| `restaurants.ts` | **24 restaurants**: Korean, Japanese, Chinese, South and North Indian, street food, desserts, healthy. Each has rating, delivery time, distance, price for two, offer, late-night flag |
| `menus.ts` | **161 dishes** with price, veg/non-veg, category, tags, how many people one unit feeds, bestseller flag, description |
| `instamart.ts` | **60 grocery items** (generic names, no real brands) and **12 DIY kits** such as Fire Noodles + Cheese, Tteokbokki at Home, K-Drama Night Snack Box, Chilli Oil Dumplings, Hostel Birthday Kit |
| `index.ts` | The only import point for data: lookups, menu sections, bestsellers, kit prices, and tag matching |

**Built-in hooks for the next milestones:**
- 17 restaurants accept **bulk orders** (`bulk`: meals per 30-minute wave, minimum meals, bulk discount) for **Fest Desk**.
- 12 restaurants take **Dineout bookings** (`dineout`: largest group, cost per head, off-peak discount, set menus) for **Treat Planner**.
- Every dish and kit carries **food tags**. `findMenuItemsByTags` and `findKitsByTags` rank items by how many tags match, which is the offline engine for **Scene-to-Plate**.
- Each dish's `serves` count lets the Fest Desk budget optimizer work out portions.

### 2. Restaurant pages (`/restaurant/[slug]`)
- All 24 pages are pre-built at build time.
- Swiggy-style header card: rating and rating count, price for two, cuisines, outlet, delivery time and distance, delivery hours.
- Info tiles: the restaurant's offer, its **fest order** terms and its **Dineout** off-peak deal (links the restaurant to our modules).
- Menu with a sticky bar: **Veg only** and **Bestseller** filters, plus jump links to each menu section.
- Collapsible menu sections; every dish has the ADD / stepper button wired to the cart.
- A loading skeleton while the page streams in, and a friendly "not on campus" page for unknown links.

### 3. Home page upgrades
- Restaurant grid now shows all 24 restaurants, every card opens its page.
- New filters: Pure veg, Open late, Under ₹300 for two (7 filters in total), and a live "N match your filters" count.
- "Open late" badge on cards.
- "Quick bites" now shows the 6 cheapest bestsellers from the real menus.
- New **Instamart DIY kits** row: 12 kits with item count, serves, prep time, price and an ADD button.

### 4. Tests (new)
- Vitest with 9 data integrity tests (`npm test`): planned amounts, unique ids, every restaurant has 5+ dishes, menus link to real restaurants, pure-veg restaurants serve no non-veg dishes, kits use real items, enough bulk/Dineout restaurants, and the Korean-spicy match returns Korean dishes and the Fire Noodles kit.
- `npm run check` now runs lint, route type generation, TypeScript and tests.

## How we checked it
- `npm run check`: lint clean, types clean, 9/9 tests pass.
- `npm run build`: 32 pages, including all 24 restaurant pages.
- In the browser: opened Seoul Street from the home grid (client navigation), "Veg only" cut its menu from 9 to 6 dishes, an unknown link showed the not-found page, the kits row rendered, and a fresh tab showed no console errors.

## Problems we hit
See [issue.md](../issue.md): ISSUE-005 (Vitest needed newer Node types), ISSUE-006 (tests caught a veg data mistake), ISSUE-007 (Next.js 16 instant navigation warning on the restaurant page).

## Not done / carried forward
- The cart accepts items from several restaurants at once. Fine for the demo; a real app would ask before mixing.
- Category tiles on the home page ("Biryani", "Pizza") don't filter yet.
- Data is still emoji-illustrated.
