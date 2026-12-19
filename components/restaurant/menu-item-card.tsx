"use client";

import { Star } from "lucide-react";
import { VegMark } from "@/components/ui/veg-mark";
import { AddButton } from "@/components/ui/add-button";
import type { MenuItem } from "@/lib/data";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/cn";

type MenuItemCardProps = {
  item: MenuItem;
  restaurantName: string;
  /** "card" is a boxed tile (home page). "row" is a divided list row (restaurant menu). */
  variant?: "card" | "row";
  showRestaurant?: boolean;
};

export const MenuItemCard = ({
  item,
  restaurantName,
  variant = "row",
  showRestaurant = false,
}: MenuItemCardProps) => (
  <article
    className={cn(
      "flex items-center gap-4",
      variant === "card" ? "rounded-card bg-surface p-4 ring-1 ring-line" : "py-6",
    )}
  >
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2">
        <VegMark veg={item.veg} />
        {item.isBestseller && (
          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-brand-ink">
            <Star className="size-3 fill-brand" /> Bestseller
          </span>
        )}
      </div>
      <h3 className={cn("mt-1.5 font-bold", variant === "card" ? "truncate" : "text-lg")}>
        {item.name}
      </h3>
      <p className="text-sm font-semibold tabular-nums">
        {formatRupees(item.price)}
        {item.serves > 1 && (
          <span className="ml-2 font-medium text-ink-faint">serves {item.serves}</span>
        )}
      </p>
      {showRestaurant ? (
        <p className="mt-1 truncate text-xs text-ink-faint">{restaurantName}</p>
      ) : (
        <p className="mt-2 line-clamp-2 text-sm text-ink-muted">{item.description}</p>
      )}
    </div>
    <div className="relative flex shrink-0 flex-col items-center">
      <span
        aria-hidden
        className={cn(
          "grid place-items-center rounded-2xl bg-surface-warm",
          variant === "card" ? "size-24 text-5xl" : "size-28 text-6xl sm:size-32",
        )}
      >
        {item.emoji}
      </span>
      <AddButton
        item={{
          id: item.id,
          name: item.name,
          price: item.price,
          veg: item.veg,
          emoji: item.emoji,
          source: restaurantName,
        }}
        className="-mt-5 h-9 w-24"
      />
    </div>
  </article>
);
