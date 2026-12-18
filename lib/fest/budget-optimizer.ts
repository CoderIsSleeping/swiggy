import { getBulkRestaurants, getMenu, type MenuItem, type Restaurant } from "@/lib/data";
import { computeBill, GST_RATE, isMainCourse, type Bill } from "./billing";
import type { OrderLine } from "./types";

/**
 * "Fit my budget" for Fest Desk.
 *
 * 1. Split guests into veg and non-veg by the event's veg share.
 * 2. For each group, pick fest-friendly main courses from bulk restaurants.
 *    "best" picks the highest-rated dishes that fit about 75% of the per-head budget;
 *    "value" picks the cheapest dishes per serving. Bigger groups get
 *    two dishes from two restaurants for variety, as long as each portion meets the
 *    restaurant's minimum order.
 * 3. If money is left, add a drink and then a dessert for everyone.
 *
 * Costs include the bulk discount and GST, so the result matches the bill exactly.
 */

export type Strategy = "best" | "value";

export type OptimizerInput = {
  headcount: number;
  budget: number;
  vegShare: number;
  strategy?: Strategy;
};

export type OptimizerResult = {
  lines: OrderLine[];
  bill: Bill;
  fitsBudget: boolean;
  /** Rupees over budget when even the cheapest plan does not fit. */
  shortfall: number;
  strategyUsed: Strategy;
  notes: string[];
};

const MAIN_CATEGORIES = new Set(["Biryani", "Thali", "Meals", "Bulk", "Party Packs", "Buckets"]);
const VARIETY_THRESHOLD = 40;
/** Share of the per-head budget the main course may use, leaving room for a drink and dessert. */
const MAIN_SHARE_OF_BUDGET = 0.75;

type Candidate = { item: MenuItem; restaurant: Restaurant; costPerServing: number };

const effectiveCostPerServing = (item: MenuItem, restaurant: Restaurant) =>
  ((item.price * (1 - (restaurant.bulk?.bulkDiscount ?? 0) / 100)) / item.serves) * (1 + GST_RATE);

const buildCandidates = (filter: (item: MenuItem) => boolean): Candidate[] =>
  getBulkRestaurants().flatMap((restaurant) =>
    getMenu(restaurant.id)
      .filter(filter)
      .map((item) => ({
        item,
        restaurant,
        costPerServing: effectiveCostPerServing(item, restaurant),
      })),
  );

const isFestMain = (item: MenuItem) =>
  isMainCourse(item) && (MAIN_CATEGORIES.has(item.category) || item.tags.includes("party"));

const byCheapest = (a: Candidate, b: Candidate) => a.costPerServing - b.costPerServing;

const rank = (candidates: Candidate[], strategy: Strategy, allowancePerHead = Infinity) => {
  if (strategy === "value") return candidates.toSorted(byCheapest);
  const affordable = candidates.filter(({ costPerServing }) => costPerServing <= allowancePerHead);
  const best = affordable.toSorted(
    (a, b) => b.restaurant.rating - a.restaurant.rating || b.costPerServing - a.costPerServing,
  );
  // Anything over the allowance goes last, cheapest first, so a plan is always possible.
  const rest = candidates
    .filter((candidate) => !affordable.includes(candidate))
    .toSorted(byCheapest);
  return [...best, ...rest];
};

/** Pick dishes for one group of guests and return order lines. */
const planGroup = (
  guests: number,
  candidates: Candidate[],
  strategy: Strategy,
  allowancePerHead: number,
): { lines: OrderLine[]; picks: Candidate[] } => {
  if (guests <= 0) return { lines: [], picks: [] };

  const eligible = rank(
    candidates.filter(({ restaurant }) => (restaurant.bulk?.minMeals ?? 0) <= guests),
    strategy,
    allowancePerHead,
  );
  if (eligible.length === 0) return { lines: [], picks: [] };

  const wantTwo = guests >= VARIETY_THRESHOLD;
  const first = eligible[0];
  const second = eligible.find(
    (candidate) =>
      candidate.restaurant.id !== first.restaurant.id &&
      (candidate.restaurant.bulk?.minMeals ?? 0) <= Math.floor(guests / 2) &&
      (first.restaurant.bulk?.minMeals ?? 0) <= Math.ceil(guests / 2),
  );
  const picks = wantTwo && second ? [first, second] : [first];

  const portions = picks.length === 2 ? [Math.ceil(guests / 2), Math.floor(guests / 2)] : [guests];

  return {
    picks,
    lines: picks.map((pick, index) => ({
      menuItemId: pick.item.id,
      quantity: Math.ceil(portions[index] / pick.item.serves),
    })),
  };
};

