"use client";

import { motion } from "motion/react";
import { ScrollRow } from "@/components/ui/scroll-row";
import { CATEGORIES } from "@/lib/data/home";
import { cn } from "@/lib/cn";

export const CategoryRow = () => (
  <ScrollRow title="What's on your mind?">
    {CATEGORIES.map((category, index) => (
      <motion.button
        key={category.id}
        type="button"
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.35, delay: index * 0.03 }}
        className="group flex w-24 shrink-0 snap-start flex-col items-center gap-2 sm:w-28"
      >
        <span
          className={cn(
            "grid size-20 place-items-center rounded-full text-4xl transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:rotate-6 group-active:scale-95 sm:size-24 sm:text-5xl",
            category.tint,
          )}
        >
          {category.emoji}
        </span>
        <span className="text-sm font-semibold text-ink/75">{category.label}</span>
      </motion.button>
    ))}
  </ScrollRow>
);
