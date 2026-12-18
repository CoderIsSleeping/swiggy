"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Clock, GraduationCap, Star } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { Chip } from "@/components/ui/chip";
import { RESTAURANTS, type RestaurantPreview } from "@/lib/data/home";
import { cn } from "@/lib/cn";

const FILTERS = [
  { id: "rating", label: "Ratings 4.3+", test: (r: RestaurantPreview) => r.rating >= 4.3 },
  { id: "fast", label: "Under 20 min", test: (r: RestaurantPreview) => r.etaMin <= 20 },
  { id: "offers", label: "Offers", test: (r: RestaurantPreview) => Boolean(r.offer) },
  {
    id: "favourite",
    label: "Student favourites",
    test: (r: RestaurantPreview) => Boolean(r.isStudentFavourite),
  },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

export const RestaurantGrid = () => {
  const [activeFilters, setActiveFilters] = useState<FilterId[]>([]);

  const toggleFilter = (id: FilterId) =>
    setActiveFilters((current) =>
      current.includes(id) ? current.filter((filterId) => filterId !== id) : [...current, id],
    );

  const visibleRestaurants = RESTAURANTS.filter((restaurant) =>
    FILTERS.every((filter) => !activeFilters.includes(filter.id) || filter.test(restaurant)),
  );

  return (
    <section>
      <SectionHeader title="Restaurants near North Campus" />
      <div className="-mx-4 mb-6 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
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
            className="mt-2 text-sm font-bold text-brand"
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
};

const RestaurantCard = ({ restaurant }: { restaurant: RestaurantPreview }) => (
  <motion.article
    layout
    initial={{ opacity: 0, scale: 0.92 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.92 }}
    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    className="group cursor-pointer"
  >
    <div
      className={cn(
        "relative aspect-[4/3] overflow-hidden rounded-card bg-gradient-to-br shadow-card transition-transform duration-300 group-hover:scale-[0.97]",
        restaurant.gradient,
      )}
    >
      <span
        aria-hidden
        className="absolute inset-0 grid place-items-center text-7xl transition-transform duration-500 group-hover:scale-110 sm:text-8xl"
      >
        {restaurant.emoji}
      </span>
      {restaurant.isStudentFavourite && (
        <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-pill bg-white/90 px-2 py-0.5 text-[11px] font-bold text-ink">
          <GraduationCap className="size-3 text-brand" /> Student fave
        </span>
      )}
      {restaurant.offer && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pt-8 pb-2">
          <p className="text-base leading-tight font-extrabold text-white sm:text-lg">
            {restaurant.offer}
          </p>
        </div>
      )}
    </div>
    <div className="mt-3 px-1">
      <h3 className="truncate text-base font-extrabold sm:text-lg">{restaurant.name}</h3>
      <p className="flex items-center gap-1.5 text-sm font-semibold">
        <span className="grid size-4.5 place-items-center rounded-full bg-veg">
          <Star className="size-2.5 fill-white text-white" />
        </span>
        {restaurant.rating}
        <span className="text-ink-faint">•</span>
        <Clock className="size-3.5 text-ink-faint" />
        {restaurant.etaMin} mins
      </p>
      <p className="truncate text-sm text-ink-muted">{restaurant.cuisines.join(", ")}</p>
      <p className="truncate text-sm text-ink-muted">{restaurant.area}</p>
    </div>
  </motion.article>
);