/** Add one item that feeds every guest, if it fits in the money left. */
const tryAddExtra = (
  lines: OrderLine[],
  headcount: number,
  budget: number,
  tag: "drink" | "dessert",
): { lines: OrderLine[]; added?: Candidate } => {
  const extras = rank(
    buildCandidates((item) => item.tags.includes(tag)).filter(
      ({ restaurant }) => (restaurant.bulk?.minMeals ?? 0) <= headcount,
    ),
    "value",
  );
  for (const extra of extras) {
    const withExtra = [
      ...lines,
      { menuItemId: extra.item.id, quantity: Math.ceil(headcount / extra.item.serves) },
    ];
    if (computeBill(withExtra).total <= budget) return { lines: withExtra, added: extra };
  }
  return { lines };
};

const planMains = (input: OptimizerInput, strategy: Strategy) => {
  const allowance = (input.budget / Math.max(1, input.headcount)) * MAIN_SHARE_OF_BUDGET;
  const vegGuests = Math.round(input.headcount * input.vegShare);
  const nonVegGuests = input.headcount - vegGuests;
  const vegCandidates = buildCandidates((item) => isFestMain(item) && item.veg);
  const nonVegCandidates = buildCandidates((item) => isFestMain(item) && !item.veg);

  const veg = planGroup(vegGuests, vegCandidates, strategy, allowance);
  // Non-veg guests fall back to veg dishes if no non-veg kitchen can take the order.
  const nonVegPlan = planGroup(nonVegGuests, nonVegCandidates, strategy, allowance);
  const nonVeg =
    nonVegPlan.lines.length > 0
      ? nonVegPlan
      : planGroup(nonVegGuests, vegCandidates, strategy, allowance);

  return { veg, nonVeg, vegGuests, nonVegGuests };
};

const describePicks = (label: string, guests: number, picks: Candidate[]) =>
  picks.length === 0
    ? []
    : [
        `${guests} ${label}: ${picks
          .map(({ item, restaurant }) => `${item.name} from ${restaurant.name}`)
          .join(" and ")}`,
      ];

export const optimizeMenu = (input: OptimizerInput): OptimizerResult => {
  const preferred: Strategy = input.strategy ?? "best";
  const order: Strategy[] = preferred === "best" ? ["best", "value"] : ["value"];

  let plan = planMains(input, preferred);
  let strategyUsed = preferred;
  for (const strategy of order) {
    plan = planMains(input, strategy);
    strategyUsed = strategy;
    const mains = [...plan.veg.lines, ...plan.nonVeg.lines];
    if (computeBill(mains).total <= input.budget) break;
  }

  const notes = [
    ...(strategyUsed !== preferred
      ? ["The best-rated plan went over budget, so we switched to the most affordable one."]
      : []),
    ...describePicks("veg guests", plan.vegGuests, plan.veg.picks),
    ...describePicks("non-veg guests", plan.nonVegGuests, plan.nonVeg.picks),
  ];

  let lines = [...plan.veg.lines, ...plan.nonVeg.lines];
  const mainsBill = computeBill(lines);

  if (mainsBill.total > input.budget) {
    return {
      lines,
      bill: mainsBill,
      fitsBudget: false,
      shortfall: mainsBill.total - input.budget,
      strategyUsed,
      notes: [...notes, "Even the most affordable plan is over budget."],
    };
  }

  for (const tag of ["drink", "dessert"] as const) {
    const result = tryAddExtra(lines, input.headcount, input.budget, tag);
    lines = result.lines;
    if (result.added) {
      notes.push(`Added ${result.added.item.name} for everyone (${result.added.restaurant.name})`);
    }
  }

  return {
    lines,
    bill: computeBill(lines),
    fitsBudget: true,
    shortfall: 0,
    strategyUsed,
    notes,
  };
};
