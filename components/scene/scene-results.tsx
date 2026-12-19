"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Check, ShoppingBag, Sparkles, Zap } from "lucide-react";
import { MenuItemCard } from "@/components/restaurant/menu-item-card";
import { KitCard } from "@/components/instamart/kit-card";
import {
  findKitsByTags,
  findMenuItemsByTags,
  getKitItems,
  getKitPrice,
  getRestaurantById,
} from "@/lib/data";
import type { SceneResponse } from "@/lib/scene/types";
import { useCart } from "@/lib/store/cart";
import { formatRupees } from "@/lib/format";

const DISH_LIMIT = 8;
const KIT_LIMIT = 3;

const FALLBACK_NOTES: Record<NonNullable<SceneResponse["fallbackReason"]>, string> = {
  "no-key": "Instant offline match. Add a Gemini key to read any scene.",
  timeout: "Gemini was slow, so we matched it offline.",
  error: "Gemini was unavailable, so we matched it offline.",
};

export const SceneResults = ({ reading, query }: { reading: SceneResponse; query: string }) => {
  const add = useCart((state) => state.add);
  const setOpen = useCart((state) => state.setOpen);
  const [isComboAdded, setIsComboAdded] = useState(false);

  const dishes = findMenuItemsByTags(reading.tags, DISH_LIMIT);
  const kits = findKitsByTags(reading.tags, KIT_LIMIT).map((kit) => {
    const items = getKitItems(kit);
    return {
      kit,
      price: getKitPrice(kit),
      itemCount: items.length,
      veg: items.every((item) => item.veg),
      items: items.map((item) => item.name),
    };
  });
  const topDish = dishes[0];
  const topKit = kits[0];
  const comboTotal = (topDish?.price ?? 0) + (topKit?.price ?? 0);

  const addCombo = () => {
    if (topDish) {
      add({
        id: topDish.id,
        name: topDish.name,
        price: topDish.price,
        veg: topDish.veg,
        emoji: topDish.emoji,
        source: getRestaurantById(topDish.restaurantId)?.name ?? "Restaurant",
      });
    }
    if (topKit) {
      add({
        id: topKit.kit.id,
        name: topKit.kit.name,
        price: topKit.price,
        veg: topKit.veg,
        emoji: topKit.kit.emoji,
        source: "Instamart DIY kit",
      });
    }
    setIsComboAdded(true);
    setOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="py-10"
    >
      <section className="grid grid-cols-1 gap-6 rounded-3xl bg-surface p-6 shadow-card ring-1 ring-line md:grid-cols-[auto_1fr_auto] md:items-center">
        <motion.span
          initial={{ scale: 0.4, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 14 }}
          className="grid size-20 place-items-center rounded-3xl bg-[#0f9d76]/10 text-5xl"
          aria-hidden
        >
          {reading.emoji}
        </motion.span>
        <div className="min-w-0">
          <p className="text-sm text-ink-muted">For “{query}”</p>
          <h2 className="text-2xl font-extrabold tracking-tight">{reading.title}</h2>
          {reading.vibe && <p className="mt-1 text-ink-muted">{reading.vibe}</p>}
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Flavours we matched on">
            {reading.tags.map((tag, index) => (
              <motion.li
                key={tag}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 + index * 0.06 }}
                className="rounded-pill bg-[#0f9d76]/10 px-2.5 py-0.5 text-xs font-bold text-[#0b7d5e]"
              >
                #{tag}
              </motion.li>
            ))}
          </ul>
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-faint">
            {reading.source === "gemini" ? (
              <>
                <Sparkles className="size-3.5 text-[#7b2ff7]" /> Read by Gemini
              </>
            ) : (
              <>
                <Zap className="size-3.5 text-[#f5a623]" />
                {reading.fallbackReason
                  ? FALLBACK_NOTES[reading.fallbackReason]
                  : "Instant offline match"}
              </>
            )}
          </p>
        </div>
        {topDish && topKit && (
          <div data-demo="scene-plate" className="rounded-2xl bg-ink p-4 text-white md:w-64">
            <p className="text-xs font-bold tracking-wider text-white/60 uppercase">
              The whole plate
            </p>
            <p className="mt-1 text-sm">
              {topDish.emoji} {topDish.name}
              <br />+ {topKit.kit.emoji} {topKit.kit.name}
            </p>
            <button
              type="button"
              onClick={addCombo}
              className="mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-strong text-sm font-bold transition-transform active:scale-[0.97]"
            >
              {isComboAdded ? <Check className="size-4" /> : <ShoppingBag className="size-4" />}
              {isComboAdded ? "Added to cart" : `Add both · ${formatRupees(comboTotal)}`}
            </button>
          </div>
        )}
      </section>

      {reading.ideas.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-bold text-ink-muted">Dish ideas:</span>
          {reading.ideas.map((idea) => (
            <span key={idea} className="rounded-pill bg-surface-muted px-3 py-1 font-semibold">
              {idea}
            </span>
          ))}
        </div>
      )}

      <section className="mt-10">
        <h3 className="text-xl font-extrabold tracking-tight">Order it from campus restaurants</h3>
        <p className="text-sm text-ink-muted">Ranked by how well each dish matches the scene</p>
        {dishes.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-surface-muted p-6 text-center text-sm text-ink-muted">
            No dish matches this scene yet. Try another example.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {dishes.map((dish, index) => (
              <motion.div
                key={dish.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
              >
                <MenuItemCard
                  item={dish}
                  restaurantName={getRestaurantById(dish.restaurantId)?.name ?? ""}
                  variant="card"
                  showRestaurant
                />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {kits.length > 0 && (
        <section className="mt-10">
          <h3 className="text-xl font-extrabold tracking-tight">Or cook it yourself</h3>
          <p className="text-sm text-ink-muted">Instamart DIY kits, delivered in 10 minutes</p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kits.map((entry, index) => (
              <KitCard key={entry.kit.id} {...entry} index={index} />
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
};
