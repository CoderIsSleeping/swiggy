"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { Chip } from "@/components/ui/chip";
import { MenuItemCard } from "@/components/restaurant/menu-item-card";
import type { MenuItem } from "@/lib/data";
import { cn } from "@/lib/cn";

type RestaurantMenuProps = {
  sections: { title: string; items: MenuItem[] }[];
  restaurantName: string;
};

export const RestaurantMenu = ({ sections, restaurantName }: RestaurantMenuProps) => {
  const [isVegOnly, setIsVegOnly] = useState(false);
  const [isBestsellerOnly, setIsBestsellerOnly] = useState(false);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const idPrefix = useId();

  const visibleSections = sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => (!isVegOnly || item.veg) && (!isBestsellerOnly || item.isBestseller),
      ),
    }))
    .filter((section) => section.items.length > 0);

  const toggleSection = (title: string) =>
    setCollapsed((current) =>
      current.includes(title) ? current.filter((t) => t !== title) : [...current, title],
    );

  return (
    <section className="mt-8">
      <p className="text-center text-xs font-bold tracking-[0.3em] text-ink-faint uppercase">
        Menu
      </p>

      <div className="sticky top-16 z-10 -mx-4 mt-4 flex [scrollbar-width:none] gap-2 overflow-x-auto bg-surface/95 px-4 py-3 backdrop-blur sm:top-20 sm:mx-0 sm:px-0">
        <Chip isActive={isVegOnly} onClick={() => setIsVegOnly((value) => !value)}>
          <span className="size-2 rounded-full bg-veg" /> Veg only
        </Chip>
        <Chip isActive={isBestsellerOnly} onClick={() => setIsBestsellerOnly((value) => !value)}>
          Bestseller
        </Chip>
        <span className="mx-1 w-px shrink-0 bg-line" aria-hidden />
        {sections.map((section) => (
          <a
            key={section.title}
            href={`#${idPrefix}-${section.title}`}
            className="inline-flex h-9 shrink-0 items-center rounded-pill px-3 text-sm font-semibold text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            {section.title}
          </a>
        ))}
      </div>

      {visibleSections.length === 0 && (
        <p className="py-16 text-center text-ink-muted">No dishes match these filters.</p>
      )}

      {visibleSections.map((section) => {
        const isOpen = !collapsed.includes(section.title);
        return (
          <div
            key={section.title}
            id={`${idPrefix}-${section.title}`}
            className="scroll-mt-36 border-b-[12px] border-surface-muted"
          >
            <button
              type="button"
              onClick={() => toggleSection(section.title)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between py-5 text-left"
            >
              <h2 className="text-lg font-extrabold">
                {section.title} ({section.items.length})
              </h2>
              <ChevronDown
                className={cn("size-5 transition-transform duration-200", isOpen && "rotate-180")}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="divide-y divide-line overflow-hidden"
                >
                  {section.items.map((item) => (
                    <MenuItemCard key={item.id} item={item} restaurantName={restaurantName} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </section>
  );
};
