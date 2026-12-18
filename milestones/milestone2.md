# Milestone 2: Design system and home page

- **Date:** 2026-12-18
- **Status:** Done
- **Branch:** `feat/m2-design-system`, merged into `main`

## Goal

Make the home page feel like a real Swiggy screen and build the shared pieces (buttons, chips, cart, sheet) that Fest Desk, Treat Planner and Scene-to-Plate will all reuse.

## What we built

### 1. Shared UI building blocks (`components/ui/`)
| Component | What it does |
|---|---|
| `Button` | Primary (orange), secondary, ghost and soft variants in 3 sizes; presses down slightly on click |
| `Chip` | Filter pill that turns dark when active |
| `VegMark` | The Indian veg (green dot) / non-veg (red triangle) symbol |
| `AddButton` | Swiggy-style **ADD** button that turns into a `- 1 +` stepper; the number rolls when it changes |
| `Sheet` | Drawer built on Radix Dialog: slides from the right on desktop, up from the bottom on mobile. Keyboard and screen-reader friendly |
| `ScrollRow` | Titled horizontal row with round arrow buttons and snap scrolling |
| `SectionHeader` | Consistent section titles |

### 2. App state (`lib/store/`)
- **Cart** (Zustand): add, remove, quantities, item count, subtotal. Saved in the browser, so it survives a page reload.
- **Campus mode**: on/off, also saved.
- `StoreHydrator` loads saved state right after the page appears, so the server HTML and the first browser render always match (no hydration errors).

### 3. Header
- **Campus switch:** orange pill with a sliding knob. Turning it off swaps the top of the home page to the regular Swiggy view; turning it on brings back the campus banner and the three module cards.
- **Cart button:** green count badge that pops in and wiggles when items are added; opens the cart drawer.

### 4. Cart drawer
- Item list with steppers, rows animate in and out.
- Bill: item total, delivery fee, platform fee, to pay.
- Empty state with a "Browse food" action.

### 5. Home page sections
1. Campus banner + module cards (Campus mode on), or the regular Swiggy banner (off)
2. **What's on your mind?** 12 food categories in a scrollable row
3. **Campus deals:** fest, off-peak Dineout, K-drama kit, and exam-week offers
4. **Quick bites between lectures:** 6 dishes with working ADD buttons
5. **Restaurants near North Campus:** 8 restaurant cards with offer banners, rating, delivery time, "Student fave" badge, and 4 working filters (rating, under 20 min, offers, student favourites). Cards animate as filters change; a "Clear filters" state shows when nothing matches.

### 6. Accessibility
- All JavaScript animations now follow the OS "reduce motion" setting (`MotionProvider`), not just the CSS ones.
- The Campus switch is a real `role="switch"`; ADD buttons and the cart button have spoken labels.

## Files added or changed

```
components/ui/        button, chip, veg-mark, add-button, sheet, scroll-row, section-header
components/cart/      cart-button, cart-drawer
components/home/      campus-switchboard, category-row, offers-row, quick-bites, restaurant-grid
components/providers/ store-hydrator, motion-provider
components/campus-toggle.tsx, components/site-header.tsx
lib/store/            cart.ts, campus.ts
lib/data/home.ts      mock data for the home page
lib/format.ts, lib/use-media-query.ts
app/layout.tsx, app/page.tsx
```

New dependency: `radix-ui` (accessible dialog for the sheet).

## How we checked it
- `npm run check` and `npm run build` pass.
- In the browser: added Masala Dosa twice, the stepper showed 2 and the header badge said 2 items; the drawer showed ₹178 + fees = ₹208; reloading kept the cart.
- The rating filter cut the list from 8 to 6 restaurants.
- Campus switch off/on swapped the top of the page and remembered the choice.
- Mobile (375px): bottom-sheet cart, no sideways scrolling, no console errors.

## Problems we hit
See [issue.md](../issue.md): ISSUE-003 (animations frozen while testing in a hidden browser pane) and ISSUE-004 (category row snapped past the left edge).

## Not done / carried forward
- Food visuals are emoji placeholders. Real food photos can come in the polish milestone (8) if time allows.
- Restaurant cards are not clickable yet; restaurant pages and the full dataset come in Milestone 3.
- "Proceed to pay" does nothing yet; a mock checkout comes later.
- Search, Help and the location picker are still visual only.
