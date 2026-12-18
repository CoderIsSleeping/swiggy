import { CampusSwitchboard } from "@/components/home/campus-switchboard";
import { CategoryRow } from "@/components/home/category-row";
import { OffersRow } from "@/components/home/offers-row";
import { QuickBites } from "@/components/home/quick-bites";
import { RestaurantGrid } from "@/components/home/restaurant-grid";

export default function HomePage() {
  return (
    <>
      <CampusSwitchboard />
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-4 pb-16 sm:px-6">
        <CategoryRow />
        <OffersRow />
        <QuickBites />
        <RestaurantGrid />
      </div>
    </>
  );
}
