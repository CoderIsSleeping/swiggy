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

/* ------------------------------------------------------------------ budget choices */

/**
 * When a full meal for everyone does not fit, students should not be told to find more money.
 * `budgetChoices` lists what the budget *can* do, so the coordinator picks:
 *
 * - "snacks":  a snack (and chai, if it fits) for every guest, within budget;
 * - "partial": the cheapest full meal for as many guests as the budget allows;
 * - "mix":     full meals for as many as possible and a snack for everyone else;
 * - "full":    a full meal for everyone, with the budget it needs (may be over).
 *
 * Every option except "full" is guaranteed to be within budget.
 */
export type BudgetChoiceId = "full" | "partial" | "mix" | "snacks";

export type BudgetChoice = {
  id: BudgetChoiceId;
  lines: OrderLine[];
  total: number;
  /** Servings of main course or snack: everyone who gets food. */
  guestsFed: number;
  /** Guests who get a full meal. */
  mealGuests: number;
  fitsBudget: boolean;
  notes: string[];
};

export type BudgetChoices = {
  /** True when a full meal for every guest fits the budget. */
  coversEveryone: boolean;
  choices: BudgetChoice[];
};

const toChoice = (
  id: BudgetChoiceId,
  lines: OrderLine[],
  budget: number,
  mealGuests: number,
  notes: string[],
) => {
  const bill = computeBill(lines);
  return {
    id,
    lines,
    total: bill.total,
    guestsFed: bill.servings,
    mealGuests,
    fitsBudget: bill.total <= budget,
    notes,
  } satisfies BudgetChoice;
};

/** Street snacks that work as a light bite for a crowd: not a drink, dessert or full meal. */
const isSnack = (item: MenuItem) =>
  isMainCourse(item) &&
  !isFestMain(item) &&
  item.veg &&
  (item.tags.includes("street-food") || ["Snacks", "Chaat"].includes(item.category));

/** Cheapest snack a kitchen will make for this many guests. */
const cheapestSnackFor = (guests: number) =>
  buildCandidates(isSnack)
    .filter(({ restaurant }) => (restaurant.bulk?.minMeals ?? 0) <= guests)
    .toSorted(byCheapest)[0];

const planSnacks = (input: OptimizerInput): BudgetChoice | undefined => {
  const snack = cheapestSnackFor(input.headcount);
  if (
    !snack ||
    computeBill([
      { menuItemId: snack.item.id, quantity: Math.ceil(input.headcount / snack.item.serves) },
    ]).total > input.budget
  )
    return undefined;
  const base = [
    { menuItemId: snack.item.id, quantity: Math.ceil(input.headcount / snack.item.serves) },
  ];
  const withDrink = tryAddExtra(base, input.headcount, input.budget, "drink");
  return toChoice("snacks", withDrink.lines, input.budget, 0, [
    `${snack.item.name} for all ${input.headcount} guests (${snack.restaurant.name})`,
    ...(withDrink.added
      ? [`${withDrink.added.item.name} for everyone (${withDrink.added.restaurant.name})`]
      : []),
  ]);
};

/** The cheapest full meal for the most guests that fits the budget (binary search on guests). */
const planPartial = (input: OptimizerInput): BudgetChoice | undefined => {
  const mainsFor = (guests: number) => {
    const plan = planMains({ ...input, headcount: guests }, "value");
    return [...plan.veg.lines, ...plan.nonVeg.lines];
  };
  const fits = (guests: number) => {
    const bill = computeBill(mainsFor(guests));
    return bill.servings >= guests && bill.total <= input.budget;
  };
  let low = 0;
  let high = input.headcount - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (fits(middle)) low = middle;
    else high = middle - 1;
  }
  if (low === 0 || !fits(low)) return undefined;
  const lines = mainsFor(low);
  return toChoice("partial", lines, input.budget, low, [
    `Cheapest full meal for ${low} of ${input.headcount} guests`,
    `${input.headcount - low} guests are not covered`,
  ]);
};

