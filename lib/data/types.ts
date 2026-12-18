/**
 * Shared types for all mock data. Every module (Fest Desk, Treat Planner, Scene-to-Plate)
 * reads from these, so keep them stable and add fields rather than renaming them.
 */

/** Flavour and dish tags. Scene-to-Plate matches on these, so keep the list closed. */
export const FOOD_TAGS = [
  "spicy",
  "crispy",
  "cheesy",
  "comfort",
  "sweet",
  "fried",
  "noodles",
  "rice",
  "soup",
  "street-food",
  "late-night",
  "shareable",
  "healthy",
  "korean",
  "japanese",
  "chinese",
  "north-indian",
  "south-indian",
  "italian",
  "american",
  "tibetan",
  "drink",
  "dessert",
  "breakfast",
  "party",
] as const;

export type FoodTag = (typeof FOOD_TAGS)[number];

export type Cuisine =
  | "Biryani"
  | "North Indian"
  | "South Indian"
  | "Chinese"
  | "Korean"
  | "Japanese"
  | "Tibetan"
  | "Pizza"
  | "Burgers"
  | "Rolls"
  | "Street Food"
  | "Cafe"
  | "Desserts"
  | "Beverages"
  | "Healthy"
  | "Thali";

export type DineoutInfo = {
  /** Largest group the restaurant can seat together. */
  maxGroupSize: number;
  /** Average cost per person for a standard meal, in rupees. */
  costPerHead: number;
  /** Discount in percent for weekday 3 to 6 pm bookings. */
  offPeakDiscount: number;
  /** Fixed-price party menus per head, in rupees. */
  setMenus: number[];
};

export type BulkInfo = {
  /** Most meals the kitchen can send in one 30-minute wave. */
  mealsPerWave: number;
  /** Smallest bulk order accepted. */
  minMeals: number;
  /** Discount in percent applied to bulk orders. */
  bulkDiscount: number;
};

export type Restaurant = {
  id: string;
  slug: string;
  name: string;
  cuisines: Cuisine[];
  tags: FoodTag[];
  rating: number;
  ratingCount: number;
  etaMin: number;
  distanceKm: number;
  priceForTwo: number;
  area: string;
  pureVeg: boolean;
  emoji: string;
  gradient: string;
  offer?: string;
  isStudentFavourite?: boolean;
  /** Open past midnight. */
  isLateNight?: boolean;
  dineout?: DineoutInfo;
  bulk?: BulkInfo;
};

export type MenuItem = {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  veg: boolean;
  emoji: string;
  category: string;
  tags: FoodTag[];
  /** People one unit feeds. Used by the Fest Desk budget optimizer. */
  serves: number;
  isBestseller?: boolean;
};

export type InstamartCategory =
  | "Instant Noodles"
  | "Sauces"
  | "Dairy"
  | "Eggs & Meat"
  | "Vegetables"
  | "Snacks"
  | "Beverages"
  | "Frozen"
  | "Sweets";

export type InstamartItem = {
  id: string;
  name: string;
  unit: string;
  price: number;
  veg: boolean;
  emoji: string;
  category: InstamartCategory;
  tags: FoodTag[];
};

export type Kit = {
  id: string;
  name: string;
  description: string;
  emoji: string;
  gradient: string;
  itemIds: string[];
  serves: number;
  prepMinutes: number;
  tags: FoodTag[];
};

export type Venue = {
  id: string;
  name: string;
  kind: "auditorium" | "ground" | "hostel" | "academic" | "canteen";
  capacity: number;
};

export type Campus = {
  id: string;
  name: string;
  city: string;
  students: number;
  venues: Venue[];
  clubs: string[];
};
