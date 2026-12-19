"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Clock, GraduationCap, Moon } from "lucide-react";
import { RatingBadge } from "@/components/ui/rating-badge";
import type { Restaurant } from "@/lib/data";
import { cn } from "@/lib/cn";

export const RestaurantCard = ({ restaurant }: { restaurant: Restaurant }) => (
  <motion.article
    layout
    initial={{ opacity: 0, scale: 0.92 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.92 }}
    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
  >
    <Link href={`/restaurant/${restaurant.slug}`} className="group block">
      <div
        className={cn(
          "relative aspect-[4/3] overflow-hidden rounded-card bg-gradient-to-br shadow-card transition-transform duration-300 group-hover:scale-[0.97] group-active:scale-95",
          restaurant.gradient,
        )}
      >
        <span
          aria-hidden
          className="absolute inset-0 grid place-items-center text-7xl transition-transform duration-500 group-hover:scale-110 sm:text-8xl"
        >
          {restaurant.emoji}
        </span>
        <div className="absolute top-3 left-3 flex flex-wrap gap-1">
          {restaurant.isStudentFavourite && (
            <span className="inline-flex items-center gap-1 rounded-pill bg-white/90 px-2 py-0.5 text-[11px] font-bold text-ink">
              <GraduationCap className="size-3 text-brand-ink" /> Student fave
            </span>
          )}
          {restaurant.isLateNight && (
            <span className="inline-flex items-center gap-1 rounded-pill bg-ink/75 px-2 py-0.5 text-[11px] font-bold text-white">
              <Moon className="size-3" /> Open late
            </span>
          )}
        </div>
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
          <RatingBadge rating={restaurant.rating} />
          <span className="text-ink-faint">•</span>
          <Clock className="size-3.5 text-ink-faint" />
          {restaurant.etaMin} mins
        </p>
        <p className="truncate text-sm text-ink-muted">{restaurant.cuisines.join(", ")}</p>
        <p className="truncate text-sm text-ink-muted">{restaurant.area}</p>
      </div>
    </Link>
  </motion.article>
);