/** Full meals for as many guests as possible, a snack for the rest; all within budget. */
const planMix = (input: OptimizerInput): BudgetChoice | undefined => {
  const linesFor = (mealGuests: number) => {
    const rest = input.headcount - mealGuests;
    const plan = planMains({ ...input, headcount: mealGuests }, "value");
    const snack = cheapestSnackFor(rest);
    if (!snack) return undefined;
    return {
      lines: [
        ...plan.veg.lines,
        ...plan.nonVeg.lines,
        { menuItemId: snack.item.id, quantity: Math.ceil(rest / snack.item.serves) },
      ],
      mealServings: computeBill([...plan.veg.lines, ...plan.nonVeg.lines]).servings,
      snack,
    };
  };
  const fits = (mealGuests: number) => {
    const option = linesFor(mealGuests);
    return (
      option !== undefined &&
      option.mealServings >= mealGuests &&
      computeBill(option.lines).total <= input.budget
    );
  };
  let low = 0;
  let high = input.headcount - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (fits(middle)) low = middle;
    else high = middle - 1;
  }
  const option = low > 0 && fits(low) ? linesFor(low) : undefined;
  if (!option) return undefined;
  return toChoice("mix", option.lines, input.budget, low, [
    `Cheapest full meal for ${low} guests`,
    `${option.snack.item.name} for the other ${input.headcount - low} (${option.snack.restaurant.name})`,
  ]);
};

export const budgetChoices = (input: OptimizerInput): BudgetChoices => {
  const full = optimizeMenu(input);
  const fullChoice = toChoice("full", full.lines, input.budget, input.headcount, full.notes);
  if (full.fitsBudget) return { coversEveryone: true, choices: [fullChoice] };

  const cheapestFull = optimizeMenu({ ...input, strategy: "value" });
  const raise = toChoice(
    "full",
    cheapestFull.lines,
    input.budget,
    input.headcount,
    cheapestFull.notes.filter((note) => !note.startsWith("Even the most")),
  );
  const choices = [planSnacks(input), planMix(input), planPartial(input), raise].filter(
    (choice): choice is BudgetChoice => choice !== undefined,
  );
  return { coversEveryone: false, choices };
};

/** Smallest budget, rounded up to ₹500, that covers a choice. */
export const budgetNeededFor = (total: number) => Math.ceil(total / 500) * 500;

/* ------------------------------------------------------------------ what to cut */

export type CutSuggestion = {
  menuItemId: string;
  /** New quantity; 0 means remove the dish. */
  toQuantity: number;
  saves: number;
  /** Servings lost by this change. */
  servingsLost: number;
  /** True when this change alone brings the order within budget. */
  fixesIt: boolean;
};

/**
 * Ways to bring an over-budget order back within budget, one dish at a time: cut each dish just
 * enough (or remove it), cheapest-to-guests first. Savings are exact, from the real bill.
 */
export const suggestCuts = (lines: OrderLine[], budget: number, limit = 3): CutSuggestion[] => {
  const current = computeBill(lines);
  const over = current.total - budget;
  if (over <= 0) return [];

  const suggestions = current.lines.map(({ item, quantity }): CutSuggestion => {
    const without = (toQuantity: number) =>
      lines.map((line) => (line.menuItemId === item.id ? { ...line, quantity: toQuantity } : line));
    let toQuantity = quantity - 1;
    while (toQuantity > 0 && computeBill(without(toQuantity)).total > budget) toQuantity--;
    const saves = current.total - computeBill(without(toQuantity)).total;
    return {
      menuItemId: item.id,
      toQuantity,
      saves,
      servingsLost: (quantity - toQuantity) * item.serves,
      fixesIt: saves >= over,
    };
  });

  return suggestions
    .toSorted(
      (a, b) =>
        Number(b.fixesIt) - Number(a.fixesIt) ||
        (a.fixesIt ? a.servingsLost - b.servingsLost : b.saves - a.saves),
    )
    .slice(0, limit);
};

/** What the cheapest full meal (main course only) for every guest costs, with GST. */
export const cheapestFullMealCost = (input: Omit<OptimizerInput, "budget" | "strategy">) => {
  const plan = planMains({ ...input, budget: Infinity }, "value");
  return computeBill([...plan.veg.lines, ...plan.nonVeg.lines]).total;
};
