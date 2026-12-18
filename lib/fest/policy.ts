import { getCampus } from "@/lib/data";
import type { Bill } from "./billing";
import type { FestEvent } from "./types";

/** College spending rule used in the demo: club food spend is capped per guest. */
export const PER_HEAD_CAP = 300;

export type PolicyCheck = { id: string; label: string; passed: boolean; detail: string };

export const runPolicyChecks = (event: FestEvent, bill: Bill): PolicyCheck[] => {
  const venue = getCampus().venues.find((candidate) => candidate.id === event.venueId);
  const perHead = event.headcount > 0 ? Math.round(bill.total / event.headcount) : 0;
  const vegNeeded = Math.round(event.headcount * event.vegShare);

  return [
    {
      id: "budget",
      label: "Within approved budget",
      passed: bill.total <= event.budget,
      detail: `₹${bill.total.toLocaleString("en-IN")} of ₹${event.budget.toLocaleString("en-IN")}`,
    },
    {
      id: "per-head",
      label: `Under ₹${PER_HEAD_CAP} per guest`,
      passed: perHead <= PER_HEAD_CAP,
      detail: `₹${perHead} per guest`,
    },
    {
      id: "everyone-fed",
      label: "Every guest gets a meal",
      passed: bill.servings >= event.headcount,
      detail: `${bill.servings} meals for ${event.headcount} guests`,
    },
    {
      id: "veg",
      label: "Enough veg meals",
      passed: bill.vegServings >= vegNeeded,
      detail: `${bill.vegServings} veg meals, ${vegNeeded} needed`,
    },
    {
      id: "venue",
      label: "Venue can hold the group",
      passed: (venue?.capacity ?? 0) >= event.headcount,
      detail: `${venue?.name ?? "Unknown venue"} seats ${venue?.capacity ?? 0}`,
    },
  ];
};
