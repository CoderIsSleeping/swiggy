"use client";

import { motion } from "motion/react";
import { BadgePercent } from "lucide-react";
import { ScrollRow } from "@/components/ui/scroll-row";
import { CAMPUS_OFFERS } from "@/lib/data/home";
import { cn } from "@/lib/cn";

export const OffersRow = () => (
  <ScrollRow title="Campus deals" subtitle="Only for verified students">
    {CAMPUS_OFFERS.map((offer, index) => (
      <motion.div
        key={offer.id}
        initial={{ opacity: 0, x: 24 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "relative flex h-32 w-72 shrink-0 snap-start flex-col justify-between overflow-hidden rounded-card bg-gradient-to-br p-5 text-white sm:w-80",
          offer.tone,
        )}
      >
        <BadgePercent
          aria-hidden
          className="absolute -right-4 -bottom-4 size-28 opacity-15"
          strokeWidth={1.5}
        />
        <p className="text-lg leading-tight font-extrabold">{offer.title}</p>
        <p className="text-sm font-medium text-white/85">{offer.detail}</p>
      </motion.div>
    ))}
  </ScrollRow>
);
