import { getMenuItemById, getRestaurantById, type MenuItem, type Restaurant } from "@/lib/data";
import type { OrderLine } from "./types";

export const GST_RATE = 0.05;

export type BillLine = {
  item: MenuItem;
  restaurant: Restaurant;
  quantity: number;
  servings: number;
  gross: number;
  discount: number;
};

export type Bill = {
  lines: BillLine[];
  gross: number;
  discount: number;
  taxable: number;
  gst: number;
  total: number;
  servings: number;
  vegServings: number;
};

export const resolveLines = (lines: OrderLine[]): BillLine[] =>
  lines.flatMap(({ menuItemId, quantity }) => {
    const item = getMenuItemById(menuItemId);
    const restaurant = item && getRestaurantById(item.restaurantId);
    if (!item || !restaurant || quantity <= 0) return [];
    const gross = item.price * quantity;
    const discountRate = (restaurant.bulk?.bulkDiscount ?? 0) / 100;
    return [
      {
        item,
        restaurant,
        quantity,
        servings: item.serves * quantity,
        gross,
        discount: Math.round(gross * discountRate),
      },
    ];
  });

/** Bulk discount per restaurant, then 5% GST on the discounted amount. Rupees, rounded. */
export const computeBill = (lines: OrderLine[]): Bill => {
  const billLines = resolveLines(lines);
  const gross = billLines.reduce((sum, line) => sum + line.gross, 0);
  const discount = billLines.reduce((sum, line) => sum + line.discount, 0);
  const taxable = gross - discount;
  const gst = Math.round(taxable * GST_RATE);
  const mainLines = billLines.filter((line) => isMainCourse(line.item));
  return {
    lines: billLines,
    gross,
    discount,
    taxable,
    gst,
    total: taxable + gst,
    servings: mainLines.reduce((sum, line) => sum + line.servings, 0),
    vegServings: mainLines
      .filter((line) => line.item.veg)
      .reduce((sum, line) => sum + line.servings, 0),
  };
};

const EXTRA_TAGS = ["drink", "dessert"] as const;

/** A dish counts as a main course unless it is a drink or a dessert. */
export const isMainCourse = (item: MenuItem) =>
  !item.tags.some((tag) => (EXTRA_TAGS as readonly string[]).includes(tag));
