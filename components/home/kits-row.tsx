"use client";

import { ScrollRow } from "@/components/ui/scroll-row";
import { KitCard } from "@/components/instamart/kit-card";
import type { Kit } from "@/lib/data";

type KitsRowProps = {
  kits: { kit: Kit; price: number; itemCount: number; veg: boolean }[];
};

export const KitsRow = ({ kits }: KitsRowProps) => (
  <ScrollRow
    title="Instamart DIY kits"
    subtitle="Everything for one recipe, delivered in 10 minutes"
  >
    {kits.map((entry, index) => (
      <KitCard key={entry.kit.id} {...entry} index={index} className="w-64 shrink-0 snap-start" />
    ))}
  </ScrollRow>
);
