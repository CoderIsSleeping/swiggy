import { describe, expect, it } from "vitest";
import { getRestaurantById } from "@/lib/data";
import {
  TIME_SLOTS,
  freeSeats,
  isOffPeak,
  quoteFor,
  rankRestaurants,
  weekHeatmap,
} from "@/lib/treat/planner";
import { guestNamesFor, splitBill } from "@/lib/treat/split";
import { tallyVotes } from "@/lib/treat/votes";

// 21 Dec 2026 is a Monday, 26 Dec 2026 a Saturday.
const MONDAY = "2026-12-21";
const SATURDAY = "2026-12-26";
const restaurant = (id: string) => getRestaurantById(id)!;

describe("isOffPeak", () => {
  it("is weekdays from 3 pm to before 6 pm only", () => {
    expect(isOffPeak(MONDAY, "15:00")).toBe(true);
    expect(isOffPeak(MONDAY, "17:00")).toBe(true);
    expect(isOffPeak(MONDAY, "19:30")).toBe(false);
    expect(isOffPeak(MONDAY, "13:30")).toBe(false);
    expect(isOffPeak(SATURDAY, "16:00")).toBe(false);
  });
});

describe("quoteFor", () => {
  it("upgrades to the richer set menu when the off-peak discount makes it fit", () => {
    // Biryani Bros: set menus ₹299 / ₹399, 20% off-peak.
    const quote = quoteFor(restaurant("r01"), 18, 350, MONDAY, "16:00");
    expect(quote).toEqual({
      setMenu: 399,
      discountPercent: 20,
      perHead: 319,
      total: 319 * 18,
      isOffPeak: true,
    });
  });

  it("picks the menu that fits at peak time", () => {
    const quote = quoteFor(restaurant("r01"), 18, 350, SATURDAY, "20:30");
    expect(quote.setMenu).toBe(299);
    expect(quote.perHead).toBe(299);
    expect(quote.isOffPeak).toBe(false);
  });

  it("falls back to the cheapest menu when nothing fits", () => {
    // Tokyo Tiffin: ₹499 / ₹699.
    const quote = quoteFor(restaurant("r09"), 6, 300, SATURDAY, "20:30");
    expect(quote.setMenu).toBe(499);
    expect(quote.perHead).toBeGreaterThan(300);
  });
});

describe("freeSeats", () => {
  it("stays within capacity and is busier on weekend evenings", () => {
    const ids = ["r01", "r02", "r04", "r10", "r14", "r20", "r24"];
    let weekendEvening = 0;
    let weekdayAfternoon = 0;
    for (const id of ids) {
      const place = restaurant(id);
      const capacity = place.dineout!.maxGroupSize;
      for (const slot of TIME_SLOTS) {
        const seats = freeSeats(place, SATURDAY, slot);
        expect(seats).toBeGreaterThanOrEqual(0);
        expect(seats).toBeLessThanOrEqual(capacity);
      }
      weekendEvening += freeSeats(place, SATURDAY, "20:30") / capacity;
      weekdayAfternoon += freeSeats(place, MONDAY, "16:00") / capacity;
    }
    expect(weekdayAfternoon).toBeGreaterThan(weekendEvening * 2);
  });

  it("is deterministic", () => {
    expect(freeSeats(restaurant("r10"), MONDAY, "19:30")).toBe(
      freeSeats(restaurant("r10"), MONDAY, "19:30"),
    );
  });
});

