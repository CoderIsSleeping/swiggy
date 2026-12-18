"use client";

import { motion } from "motion/react";
import { Clock, Users, Zap } from "lucide-react";
import { ScrollRow } from "@/components/ui/scroll-row";
import { AddButton } from "@/components/ui/add-button";
import type { Kit } from "@/lib/data";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/cn";

type KitsRowProps = {
  kits: { kit: Kit; price: number; itemCount: number; veg: boolean }[];
};

export const KitsRow = ({ kits }: KitsRowProps) => (
  <ScrollRow
    title="Instamart DIY kits"
    subtitle="Everything for one recipe, delivered in 10 minutes"
  >
    {kits.map(({ kit, price, itemCount, veg }, index) => (
      <motion.article
        key={kit.id}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.35, delay: Math.min(index, 4) * 0.05 }}
        className="flex w-64 shrink-0 snap-start flex-col overflow-hidden rounded-card bg-surface ring-1 ring-line"
      >
        <div
          className={cn(
            "relative grid h-32 place-items-center bg-gradient-to-br text-6xl",
            kit.gradient,
          )}
        >
          <span aria-hidden>{kit.emoji}</span>
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-pill bg-white/90 px-2 py-0.5 text-[11px] font-bold text-veg">
            <Zap className="size-3 fill-veg" /> 10 min
          </span>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <h3 className="leading-tight font-extrabold">{kit.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{kit.description}</p>
          <p className="mt-3 flex items-center gap-3 text-xs font-semibold text-ink-faint">
            <span>{itemCount} items</span>
            <span className="inline-flex items-center gap-1">
              <Users className="size-3.5" /> {kit.serves}
            </span>
            {kit.prepMinutes > 0 && (
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" /> {kit.prepMinutes} min prep
              </span>
            )}
          </p>
          <div className="mt-auto flex items-center justify-between pt-4">
            <span className="font-extrabold tabular-nums">{formatRupees(price)}</span>
            <AddButton
              item={{
                id: kit.id,
                name: kit.name,
                price,
                veg,
                emoji: kit.emoji,
                source: "Instamart DIY kit",
              }}
              className="h-9 w-24"
            />
          </div>
        </div>
      </motion.article>
    ))}
  </ScrollRow>
);
