import { CampusSwitchboard } from "@/components/home/campus-switchboard";
import { CategoryRow } from "@/components/home/category-row";
import { OffersRow } from "@/components/home/offers-row";
import { QuickBites } from "@/components/home/quick-bites";
import { RestaurantGrid } from "@/components/home/restaurant-grid";
import { KitsRow } from "@/components/home/kits-row";
import {
  getBestsellers,
  getCampus,
  getKitItems,
  getKitPrice,
  getKits,
  getRestaurantById,
  getRestaurants,
} from "@/lib/data";

export default function HomePage() {
  const quickBites = getBestsellers(6).map((item) => ({
    item,
    restaurantName: getRestaurantById(item.restaurantId)?.name ?? "",
  }));

  const kits = getKits().map((kit) => ({
    kit,
    price: getKitPrice(kit),
    itemCount: getKitItems(kit).length,
    veg: getKitItems(kit).every((item) => item.veg),
  }));

  return (
    <>
      <CampusSwitchboard />
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-4 pb-16 sm:px-6">
        <CategoryRow />
        <OffersRow />
        <QuickBites items={quickBites} />
        <KitsRow kits={kits} />
        <RestaurantGrid restaurants={getRestaurants()} campusName={getCampus().name} />
      </div>
    </>
  );
}
