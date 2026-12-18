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
