# Deck assets

Screenshots and screen recordings of the prototype for the pitch deck. Everything here is made by one script, so after a UI change you can regenerate it all in a few minutes:

```bash
npm run build
npm start              # terminal 1, http://localhost:3000
npm run deck           # terminal 2
```

`DECK_ONLY=shots` or `DECK_ONLY=videos` runs one half; `DECK_URL=...` points it at another server (for example the Vercel URL). The script is [`scripts/capture-deck.mjs`](../scripts/capture-deck.mjs). It uses the Chrome already installed on the machine and the ffmpeg bundled with `ffmpeg-static`; nothing else to install. Each shot starts from a fresh browser, so the demo data is always the same. The one exception is the Scene-to-Plate wording: it comes from Gemini when `GEMINI_API_KEY` is set, so it changes from run to run.

The spoken walkthrough for the live demo is in [demo-script.md](demo-script.md).

## Screenshots (`screenshots/`)

Desktop shots are 1440 × 900 at 2× (2880 × 1800 PNG). Phone shots are 390 × 844 at 3× (1170 × 2532), the size of a current iPhone, ready to drop into a phone frame.

| File | Shows | Suggested slide |
|---|---|---|
| `01-home-hero.png` | Home with campus mode on: "Order for the whole fest" | Title / solution overview |
| `02-home-modules.png` | The three module cards and the campus pulse | Solution overview |
| `03-campus-pulse.png` | Live campus feed, categories, campus deals | Engagement / social proof |
| `04-fest-home.png` | Fest Desk landing: the promise and how it works | Fest Desk intro |
| `05-fest-wizard.png` | Step 1 of the 3-step event wizard | Fest Desk: easy setup |
| `06-fest-budget.png` | TechnoFest after **Fit my budget**: menu, live budget meter, GST bill | Fest Desk: budget optimizer |
| `07-fest-delivery-waves.png` | Delivery waves map and approval trail | Fest Desk: logistics |
| `08-fest-invoice.png` | One consolidated GST invoice (CGST + SGST) | Fest Desk: reimbursement |
| `09-treat-matches.png` | Dineout places ranked for 18 people at ₹400 a head | Treat Planner |
| `10-treat-vote-and-heatmap.png` | Ranked places, group vote with QR, booking | Treat Planner: group vote |
| `11-scene-results.png` | "Squid Game marathon" read by AI → dishes + Instamart kit | Scene-to-Plate |
| `12-impact.png` | Impact calculator: ₹8.24 Cr a month (illustrative) | Business impact |
| `m01-home.png` | Phone: home hero | Mobile-first |
| `m02-fest-workspace.png` | Phone: fest order | Mobile-first |
| `m03-approver.png` | Phone: faculty approval with policy checks | Fest Desk: approval |
| `m04-treat-vote.png` | Phone: the vote page a friend opens from the QR code | Treat Planner: no install |
| `m05-scene.png` | Phone: "Naruto ramen" result | Scene-to-Plate |

## Videos (`videos/`)

1280 × 720 MP4 (H.264), no sound. They play in PowerPoint, Google Slides and Keynote. A grey dot shows where the "mouse" clicks.

| File | Length | Shows |
|---|---|---|
| `fest-desk.mp4` | 33 s | Fit my budget → send to the faculty advisor → approve on the approver page → place order (confetti) → delivery waves → GST invoice |
| `treat-planner.mp4` | 24 s | Budget slider re-ranks places live → simulated friends vote, bars race → off-peak heatmap |
| `scene-to-plate.mp4` | 19 s | Type "Squid Game marathon" → AI reading, matching dishes and Instamart kits |
| `guided-demo-full.mp4` | 1 min 57 s | The whole 12-step guided demo (recorded at the old 9 s pace; re-run `npm run deck` for the 3 s version). **Backup for the pitch if the Wi-Fi or the laptop fails.** |

## Notes for the deck

- All restaurants, prices and numbers are mock data. The impact figures are our assumptions, and the dashboard says so on screen. Say this on the impact slide.
- Use the phone shots inside a simple device frame; the desktop shots work full-bleed or in a browser frame.
- The guided demo can also be run live from the **Demo** button in the header (see [demo-script.md](demo-script.md)).