describe("rankRestaurants", () => {
  const base = { guests: 20, budgetPerHead: 350, date: MONDAY, slot: "16:00", vegOnly: false };

  it("leaves out places that cannot seat the group", () => {
    const { matches, tooSmallCount } = rankRestaurants(base);
    // Seoul Street (16), Tokyo Tiffin (12) and The Ramen Room (14) are too small for 20.
    expect(tooSmallCount).toBe(3);
    expect(matches).toHaveLength(9);
    expect(matches.every((match) => match.restaurant.dineout!.maxGroupSize >= 20)).toBe(true);
  });

  it("sorts by score, best first", () => {
    const scores = rankRestaurants(base).matches.map((match) => match.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
    expect(scores[0]).toBeLessThanOrEqual(100);
  });

  it("filters to pure veg places", () => {
    const { matches } = rankRestaurants({ ...base, vegOnly: true });
    expect(matches.map((match) => match.restaurant.id).sort()).toEqual(["r04", "r14", "r24"]);
  });

  it("prefers a place that uses the budget well over the cheapest one", () => {
    // Friday 4 pm, ₹400 a head: Cafe Canvas (₹384) should beat Udupi Upahar (₹169).
    const ids = rankRestaurants({
      ...base,
      guests: 18,
      budgetPerHead: 400,
      date: "2026-12-25",
    }).matches.map((match) => match.restaurant.id);
    expect(ids.indexOf("r19")).toBeLessThan(ids.indexOf("r14"));
  });

  it("ranks a slightly over-budget favourite below places that fit", () => {
    // The Ramen Room (4.6★) is ₹9 over a ₹350 budget for 12 people on Monday at 4 pm.
    const { matches } = rankRestaurants({ ...base, guests: 12 });
    expect(matches[0].fitsBudget).toBe(true);
    const ramen = matches.findIndex((match) => match.restaurant.id === "r17");
    const firstFitting = matches.findIndex((match) => match.fitsBudget);
    expect(ramen).toBeGreaterThan(firstFitting);
  });

  it("scores the same place higher off-peak", () => {
    const scoreAt = (date: string, slot: string) =>
      rankRestaurants({ ...base, date, slot }).matches.find(
        (match) => match.restaurant.id === "r01",
      )!.score;
    expect(scoreAt(MONDAY, "16:00")).toBeGreaterThan(scoreAt(SATURDAY, "20:30"));
  });
});

describe("weekHeatmap", () => {
  it("returns 7 days of slots with discounts only on weekday afternoons", () => {
    const grid = weekHeatmap(restaurant("r20"), 10, 400, MONDAY);
    expect(grid).toHaveLength(7);
    expect(grid.every((day) => day.length === TIME_SLOTS.length)).toBe(true);
    expect(grid[0][0].date).toBe(MONDAY);
    expect(grid[6][0].date).toBe("2026-12-27");
    const offPeakCells = grid.flat().filter((cell) => cell.isOffPeak);
    // Monday to Friday × 15:00, 16:00, 17:00.
    expect(offPeakCells).toHaveLength(15);
  });
});

describe("splitBill", () => {
  it("lets the host pay everything", () => {
    expect(splitBill(5742, "Riya", ["Aman"], "host")).toEqual([
      { name: "Riya", amount: 5742, status: "host" },
    ]);
  });

  it("splits equally and the host covers the leftover rupees", () => {
    const payments = splitBill(1000, "Riya", ["Aman", "Zoya"], "equal");
    expect(payments.map((payment) => payment.amount)).toEqual([334, 333, 333]);
    expect(payments.reduce((sum, payment) => sum + payment.amount, 0)).toBe(1000);
    expect(payments.slice(1).every((payment) => payment.status === "requested")).toBe(true);
  });
});

describe("guestNamesFor", () => {
  it("uses voters first, skips the host and fills the rest", () => {
    const votes = ["Aman", "Riya", "Aman", "Zoya"].map((guest) => ({
      guest,
      restaurantId: "r01",
      at: "",
    }));
    expect(guestNamesFor(votes, "Riya", 5)).toEqual(["Aman", "Zoya", "Friend 3", "Friend 4"]);
  });
});

describe("tallyVotes", () => {
  it("counts shortlisted places only, most votes first", () => {
    const vote = (restaurantId: string) => ({ guest: "x", restaurantId, at: "" });
    const tally = tallyVotes(
      ["r01", "r04", "r20"],
      [vote("r04"), vote("r04"), vote("r01"), vote("r99")],
    );
    expect(tally.map((entry) => [entry.restaurantId, entry.count])).toEqual([
      ["r04", 2],
      ["r01", 1],
      ["r20", 0],
    ]);
    expect(tally[0].share).toBeCloseTo(2 / 3);
  });
});
