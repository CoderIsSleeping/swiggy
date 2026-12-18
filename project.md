# Project: Swiggy Campus

> What we are building, for whom, and why. If you open this repo years from now, start here.

## Context

- **Event:** Swiggy Hackathon (December 2026)
- **Deliverables required:** a PPT deck and a working prototype
- **Repo:** https://github.com/CoderIsSleeping/swiggy

## The one-line pitch

**Swiggy Campus** is a student layer on top of Swiggy, Dineout and Instamart. It solves three problems students have with ordering food today: ordering in bulk for clubs and fests, planning group treats on a budget, and finding food that matches the show they are watching.

## Who it is for

| User | What they do today | What hurts |
|---|---|---|
| Club / fest coordinator | Collects orders on WhatsApp, pays from their own pocket, chases reimbursement | No budget control, no approval trail, many separate bills, food arrives at different times |
| Faculty advisor / treasurer | Approves spends over chat or after the fact | No visibility before money is spent, no clean invoice for accounts |
| Student hosting a treat (birthday, placement) | Picks a restaurant, guesses the bill, splits it awkwardly | Bill overshoots budget, splitting is messy, restaurants near campus are full at peak hours |
| Student binge-watching a show | Sees food on screen, has no idea what to order | Searching "the noodles from that drama" returns nothing useful |

## The three ideas

| Idea | Stands out | Quick to validate | Business case | Main risk |
|---|---|---|---|---|
| **Club and fest ordering desk**: bulk orders with budget, approval, delivery slots and one invoice | High | High, interview coordinators | Large orders | Seasonal |
| **Treat planner**: birthday or placement treats on Dineout with a fixed budget per head | Medium | High | Fills off-peak tables | Few partner restaurants near campus |
| **Scene-to-Plate AI search**: type a show or vibe, get local menu items and Instamart DIY kits | High | Medium | New discovery path, Instamart basket size | Mapping quality depends on AI + menu data |

We are building all three as modules of one product, so the story is "one campus app", not three disconnected demos.

## Why this matters to Swiggy

1. **Bulk orders** are high-value baskets that today leak to WhatsApp and local caterers.
2. **Treats on Dineout** push group footfall into weekday afternoon and early-evening slots, which restaurants want filled.
3. **Scene-to-Plate** turns a cultural trend (K-drama, anime, C-drama food) into a search entry point and drives Instamart kit sales.
4. Students are early-career users. Winning them on campus is cheap acquisition for long-term retention.

Note: all figures used in the prototype and deck are **illustrative assumptions** until validated with real interviews or Swiggy data. We label them as such.

## Scope

**In scope (prototype):** clickable, animated web app that looks and feels like Swiggy, with mock restaurant / menu / Instamart data, an AI-backed search with a safe offline fallback, and a guided demo mode for judges.

**Out of scope:** real payments, real Swiggy APIs, real login, real restaurant partnerships. Everything external is mocked and clearly labelled.

## Related docs

- [solution.md](solution.md): the proposed solution and how each part solves the problem
- [PLAN.md](PLAN.md): technical build plan, architecture and milestones
- [issue.md](issue.md): log of every problem we hit during development and how it was solved
- [README.md](README.md): how to run the project
