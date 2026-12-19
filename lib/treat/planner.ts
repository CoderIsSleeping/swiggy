import { getDineoutRestaurants } from "@/lib/data";
import type { Restaurant } from "@/lib/data";

/**
 * Treat Planner maths: what a table costs, when it is free, and which places suit the group.
 * Everything here is pure and deterministic so the demo and the tests always agree.
 */

export const TIME_SLOTS = [
  "12:30",
  "13:30",
  "15:00",
  "16:00",
  "17:00",
  "19:30",
  "20:30",
  "21:30",
] as const;

/** Weekdays 3 pm to 6 pm: restaurants are empty, so Dineout gives a discount. */
const OFF_PEAK_START_HOUR = 15;
const OFF_PEAK_END_HOUR = 18;

export const MAX_SHORTLIST = 3;

const weekdayOf = (date: string) => new Date(`${date}T00:00:00`).getDay();
const hourOf = (slot: string) => Number(slot.split(":")[0]);
const isWeekend = (weekday: number) => weekday === 0 || weekday === 6;

export const isOffPeak = (date: string, slot: string) => {
  const hour = hourOf(slot);
  return !isWeekend(weekdayOf(date)) && hour >= OFF_PEAK_START_HOUR && hour < OFF_PEAK_END_HOUR;
};

export type Quote = {
  setMenu: number;
  discountPercent: number;
  perHead: number;
  total: number;
  isOffPeak: boolean;
};

/**
 * Picks the richest set menu that still fits the per-head budget after any off-peak discount.
 * If none fits, quotes the cheapest one so the host sees how far over they are.
 */
export const quoteFor = (
  restaurant: Restaurant,
  guests: number,
  budgetPerHead: number,
  date: string,
  slot: string,
): Quote => {
  const dineout = restaurant.dineout;
  if (!dineout) throw new Error(`${restaurant.name} does not take table bookings`);

  const offPeak = isOffPeak(date, slot);
  const discountPercent = offPeak ? dineout.offPeakDiscount : 0;
  const priceAfterDiscount = (menu: number) => Math.round(menu * (1 - discountPercent / 100));
  const menus = [...dineout.setMenus].sort((a, b) => a - b);
  const setMenu = menus.findLast((menu) => priceAfterDiscount(menu) <= budgetPerHead) ?? menus[0];
  const perHead = priceAfterDiscount(setMenu);

  return { setMenu, discountPercent, perHead, total: perHead * guests, isOffPeak: offPeak };
};

/** Small stable hash so mock availability is the same on every device and in tests. */
const hash = (text: string) => {
  let value = 2166136261;
  for (const char of text) {
    value ^= char.charCodeAt(0);
    value = Math.imul(value, 16777619);
  }
  return (value >>> 0) / 4294967295;
};

/**
 * Mock free seats for a restaurant at a weekday and slot. Weekend evenings and weekday
 * lunch are busy; off-peak afternoons are mostly empty.
 */
export const freeSeats = (restaurant: Restaurant, date: string, slot: string) => {
  const capacity = restaurant.dineout?.maxGroupSize ?? 0;
  const weekday = weekdayOf(date);
  const hour = hourOf(slot);
  const isEvening = hour >= 19;
  const isLunch = hour < 15;

  let busy = 0.25;
  if (isEvening) busy = isWeekend(weekday) ? 0.75 : weekday === 5 ? 0.65 : 0.5;
  else if (isLunch) busy = isWeekend(weekday) ? 0.6 : 0.45;
  else if (isWeekend(weekday)) busy = 0.4;

  const noise = hash(`${restaurant.id}-${weekday}-${slot}`) * 0.5 - 0.25;
  const occupied = Math.min(1, Math.max(0, busy + noise));
  return Math.round(capacity * (1 - occupied));
};

export type Match = {
  restaurant: Restaurant;
  quote: Quote;
  /** 0 to 100, shown as "match %". */
  score: number;
  fitsBudget: boolean;
  hasSeats: boolean;
  reasons: string[];
};

