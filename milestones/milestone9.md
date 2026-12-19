# Milestone 9: Deck support

- **Date:** 2026-12-19
- **Status:** Done
- **Branch:** `feat/m9-deck-assets`, merged into `main`

## Goal

Give the PPT everything it needs from the prototype: sharp screenshots, short screen recordings, a backup video of the whole demo, and a script for presenting it live. Make it repeatable, so the assets can be regenerated after any UI change.

## What was built

### 1. One-command capture: `npm run deck`
- [`scripts/capture-deck.mjs`](../scripts/capture-deck.mjs) drives the Chrome already on the machine with `playwright-core`; no browser download.
- **17 screenshots**: 12 desktop (1440 × 900 at 2×) and 5 phone (390 × 844 at 3×). Each starts from a fresh browser so the demo data is identical every run. Shots use reduced motion, so counters and entrances are on their final frame.
- **4 videos** (1280 × 720 MP4, H.264): Fest Desk, Treat Planner and Scene-to-Plate flows, plus the full 12-step guided demo on auto-play (1 min 57 s) as the pitch backup.
- Video frames come from Chrome's screencast and are encoded by the ffmpeg in `ffmpeg-static`, so MP4 comes out directly and plays in PowerPoint ([ISSUE-027](../issue.md)).
- Headless recordings have no mouse, so a small dot glides to each button before it is clicked.
- `DECK_URL` points it at any server (for example the Vercel URL later); `DECK_ONLY=shots|videos` runs one half.

### 2. Docs for the deck team
- [`docs/README.md`](../docs/README.md): every asset, what it shows and which slide it suits.
- [`docs/demo-script.md`](../docs/demo-script.md): pre-pitch checklist, a line to say for each of the 12 demo steps (about 3 minutes), and what to do if something fails.

### 3. Fix found while reviewing the screenshots
- On phones, fest order lines cut dish names to one letter. The stepper and price now wrap under the name on small screens ([ISSUE-028](../issue.md)).

## Files

| File | What it is |
|---|---|
| `scripts/capture-deck.mjs` | Screenshot list, recorded flows, screencast → MP4 |
| `docs/screenshots/*.png` | 17 screenshots (6.3 MB) |
| `docs/videos/*.mp4` | 4 recordings (6.2 MB) |
| `docs/README.md`, `docs/demo-script.md` | Asset index and live demo script |
| `components/fest/order-builder.tsx` | Phone layout fix for order lines |
| `package.json` | `deck` script; dev dependencies `playwright-core` and `ffmpeg-static` |

## Checks

- `npm run check`: lint, types and 62 tests pass. `npm run build`: 50 pages.
- Every screenshot was opened and checked: right page, right state, nothing cut off under the header. The two Scene shots needed a larger scroll offset to keep the title of the result card.
- Every video was checked with a contact sheet of frames: each flow reaches its end (invoice, heatmap, kits, impact page) with no errors or blank frames.
- Desktop fest layout unchanged after the phone fix (re-captured `06-fest-budget.png`).

## Problems hit

- [ISSUE-027](../issue.md): Playwright's recorder needed an extra ffmpeg download; replaced with screencast + `ffmpeg-static`.
- [ISSUE-028](../issue.md): dish names truncated on phones.

## Limits

- Scene-to-Plate wording comes from Gemini when the key is set, so it differs between runs. Without the key the offline matcher is used and the result is the same every time.
- The videos are silent; narrate them live or add a voice-over in the deck tool.
- The assets show the local production build. After the Vercel deploy, re-run with `DECK_URL=<vercel url>` if the deck should show the live address.
