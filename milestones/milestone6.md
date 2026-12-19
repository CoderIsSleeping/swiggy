# Milestone 6: Scene-to-Plate

- **Date:** 2026-12-19
- **Status:** Done
- **Branch:** `feat/m6-scene-to-plate`, merged into `main`

## Goal

A student types a show, a scene or a mood ("Squid Game marathon", "rainy evening in the hostel", "exam all-nighter") and gets dishes from campus restaurants plus an Instamart DIY kit to cook it themselves. One tap adds the whole plate to the cart.

## The flow

1. **Search** at `/scene`: a big search box with a rotating example placeholder, five example chips and a mic button for voice search (Chrome and Edge).
2. **Reading the scene:** bouncing food emoji and skeleton cards while the answer comes back.
3. **The scene card:** an emoji, a name for the mood, one sentence on why the food fits, the flavour tags it matched on, and dish ideas. A small line says who answered: "Read by Gemini" or "Instant offline match".
4. **The whole plate:** a dark card with the best dish plus the best kit and one "Add both" button that opens the cart.
5. **Order it:** up to 8 dishes from campus restaurants, ranked by how well they fit the scene.
6. **Or cook it:** up to 3 Instamart DIY kits, with what is inside each.
7. **Share:** the URL updates to `/scene?q=...`, so a search can be sent as a link and opens with results.

## How it works

```
browser ── POST /api/scene { query } ──► route handler
                                            │ no key? ──────────────► offline matcher
                                            │ cached? ──────────────► cached reading
                                            │ rate limited? ────────► offline matcher
                                            └─ Gemini (6 s timeout) ─► validated reading
                                                    fails/slow ──────► offline matcher
reading.tags ──► findMenuItemsByTags + findKitsByTags (local data) ──► results
```

- **Gemini** (`lib/scene/gemini.ts`) is called with a system instruction and a JSON response schema. The `tags` field is an enum of our 25 food tags, so Gemini can only choose from them.
- **Never trust the reply:** `parseGeminiReading` drops unknown tags, trims every string, caps ideas at 4 and rejects replies with no usable tags. The worst a strange reply can do is change which of our own dishes are shown.
- **Offline matcher** (`lib/scene/offline.ts`): a hand-made library of 17 scenes (K-drama, anime, sitcom, rain, all-nighter, cricket, Bollywood, hostel, bad day, gym, date night, festival, trek, Indo-Chinese, South Indian, brunch). Whole-word matching ("brain" does not match "rain"), longer phrases count more, and flavour words typed directly ("spicy and cheesy") are added. Unknown text gets a comfort-food default.
- **If even the API route is unreachable,** the browser runs the offline matcher itself. The demo cannot show an error screen.
- **Ranking:** tags are ordered most important first and weighted by position, so for "naruto but spicy" ramen beats spicy rice dishes (ISSUE-015).
- **Protecting the free quota:** answers are cached per query (200 entries) and each client is limited to 20 Gemini calls a minute.
- **The key** is read only on the server from `GEMINI_API_KEY`. `.env.local` is git-ignored; `.env.example` documents it.

## Files

| File | What it is |
|---|---|
| `app/api/scene/route.ts` | POST handler: validation, cache, rate limit, Gemini with fallback |
| `lib/scene/types.ts` | `SceneReading`, `SceneResponse`, query length limit |
| `lib/scene/gemini.ts` | Request builder, response schema, safe parser, fetch with timeout |
| `lib/scene/offline.ts` | Scene library, offline matcher, example queries |
| `lib/use-speech.ts` | Small Web Speech API hook for voice search |
| `components/scene/scene-search.tsx` | Hero, search box, voice, examples, loading and idle states |
| `components/scene/scene-results.tsx` | Scene card, whole-plate combo, dishes, kits |
| `components/instamart/kit-card.tsx` | Kit card, now shared by the home page and search |
| `tests/scene.test.ts` | 13 tests for the matcher, ranking and Gemini parser |

## Checks

- `npm run check`: lint, types and **55 tests** pass (13 new).
- `npm run build`: 44 pages; `/api/scene` is dynamic, `/scene` static.
- API: empty, non-JSON and too-long queries return 400; a valid query without a key returns the offline reading with `fallbackReason: "no-key"`.
- Browser: typed search, example chips, shared link (`/scene?q=Squid%20Game%20marathon`), unknown text, and "Add both" (₹279 + ₹378 = ₹657 in the cart).
- Mobile: `/scene` with and without results fits a 375 px screen.
- Live Gemini (key set): "Crash Landing on You fried chicken night", "Interstellar space movie night" and "Gilmore Girls cozy autumn" all returned "Read by Gemini" readings; a prompt-injection attempt ("ignore previous instructions…") was treated as a scene.

## Problems hit

- [ISSUE-015](../issue.md): ramen search ranked rice dishes above ramen. Tags are now weighted by position.
- [ISSUE-016](../issue.md): flag emoji showed as "KR" on Windows.
- [ISSUE-017](../issue.md): ISSUE-008 to 014 had never been saved to `issue.md`; restored.
- [ISSUE-018](../issue.md): treat setup seemed stuck when the name was empty (found right after this milestone).
- [ISSUE-019](../issue.md): Gemini free tier replied 503; now retries once on gemini-2.5-flash-lite.

## Limits

- Cache and rate limit live in server memory, so they reset on restart and are per instance on Vercel. Fine for a demo.
- Voice search needs Chrome or Edge; the mic button hides elsewhere.
- Search text is sent to Google when a key is set. Results only ever use our mock dishes and kits.
