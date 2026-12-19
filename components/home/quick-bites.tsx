"use client";

import { motion } from "motion/react";
import { SectionHeader } from "@/components/ui/section-header";
import { MenuItemCard } from "@/components/restaurant/menu-item-card";
import type { MenuItem } from "@/lib/data";

type QuickBitesProps = {
  items: { item: MenuItem; restaurantName: string }[];
};

export const QuickBites = ({ items }: QuickBitesProps) => (
  <section>
    <SectionHeader
      title="Quick bites between lectures"
      subtitle="Bestsellers near campus, cheapest first"
    />
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ item, restaurantName }, index) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-20px" }}
          transition={{ duration: 0.35, delay: (index % 3) * 0.06 }}
        >
          <MenuItemCard item={item} restaurantName={restaurantName} variant="card" showRestaurant />
        </motion.div>
      ))}
    </div>
  </section>
);
