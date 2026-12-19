"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SectionHeader } from "@/components/ui/section-header";
import { Chip } from "@/components/ui/chip";
import { RestaurantCard } from "@/components/restaurant/restaurant-card";
import type { Restaurant } from "@/lib/data";

const FILTERS = [
  { id: "rating", label: "Ratings 4.3+", test: (r: Restaurant) => r.rating >= 4.3 },
  { id: "fast", label: "Under 20 min", test: (r: Restaurant) => r.etaMin <= 20 },
  { id: "veg", label: "Pure veg", test: (r: Restaurant) => r.pureVeg },
  { id: "late", label: "Open late", test: (r: Restaurant) => Boolean(r.isLateNight) },
  { id: "offers", label: "Offers", test: (r: Restaurant) => Boolean(r.offer) },
  { id: "budget", label: "Under ₹300 for two", test: (r: Restaurant) => r.priceForTwo < 300 },
  {
    id: "favourite",
    label: "Student favourites",
    test: (r: Restaurant) => Boolean(r.isStudentFavourite),
  },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

type RestaurantGridProps = {
  restaurants: Restaurant[];
  campusName: string;
};

export const RestaurantGrid = ({ restaurants, campusName }: RestaurantGridProps) => {
  const [activeFilters, setActiveFilters] = useState<FilterId[]>([]);

  const toggleFilter = (id: FilterId) =>
    setActiveFilters((current) =>
      current.includes(id) ? current.filter((filterId) => filterId !== id) : [...current, id],
    );

  const visibleRestaurants = restaurants.filter((restaurant) =>
    FILTERS.every((filter) => !activeFilters.includes(filter.id) || filter.test(restaurant)),
  );

  return (
    <section>
      <SectionHeader
        title={`${restaurants.length} restaurants near ${campusName}`}
        subtitle={
          activeFilters.length > 0 ? `${visibleRestaurants.length} match your filters` : undefined
        }
      />
      <div className="-mx-4 mb-6 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {FILTERS.map((filter) => (
          <Chip
            key={filter.id}
            isActive={activeFilters.includes(filter.id)}
            onClick={() => toggleFilter(filter.id)}
          >
            {filter.label}
          </Chip>
        ))}
      </div>

      <motion.div layout className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {visibleRestaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </AnimatePresence>
      </motion.div>

      {visibleRestaurants.length === 0 && (
        <div className="rounded-card bg-surface-muted py-12 text-center">
          <p className="font-bold">No restaurants match all these filters</p>
          <button
            type="button"
            onClick={() => setActiveFilters([])}
            className="mt-2 text-sm font-bold text-brand-ink"
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
};
