import { RestaurantSkeleton } from "@/components/restaurant/restaurant-skeleton";

/** Shown the instant a restaurant is tapped, before its page arrives. */
export default function RestaurantLoading() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-16 sm:px-6">
      <div className="h-5 w-16 rounded bg-surface-muted" />
      <RestaurantSkeleton />
    </div>
  );
}
