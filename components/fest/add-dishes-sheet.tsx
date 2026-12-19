"use client";

import { useId, useState } from "react";
import { Check, Plus, Search } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { VegMark } from "@/components/ui/veg-mark";
import { getBulkRestaurants, getMenu } from "@/lib/data";
import type { OrderLine } from "@/lib/fest/types";
import { formatRupees } from "@/lib/format";

const SERVINGS_PER_TAP = 10;

type AddDishesSheetProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  headcount: number;
  onAdd: (line: OrderLine) => void;
};

export const AddDishesSheet = ({ isOpen, onOpenChange, headcount, onAdd }: AddDishesSheetProps) => {
  const [query, setQuery] = useState("");
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const searchId = useId();
  const normalized = query.trim().toLowerCase();

  const groups = getBulkRestaurants()
    .filter((restaurant) => (restaurant.bulk?.minMeals ?? 0) <= headcount)
    .map((restaurant) => ({
      restaurant,
      items: getMenu(restaurant.id).filter(
        (item) =>
          !normalized ||
          item.name.toLowerCase().includes(normalized) ||
          restaurant.name.toLowerCase().includes(normalized),
      ),
    }))
    .filter((group) => group.items.length > 0);

  const add = (menuItemId: string, serves: number) => {
    onAdd({ menuItemId, quantity: Math.ceil(SERVINGS_PER_TAP / serves) });
    setJustAdded(menuItemId);
    setTimeout(() => setJustAdded((current) => (current === menuItemId ? null : current)), 900);
  };

  return (
    <Sheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Add dishes"
      description={`Restaurants that take orders for ${headcount} guests. Each tap adds about ${SERVINGS_PER_TAP} servings.`}
    >
      <label htmlFor={searchId} className="sr-only">
        Search dishes or restaurants
      </label>
      <div className="sticky top-0 z-10 -mx-1 bg-surface px-1 pb-3">
        <div className="flex h-11 items-center gap-2 rounded-xl bg-surface-muted px-3">
          <Search className="size-4 text-ink-faint" />
          <input
            id={searchId}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Biryani, thali, chai…"
            className="h-full flex-1 bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      {groups.length === 0 && (
        <p className="py-10 text-center text-sm text-ink-muted">No dishes match “{query}”.</p>
      )}

      {groups.map(({ restaurant, items }) => (
        <div key={restaurant.id} className="mb-5">
          <p className="mb-1 text-xs font-bold tracking-wider text-ink-faint uppercase">
            {restaurant.name} · {restaurant.bulk?.bulkDiscount}% bulk off
          </p>
          <ul className="divide-y divide-line">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-2.5">
                <span className="text-2xl" aria-hidden>
                  {item.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-semibold">
                    <VegMark veg={item.veg} /> <span className="truncate">{item.name}</span>
                  </p>
                  <p className="text-xs text-ink-faint">
                    {formatRupees(item.price)} · feeds {item.serves}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => add(item.id, item.serves)}
                  aria-label={`Add ${item.name}`}
                  className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand-ink transition-transform hover:bg-brand hover:text-white active:scale-90"
                >
                  {justAdded === item.id ? (
                    <Check className="size-4" />
                  ) : (
                    <Plus className="size-4" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Sheet>
  );
};
