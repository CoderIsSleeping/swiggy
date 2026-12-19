import { describe, expect, it } from "vitest";
import {
  ASSUMPTIONS,
  DEFAULT_INPUTS,
  computeImpact,
  firstYearRamp,
  formatCountShort,
  formatRupeesShort,
} from "@/lib/impact/model";

describe("computeImpact", () => {
  it("works out the default 50-campus case by hand", () => {
    const impact = computeImpact(DEFAULT_INPUTS);
    // 50 campuses × 8,000 students × 25% = 1,00,000 active students.
    expect(impact.activeStudents).toBe(100_000);
    // Fest: 50 × 6 orders × ₹25,000 = ₹75,00,000.
    expect(impact.modules[0].gmv).toBe(7_500_000);
    // Treats: 1,00,000 × 0.05 = 5,000 treats × 8 guests × ₹350 = ₹1,40,00,000.
    expect(impact.modules[1].gmv).toBe(14_000_000);
    // Scene: 1,50,000 orders × ₹280 + 45,000 kits × ₹420 = ₹6,09,00,000.
    expect(impact.modules[2].gmv).toBe(60_900_000);
    expect(impact.monthlyGmv).toBe(7_500_000 + 14_000_000 + 60_900_000);
    expect(impact.offPeakSeats).toBe(16_000);
    expect(impact.kitOrders).toBe(45_000);
  });

  it("is zero with no adoption except fest orders, which are per campus", () => {
    const impact = computeImpact({ ...DEFAULT_INPUTS, adoption: 0 });
    expect(impact.activeStudents).toBe(0);
    expect(impact.modules[1].gmv).toBe(0);
    expect(impact.modules[2].gmv).toBe(0);
    expect(impact.modules[0].gmv).toBeGreaterThan(0);
  });

  it("scales linearly with campuses", () => {
    const one = computeImpact({ ...DEFAULT_INPUTS, campuses: 1 }).monthlyGmv;
    const ten = computeImpact({ ...DEFAULT_INPUTS, campuses: 10 }).monthlyGmv;
    expect(ten).toBeCloseTo(one * 10, -2);
  });
});

describe("firstYearRamp", () => {
  it("grows every month and stays below the full run rate", () => {
    const ramp = firstYearRamp(DEFAULT_INPUTS);
    expect(ramp).toHaveLength(12);
    for (let index = 1; index < ramp.length; index++) {
      expect(ramp[index].gmv).toBeGreaterThan(ramp[index - 1].gmv);
    }
    expect(ramp[11].gmv).toBeLessThan(computeImpact(DEFAULT_INPUTS).monthlyGmv);
  });

  it("only reaches the full run rate if every campus has had time to ramp", () => {
    // In month 12 the campuses that joined in the last few months are still ramping.
    const lastMonthShare =
      firstYearRamp(DEFAULT_INPUTS)[11].gmv / computeImpact(DEFAULT_INPUTS).monthlyGmv;
    expect(lastMonthShare).toBeGreaterThan(0.6);
    expect(lastMonthShare).toBeLessThan(1);
    expect(ASSUMPTIONS.rampMonths).toBeGreaterThan(1);
  });
});

describe("short formats", () => {
  it("uses lakh and crore", () => {
    expect(formatRupeesShort(82_400_000)).toBe("₹8.24 Cr");
    expect(formatRupeesShort(456_000)).toBe("₹4.56 L");
    expect(formatRupeesShort(9_999)).toBe("₹9,999");
    expect(formatCountShort(1_234_567)).toBe("12.3 L");
    expect(formatCountShort(45_000)).toBe("45,000");
  });
});

describe("campus pulse", () => {
  it("gives the same event for the same index and covers every module", async () => {
    const { pulseEventAt } = await import("@/lib/pulse");
    expect(pulseEventAt(5)).toEqual(pulseEventAt(5));
    const kinds = new Set(Array.from({ length: 14 }, (_, index) => pulseEventAt(index).kind));
    expect([...kinds].sort()).toEqual(["fest", "instamart", "scene", "treat"]);
    for (let index = 0; index < 50; index++) {
      expect(pulseEventAt(index).text).not.toMatch(/undefined|NaN/);
    }
  });
});
