/**
 * The only place components should import mock data from.
 * If we ever swap mock data for a real API, only this file changes.
 */
import { CAMPUS } from "./campus";
import { INSTAMART_ITEMS, KITS } from "./instamart";
import { MENU_ITEMS } from "./menus";
import { RESTAURANTS } from "./restaurants";
import type { FoodTag, InstamartItem, Kit, MenuItem, Restaurant } from "./types";

export type * from "./types";
export { FOOD_TAGS } from "./types";

const restaurantById = new Map(RESTAURANTS.map((restaurant) => [restaurant.id, restaurant]));
const restaurantBySlug = new Map(RESTAURANTS.map((restaurant) => [restaurant.slug, restaurant]));
const instamartById = new Map(INSTAMART_ITEMS.map((item) => [item.id, item]));

/* ---------- Restaurants ---------- */

export const getRestaurants = (): Restaurant[] => RESTAURANTS;

export const getRestaurantBySlug = (slug: string): Restaurant | undefined =>
  restaurantBySlug.get(slug);

export const getRestaurantById = (id: string): Restaurant | undefined => restaurantById.get(id);

/** Restaurants that take table bookings, for the Treat Planner. */
export const getDineoutRestaurants = (): Restaurant[] =>
  RESTAURANTS.filter((restaurant) => restaurant.dineout);

/** Restaurants that accept fest-size orders, for the Fest Desk. */
export const getBulkRestaurants = (): Restaurant[] =>
  RESTAURANTS.filter((restaurant) => restaurant.bulk);

/* ---------- Menus ---------- */

export const getMenu = (restaurantId: string): MenuItem[] =>
  MENU_ITEMS.filter((item) => item.restaurantId === restaurantId);

/** Menu grouped by category, in the order categories first appear. */
export const getMenuSections = (restaurantId: string) => {
  const sections = new Map<string, MenuItem[]>();
  for (const item of getMenu(restaurantId)) {
    sections.set(item.category, [...(sections.get(item.category) ?? []), item]);
  }
  return [...sections].map(([title, items]) => ({ title, items }));
};

export const getAllMenuItems = (): MenuItem[] => MENU_ITEMS;

const menuItemById = new Map(MENU_ITEMS.map((item) => [item.id, item]));

export const getMenuItemById = (id: string): MenuItem | undefined => menuItemById.get(id);

export const getBestsellers = (limit = 6): MenuItem[] =>
  MENU_ITEMS.filter((item) => item.isBestseller && item.category !== "Bulk")
    .toSorted((a, b) => a.price - b.price)
    .slice(0, limit);

/* ---------- Instamart ---------- */

export const getInstamartItems = (): InstamartItem[] => INSTAMART_ITEMS;

export const getKits = (): Kit[] => KITS;

export const getKitItems = (kit: Kit): InstamartItem[] =>
  kit.itemIds.flatMap((id) => instamartById.get(id) ?? []);

export const getKitPrice = (kit: Kit): number =>
  getKitItems(kit).reduce((total, item) => total + item.price, 0);

/* ---------- Tag matching (used by Scene-to-Plate) ---------- */

/**
 * How well an item matches the wanted tags. Tags are listed most important first, so the
 * first tag is worth the most: for [japanese, spicy, rice] a spicy ramen beats a spicy rice dish.
 */
export const scoreTags = (itemTags: readonly FoodTag[], wanted: readonly FoodTag[]): number =>
  wanted.reduce(
    (score, tag, index) => (itemTags.includes(tag) ? score + wanted.length - index : score),
    0,
  );

export const findMenuItemsByTags = (wanted: FoodTag[], limit = 8): MenuItem[] =>
  MENU_ITEMS.map((item) => ({ item, score: scoreTags(item.tags, wanted) }))
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score || a.item.price - b.item.price)
    .slice(0, limit)
    .map(({ item }) => item);

export const findKitsByTags = (wanted: FoodTag[], limit = 3): Kit[] =>
  KITS.map((kit) => ({ kit, score: scoreTags(kit.tags, wanted) }))
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ kit }) => kit);

export const getCampus = () => CAMPUS;