export type RankInput = {
  guests: number;
  budgetPerHead: number;
  date: string;
  slot: string;
  vegOnly: boolean;
};

const WEIGHTS = { budget: 0.45, rating: 0.25, seats: 0.2, offPeak: 0.1 };
const MIN_FIT_UNDER_BUDGET = 0.7;
/** Even ₹1 over a fixed budget is a real problem, so over-budget places start at half marks. */
const MAX_FIT_OVER_BUDGET = 0.5;

export const rankRestaurants = ({ guests, budgetPerHead, date, slot, vegOnly }: RankInput) => {
  const candidates = getDineoutRestaurants().filter((restaurant) => !vegOnly || restaurant.pureVeg);
  const tooSmall = candidates.filter(
    (restaurant) => (restaurant.dineout?.maxGroupSize ?? 0) < guests,
  );

  const matches: Match[] = candidates
    .filter((restaurant) => !tooSmall.includes(restaurant))
    .map((restaurant) => {
      const quote = quoteFor(restaurant, guests, budgetPerHead, date, slot);
      const fitsBudget = quote.perHead <= budgetPerHead;
      const hasSeats = freeSeats(restaurant, date, slot) >= guests;
      const overBy = (quote.perHead - budgetPerHead) / budgetPerHead;
      // Under budget is good, but a place that uses the budget well beats the cheapest one:
      // a host who set ₹400 a head wants a nicer evening than a ₹150 thali.
      const budgetFit = fitsBudget
        ? MIN_FIT_UNDER_BUDGET + (1 - MIN_FIT_UNDER_BUDGET) * (quote.perHead / budgetPerHead)
        : Math.max(0, MAX_FIT_OVER_BUDGET - overBy * 3);
      const ratingFit = Math.min(1, Math.max(0, (restaurant.rating - 3.5) / 1.5));

      const reasons: string[] = [];
      if (fitsBudget) reasons.push(`₹${quote.setMenu} set menu fits your budget`);
      else reasons.push(`₹${quote.perHead - budgetPerHead} over budget per head`);
      if (quote.isOffPeak) reasons.push(`${quote.discountPercent}% off-peak discount`);
      reasons.push(hasSeats ? `Table for ${guests} free` : "Busy at this time");

      const score = Math.round(
        100 *
          (WEIGHTS.budget * budgetFit +
            WEIGHTS.rating * ratingFit +
            WEIGHTS.seats * (hasSeats ? 1 : 0) +
            WEIGHTS.offPeak * (quote.isOffPeak ? 1 : 0)),
      );
      return { restaurant, quote, score, fitsBudget, hasSeats, reasons };
    })
    .sort((a, b) => b.score - a.score || a.quote.perHead - b.quote.perHead);

  return { matches, tooSmallCount: tooSmall.length };
};

export type HeatCell = {
  date: string;
  slot: string;
  perHead: number;
  freeSeats: number;
  hasRoom: boolean;
  isOffPeak: boolean;
};

const addDays = (date: string, days: number) => {
  const next = new Date(`${date}T00:00:00`);
  next.setDate(next.getDate() + days);
  const month = String(next.getMonth() + 1).padStart(2, "0");
  const day = String(next.getDate()).padStart(2, "0");
  return `${next.getFullYear()}-${month}-${day}`;
};

/** A 7-day × slot grid of price and free seats, for the "when is it cheapest" heatmap. */
export const weekHeatmap = (
  restaurant: Restaurant,
  guests: number,
  budgetPerHead: number,
  startDate: string,
): HeatCell[][] =>
  Array.from({ length: 7 }, (_, offset) => {
    const date = addDays(startDate, offset);
    return TIME_SLOTS.map((slot) => {
      const seats = freeSeats(restaurant, date, slot);
      return {
        date,
        slot,
        perHead: quoteFor(restaurant, guests, budgetPerHead, date, slot).perHead,
        freeSeats: seats,
        hasRoom: seats >= guests,
        isOffPeak: isOffPeak(date, slot),
      };
    });
  });

export { addDays };
