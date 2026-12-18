"use client";

import { AnimatePresence, motion } from "motion/react";
import { ShoppingBag } from "lucide-react";
import { selectItemCount, useCart } from "@/lib/store/cart";

export const CartButton = () => {
  const itemCount = useCart(selectItemCount);
  const setOpen = useCart((state) => state.setOpen);

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={`Cart, ${itemCount} items`}
      className="relative flex items-center gap-2 rounded-pill px-2 py-2 text-sm font-semibold text-ink/80 transition-colors hover:text-brand"
    >
      <motion.span
        key={itemCount}
        initial={itemCount > 0 ? { scale: 0.7, rotate: -12 } : false}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 15 }}
        className="relative"
      >
        <ShoppingBag className="size-5" />
        <AnimatePresence>
          {itemCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-2 -right-2.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-veg px-1 text-[10px] font-extrabold text-white tabular-nums"
            >
              {itemCount}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
      <span className="hidden md:inline">Cart</span>
    </button>
  );
};
