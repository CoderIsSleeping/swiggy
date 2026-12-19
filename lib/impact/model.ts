/**
 * Illustrative business model for the pitch. Every number here is an assumption, not data:
 * the page labels them that way and lists them, so judges can see exactly what drives the
 * totals. Change an assumption in ASSUMPTIONS and the dashboard follows.
 */

export type ImpactInputs = {
  campuses: number;
  studentsPerCampus: number;
  /** Share of students who use Swiggy Campus at least once a month, 0 to 1. */
  adoption: number;
};

export const ASSUMPTIONS = {
  festOrdersPerCampusMonth: 6,
  festOrderValue: 25_000,
  treatsPerActiveStudentMonth: 0.05,
  guestsPerTreat: 8,
  treatSpendPerHead: 350,
  /** Share of treat seats booked in weekday 3 to 6 pm slots that would otherwise sit empty. */
  offPeakShare: 0.4,
  sceneOrdersPerActiveStudentMonth: 1.5,
  sceneOrderValue: 280,
  kitAttachRate: 0.3,
  kitValue: 420,
  /** Months for a new campus to reach its full adoption. */
  rampMonths: 6,
} as const;

export const DEFAULT_INPUTS: ImpactInputs = {
  campuses: 50,
  studentsPerCampus: 8_000,
  adoption: 0.25,
};

export type ModuleImpact = {
  id: "fest" | "treat" | "scene";
  label: string;
  gmv: number;
  orders: number;
  detail: string;
};

export type ImpactSummary = {
  activeStudents: number;
  modules: ModuleImpact[];
  monthlyGmv: number;
  monthlyOrders: number;
  offPeakSeats: number;
  kitOrders: number;
};

const round = Math.round;

export const computeImpact = (inputs: ImpactInputs): ImpactSummary => {
  const a = ASSUMPTIONS;
  const activeStudents = round(inputs.campuses * inputs.studentsPerCampus * inputs.adoption);

  const festOrders = inputs.campuses * a.festOrdersPerCampusMonth;
  const treats = activeStudents * a.treatsPerActiveStudentMonth;
  const treatSeats = treats * a.guestsPerTreat;
  const sceneOrders = activeStudents * a.sceneOrdersPerActiveStudentMonth;
  const kitOrders = sceneOrders * a.kitAttachRate;

  const modules: ModuleImpact[] = [
    {
      id: "fest",
      label: "Fest Desk",
      gmv: round(festOrders * a.festOrderValue),
      orders: round(festOrders),
      detail: `${a.festOrdersPerCampusMonth} bulk orders a campus, ₹${a.festOrderValue.toLocaleString("en-IN")} each`,
    },
    {
      id: "treat",
      label: "Treat Planner",
      gmv: round(treatSeats * a.treatSpendPerHead),
      orders: round(treats),
      detail: `${a.guestsPerTreat} guests a treat at ₹${a.treatSpendPerHead} a head`,
    },
    {
      id: "scene",
      label: "Scene-to-Plate",
      gmv: round(sceneOrders * a.sceneOrderValue + kitOrders * a.kitValue),
      orders: round(sceneOrders + kitOrders),
      detail: `${Math.round(a.kitAttachRate * 100)}% of orders add an Instamart kit`,
    },
  ];

  return {
    activeStudents,
    modules,
    monthlyGmv: modules.reduce((sum, entry) => sum + entry.gmv, 0),
    monthlyOrders: modules.reduce((sum, entry) => sum + entry.orders, 0),
    offPeakSeats: round(treatSeats * a.offPeakShare),
    kitOrders: round(kitOrders),
  };
};

/**
 * Monthly GMV for the first year when campuses join evenly over the year and each one
 * ramps linearly to full adoption over `rampMonths`.
 */
export const firstYearRamp = (inputs: ImpactInputs): { month: number; gmv: number }[] => {
  const perCampus = computeImpact({ ...inputs, campuses: 1 }).monthlyGmv;
  const joinPerMonth = inputs.campuses / 12;

  return Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    let campusEquivalents = 0;
    for (let joined = 1; joined <= month; joined++) {
      const age = month - joined + 1;
      campusEquivalents += joinPerMonth * Math.min(1, age / ASSUMPTIONS.rampMonths);
    }
    return { month, gmv: round(campusEquivalents * perCampus) };
  });
};

/** ₹1,23,45,678 → "₹1.23 Cr"; ₹4,56,000 → "₹4.56 L". Indian short units for big numbers. */
export const formatRupeesShort = (value: number): string => {
  if (value >= 1e7) return `₹${(value / 1e7).toFixed(value >= 1e9 ? 0 : 2)} Cr`;
  if (value >= 1e5) return `₹${(value / 1e5).toFixed(2)} L`;
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
};

/** 1234567 → "12.3 L"; 45000 → "45,000". */
export const formatCountShort = (value: number): string => {
  if (value >= 1e7) return `${(value / 1e7).toFixed(1)} Cr`;
  if (value >= 1e5) return `${(value / 1e5).toFixed(1)} L`;
  return Math.round(value).toLocaleString("en-IN");
};
