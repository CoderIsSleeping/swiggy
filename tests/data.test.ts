import { describe, expect, it } from "vitest";
import {
  findKitsByTags,
  findMenuItemsByTags,
  getAllMenuItems,
  getBulkRestaurants,
  getDineoutRestaurants,
  getInstamartItems,
  getKitItems,
  getKitPrice,
  getKits,
  getMenu,
  getMenuSections,
  getRestaurantBySlug,
  getRestaurants,
} from "@/lib/data";

const expectUnique = (values: string[]) => expect(new Set(values).size).toBe(values.length);

describe("mock dataset", () => {
  it("has the planned amount of data", () => {
    expect(getRestaurants()).toHaveLength(24);
    expect(getAllMenuItems().length).toBeGreaterThanOrEqual(150);
    expect(getInstamartItems()).toHaveLength(60);
    expect(getKits()).toHaveLength(12);
  });

  it("uses unique ids and slugs", () => {
    expectUnique(getRestaurants().map((r) => r.id));
    expectUnique(getRestaurants().map((r) => r.slug));
    expectUnique(getAllMenuItems().map((m) => m.id));
    expectUnique(getInstamartItems().map((i) => i.id));
    expectUnique(getKits().map((k) => k.id));
  });

  it("gives every restaurant a menu of at least 5 dishes", () => {
    for (const restaurant of getRestaurants()) {
      expect(getMenu(restaurant.id).length, restaurant.name).toBeGreaterThanOrEqual(5);
    }
  });

  it("links every menu item to a real restaurant", () => {
    const restaurantIds = new Set(getRestaurants().map((r) => r.id));
    for (const item of getAllMenuItems()) expect(restaurantIds.has(item.restaurantId)).toBe(true);
  });

  it("keeps pure-veg restaurants free of non-veg dishes", () => {
    for (const restaurant of getRestaurants().filter((r) => r.pureVeg)) {
      expect(
        getMenu(restaurant.id).every((item) => item.veg),
        restaurant.name,
      ).toBe(true);
    }
  });

  it("builds every kit from real Instamart items", () => {
    for (const kit of getKits()) {
      expect(getKitItems(kit)).toHaveLength(kit.itemIds.length);
      expect(getKitPrice(kit)).toBeGreaterThan(0);
    }
  });

  it("has enough restaurants for Fest Desk and Treat Planner", () => {
    expect(getBulkRestaurants().length).toBeGreaterThanOrEqual(10);
    expect(getDineoutRestaurants().length).toBeGreaterThanOrEqual(8);
  });

  it("finds restaurants by slug and groups menus by category", () => {
    const restaurant = getRestaurantBySlug("seoul-street");
    expect(restaurant?.name).toBe("Seoul Street");
    const sections = getMenuSections(restaurant!.id);
    expect(sections.flatMap((s) => s.items)).toHaveLength(getMenu(restaurant!.id).length);
  });

  it("matches Korean spicy cravings to Korean food and kits", () => {
    const dishes = findMenuItemsByTags(["korean", "spicy", "noodles"]);
    expect(dishes[0].tags).toEqual(expect.arrayContaining(["korean", "spicy", "noodles"]));
    expect(findKitsByTags(["korean", "spicy", "noodles"])[0].id).toBe("kit01");
  });
});
