import { describe, expect, it } from "vitest";
import { computeBill } from "@/lib/fest/billing";
import { optimizeMenu } from "@/lib/fest/budget-optimizer";
import { formatTime12h, planWaves } from "@/lib/fest/wave-planner";

describe("computeBill", () => {
  it("applies the bulk discount, then 5% GST", () => {
    // Biryani Bros Veg Dum Biryani: ₹179, restaurant bulk discount 12%.
    const bill = computeBill([{ menuItemId: "r01-m01", quantity: 100 }]);
    expect(bill.gross).toBe(17900);
    expect(bill.discount).toBe(2148);
    expect(bill.taxable).toBe(15752);
    expect(bill.gst).toBe(788);
    expect(bill.total).toBe(16540);
    expect(bill.servings).toBe(100);
    expect(bill.vegServings).toBe(100);
  });

  it("ignores unknown items and zero quantities", () => {
    const bill = computeBill([
      { menuItemId: "nope", quantity: 3 },
      { menuItemId: "r01-m01", quantity: 0 },
    ]);
    expect(bill.lines).toHaveLength(0);
    expect(bill.total).toBe(0);
  });
});

describe("optimizeMenu", () => {
  const scenarios = [
    { headcount: 200, budget: 60000, vegShare: 0.6 },
    { headcount: 50, budget: 12000, vegShare: 1 },
    { headcount: 120, budget: 30000, vegShare: 0.5 },
    { headcount: 300, budget: 75000, vegShare: 0.7 },
  ];

  it.each(scenarios)("feeds everyone within budget: %o", (input) => {
    const result = optimizeMenu(input);
    expect(result.fitsBudget).toBe(true);
    expect(result.bill.total).toBeLessThanOrEqual(input.budget);
    expect(result.bill.servings).toBeGreaterThanOrEqual(input.headcount);
    expect(result.bill.vegServings).toBeGreaterThanOrEqual(
      Math.round(input.headcount * input.vegShare),
    );
  });

  it("gives big groups variety from two restaurants", () => {
    const result = optimizeMenu({ headcount: 200, budget: 60000, vegShare: 1 });
    const mainRestaurants = new Set(
      result.bill.lines.filter((line) => line.item.veg).map((line) => line.restaurant.id),
    );
    expect(mainRestaurants.size).toBeGreaterThanOrEqual(2);
  });

  it("adds drinks or dessert only when money is left", () => {
    const mainsOnly = optimizeMenu({
      headcount: 100,
      budget: 1_000_000,
      vegShare: 1,
      strategy: "value",
    });
    const mainsCost = mainsOnly.bill.lines
      .filter((line) => !line.item.tags.some((tag) => tag === "drink" || tag === "dessert"))
      .reduce((sum, line) => sum + line.gross - line.discount, 0);
    const tight = optimizeMenu({
      headcount: 100,
      budget: Math.ceil(mainsCost * 1.06),
      vegShare: 1,
      strategy: "value",
    });
    const generous = optimizeMenu({
      headcount: 100,
      budget: 40000,
      vegShare: 1,
      strategy: "value",
    });
    expect(generous.bill.lines.length).toBeGreaterThan(tight.bill.lines.length);
  });

  it("reports a shortfall when the budget is impossible", () => {
    const result = optimizeMenu({ headcount: 200, budget: 5000, vegShare: 0.5 });
    expect(result.fitsBudget).toBe(false);
    expect(result.shortfall).toBeGreaterThan(0);
  });

  it("falls back to the most affordable plan when the best one is too expensive", () => {
    const value = optimizeMenu({
      headcount: 150,
      budget: 100000,
      vegShare: 0.5,
      strategy: "value",
    });
    const result = optimizeMenu({ headcount: 150, budget: value.bill.total, vegShare: 0.5 });
    expect(result.fitsBudget).toBe(true);
  });

  it("spends more of a generous budget on better food than 'value' does", () => {
    const input = { headcount: 100, budget: 40000, vegShare: 0.5 };
    expect(optimizeMenu(input).bill.total).toBeGreaterThan(
      optimizeMenu({ ...input, strategy: "value" }).bill.total,
    );
  });
});

describe("planWaves", () => {
  it("splits large orders into 20-minute waves ending 10 minutes before serving", () => {
    // Udupi Upahar sends up to 250 servings per wave.
    const bill = computeBill([{ menuItemId: "r14-m07", quantity: 600 }]);
    const waves = planWaves(bill.lines, "13:00");
    expect(waves.map((wave) => wave.servings)).toEqual([200, 200, 200]);
    expect(waves.map((wave) => wave.arrival)).toEqual(["12:10", "12:30", "12:50"]);
    expect(waves.every((wave) => wave.riders >= 1)).toBe(true);
  });

  it("spreads every restaurant across the waves, at least 20 servings a stop", () => {
    // Udupi Upahar: 600 servings, needs 3 waves. Biryani Bros: 65 servings, 3 stops.
    const bill = computeBill([
      { menuItemId: "r14-m07", quantity: 600 },
      { menuItemId: "r01-m01", quantity: 65 },
    ]);
    const waves = planWaves(bill.lines, "13:00");
    expect(waves).toHaveLength(3);
    expect(
      waves.map((wave) => wave.stops.find((stop) => stop.restaurantId === "r01")?.servings),
    ).toEqual([22, 22, 21]);
    expect(waves.reduce((sum, wave) => sum + wave.servings, 0)).toBe(665);
  });

  it("puts an order too small to split into the last wave", () => {
    const bill = computeBill([
      { menuItemId: "r14-m07", quantity: 600 },
      { menuItemId: "r01-m01", quantity: 15 },
    ]);
    const waves = planWaves(bill.lines, "13:00");
    expect(waves.map((wave) => wave.stops.some((stop) => stop.restaurantId === "r01"))).toEqual([
      false,
      false,
      true,
    ]);
  });

  it("returns no waves for an empty order", () => {
    expect(planWaves([], "13:00")).toEqual([]);
  });

  it("formats 12-hour times", () => {
    expect(formatTime12h("12:50")).toBe("12:50 pm");
    expect(formatTime12h("09:05")).toBe("9:05 am");
    expect(formatTime12h("00:30")).toBe("12:30 am");
  });
});
