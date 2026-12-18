/**
 * Mock data for the home page (Milestone 2).
 * Restaurants, menus and Instamart data live in lib/data (Milestone 3).
 * All names, prices and ratings are made up.
 */

export type Category = { id: string; label: string; emoji: string; tint: string };

export type CampusOffer = { id: string; title: string; detail: string; tone: string };

export const CATEGORIES: Category[] = [
  { id: "biryani", label: "Biryani", emoji: "🍛", tint: "bg-amber-100" },
  { id: "pizza", label: "Pizza", emoji: "🍕", tint: "bg-red-100" },
  { id: "burger", label: "Burgers", emoji: "🍔", tint: "bg-yellow-100" },
  { id: "noodles", label: "Noodles", emoji: "🍜", tint: "bg-orange-100" },
  { id: "chicken", label: "Fried Chicken", emoji: "🍗", tint: "bg-rose-100" },
  { id: "dosa", label: "Dosa", emoji: "🥞", tint: "bg-lime-100" },
  { id: "momos", label: "Momos", emoji: "🥟", tint: "bg-sky-100" },
  { id: "rolls", label: "Rolls", emoji: "🌯", tint: "bg-emerald-100" },
  { id: "chai", label: "Chai", emoji: "☕", tint: "bg-stone-200" },
  { id: "dessert", label: "Desserts", emoji: "🍨", tint: "bg-pink-100" },
  { id: "thali", label: "Thali", emoji: "🍱", tint: "bg-teal-100" },
  { id: "shake", label: "Shakes", emoji: "🥤", tint: "bg-violet-100" },
];

export const CAMPUS_OFFERS: CampusOffer[] = [
  {
    id: "o-fest",
    title: "Fest orders 100+ meals",
    detail: "Flat 12% off + free delivery waves",
    tone: "from-[#ff5200] to-[#ff8a3d]",
  },
  {
    id: "o-offpeak",
    title: "Off-peak treats, 3 to 6 pm",
    detail: "Up to 25% off on Dineout tables",
    tone: "from-[#7b2ff7] to-[#c86dd7]",
  },
  {
    id: "o-kit",
    title: "K-drama night kits",
    detail: "Ramen + cheese + toppings from ₹199",
    tone: "from-[#0f9d76] to-[#2bc4a0]",
  },
  {
    id: "o-exam",
    title: "Exam week fuel",
    detail: "Free chai with orders after 11 pm",
    tone: "from-[#1f2937] to-[#4b5563]",
  },
];
