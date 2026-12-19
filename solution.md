# Solution: Swiggy Campus

> The proposed solution, feature by feature, and how each feature removes a specific pain. For the "why", see [project.md](project.md). For the "how we build it", see [PLAN.md](PLAN.md).

## Product shape

One web app, styled like Swiggy, with a **Campus** switch in the header. Turning it on reveals three modules:

```
Swiggy Campus
├── Fest Desk       (bulk orders for clubs and fests)
├── Treat Planner   (group treats on Dineout)
└── Scene-to-Plate  (AI search by show or vibe)
```

All three share one cart, one wallet view and one design system, so the demo flows from one to the next.

---

## 1. Fest Desk: club and fest ordering

**Problem:** coordinators collect 50 to 500 orders on WhatsApp, pay personally, food arrives at random times, and accounts gets a pile of separate bills.

**Solution flow:**

1. **Create an event:** name, headcount, date, venue on campus, total budget.
2. **Build the menu:** pick restaurants, or tap **Fit my budget**. An optimizer suggests a menu mix (veg / non-veg / Jain split, per-head portions) that stays under budget. If a full meal for everyone does not fit, it never pushes the club over: it offers choices within budget (snacks for all, meals for some plus snacks for the rest, or full meals for as many as it can) and, for a menu that has gone over, shows exactly which dish to cut and what that saves.
3. **Collect choices (optional):** share a link or QR. Members pick from the approved menu; the coordinator sees live counts.
4. **Approval:** the order goes to the faculty advisor or treasurer. They approve, reject, or edit from a single screen. Every step is recorded in an audit trail.
5. **Delivery slots:** large orders are split into waves (for example 200 meals at 12:30, 150 at 13:00) so food arrives hot and the venue is not swamped.
6. **One invoice:** a single GST invoice in the club or college name, downloadable as PDF.

**What makes it stand out:**
- Live **budget meter** that animates as items are added and turns amber/red near the limit
- **Approval timeline** with the approver's view shown side by side in the demo
- **Rider wave map**: animated riders arriving in scheduled waves
- **Fest calendar** that predicts demand spikes (Diwali fest, tech fest) so restaurants can prep

**How it solves the pain:** budget is enforced before spend, approval happens before payment, delivery is predictable, accounts gets one clean document.

---

## 2. Treat Planner: group treats on Dineout

**Problem:** a student hosting a birthday or placement treat does not know what the final bill will be, struggles to find a place for 15 people, and splitting is awkward.

**Solution flow:**

1. **Set the treat:** occasion, guest count, budget per head (for example ₹350), date window.
2. **Smart match:** restaurants near campus that can seat the group, filtered by budget per head, shown with an **off-peak discount** (for example 3 to 6 pm weekdays get a better deal).
3. **Group vote:** guests get a link, vote on 2 or 3 shortlisted places. Result updates live.
4. **Lock the table and a fixed-price menu:** the host sees the exact bill before arriving. No surprises.
5. **Split:** host pays, or the app splits per head with UPI requests (mocked).

**What makes it stand out:**
- **Off-peak heatmap**: a week grid showing when tables are free and cheapest
- **Budget per head slider** that re-ranks restaurants in real time
- **Celebration card** generated for the occasion, shareable to the group

**How it solves the pain:** cost is known up front, the group decides together, restaurants fill seats they would otherwise leave empty.

---

## 3. Scene-to-Plate: AI search by show or vibe

**Problem:** students watch K-dramas, anime and C-dramas, see food on screen, and want it. Normal search does not understand "Crash Landing on You fried chicken" or "C-drama late-night noodles".

**Solution flow:**

1. **Type a show, scene or vibe** in natural language, or pick a trending chip.
2. **AI (Google Gemini) maps it** to a dish profile (for example Korean fried chicken, spicy, crispy, shared with beer-style drinks), then to:
   - **Nearby menu items** that match, ranked by how well they fit the scene
   - **Instamart DIY kits** (for example Buldak ramen + cheese slice + egg + spring onion) with one-tap add to cart
3. **The whole plate:** one tap adds the best dish plus the best kit to the cart. Voice search and shareable links (`/scene?q=...`) are built in.

**What makes it stand out:**
- Streaming-style, poster-card UI with smooth transitions
- "Why this match" explanation chips (spicy, crispy, comfort food)
- Works offline in the demo: if there is no key, or Gemini is slow or fails, a curated library of 17 scenes answers instantly, and the page says which one answered
- Safe by design: Gemini can only pick from our fixed list of food tags, so a strange or manipulated answer can only change which of our own dishes are shown

**How it solves the pain:** turns a vague craving into an orderable basket in two taps, and opens a new discovery path for Instamart.

**Note on content:** show names are used only as search text typed by users. We do not use show artwork, logos or characters in the UI.

---

## Cross-cutting features (the "winning" layer)

| Feature | Why it helps us win |
|---|---|
| **Guided demo mode** | One button runs the whole story for judges, with captions. No fumbling during the pitch |
| **Impact dashboard** | Shows illustrative business metrics (basket size, off-peak fill, kit attach rate) so judges see the business case, not just screens |
| **Mobile-first, installable (PWA)** | Students use phones; we can demo on a real phone |
| **Swiggy-like look and motion** | Feels like a real Swiggy feature, not a hackathon mock |
| **Fallbacks everywhere** | Mock data and offline AI fallback mean the demo cannot break on bad Wi-Fi |

## Success metrics we would track in production

- Fest Desk: average order value, approval turnaround time, repeat clubs per semester
- Treat Planner: off-peak covers booked, group vote completion rate
- Scene-to-Plate: search-to-cart conversion, Instamart kit attach rate

All numbers shown in the prototype are illustrative and labelled as such.
