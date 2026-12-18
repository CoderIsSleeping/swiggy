"use client";

import { motion } from "motion/react";
import { SectionHeader } from "@/components/ui/section-header";
import { VegMark } from "@/components/ui/veg-mark";
import { AddButton } from "@/components/ui/add-button";
import { QUICK_BITES } from "@/lib/data/home";
import { formatRupees } from "@/lib/format";

export const QuickBites = () => (
  <section>
    <SectionHeader title="Quick bites between lectures" subtitle="Delivered to your hostel gate" />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {QUICK_BITES.map((bite, index) => (
        <motion.article
          key={bite.id}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-20px" }}
          transition={{ duration: 0.35, delay: (index % 3) * 0.06 }}
          className="flex items-center gap-4 rounded-card bg-surface p-4 ring-1 ring-line"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <VegMark veg={bite.veg} />
              {bite.tag && <span className="text-xs font-bold text-brand">{bite.tag}</span>}
            </div>
            <h3 className="mt-1.5 truncate font-bold">{bite.name}</h3>
            <p className="text-sm font-semibold tabular-nums">{formatRupees(bite.price)}</p>
            <p className="mt-1 truncate text-xs text-ink-faint">{bite.source}</p>
          </div>
          <div className="relative flex shrink-0 flex-col items-center">
            <span className="grid size-24 place-items-center rounded-2xl bg-surface-warm text-5xl">
              {bite.emoji}
            </span>
            <AddButton
              item={{
                id: bite.id,
                name: bite.name,
                price: bite.price,
                veg: bite.veg,
                emoji: bite.emoji,
                source: bite.source,
              }}
              className="-mt-5 h-9 w-24"
            />
          </div>
        </motion.article>
      ))}
    </div>
  </section>
);
