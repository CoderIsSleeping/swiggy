"use client";

import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { selectQuantity, useCart, type CartItem } from "@/lib/store/cart";
import { cn } from "@/lib/cn";

type AddButtonProps = {
  item: Omit<CartItem, "quantity">;
  className?: string;
};

/** Swiggy-style ADD button that turns into a - 1 + stepper once the item is in the cart. */
export const AddButton = ({ item, className }: AddButtonProps) => {
  const quantity = useCart(selectQuantity(item.id));
  const add = useCart((state) => state.add);
  const decrement = useCart((state) => state.decrement);

  return (
    <div
      className={cn(
        "relative flex h-10 w-28 items-center overflow-hidden rounded-xl bg-surface text-veg shadow-card ring-1 ring-line",
        className,
      )}
    >
      {quantity === 0 ? (
        <button
          type="button"
          onClick={() => add(item)}
          className="size-full text-base font-extrabold tracking-wide transition-colors hover:bg-surface-muted"
          aria-label={`Add ${item.name} to cart`}
        >
          ADD
        </button>
      ) : (
        <div className="flex size-full items-center justify-between">
          <button
            type="button"
            onClick={() => decrement(item.id)}
            className="grid h-full w-9 place-items-center hover:bg-surface-muted"
            aria-label={`Remove one ${item.name}`}
          >
            <Minus className="size-4" strokeWidth={3} />
          </button>
          <span className="relative h-full flex-1 overflow-hidden text-center">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={quantity}
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="absolute inset-0 grid place-items-center font-extrabold tabular-nums"
              >
                {quantity}
              </motion.span>
            </AnimatePresence>
          </span>
          <button
            type="button"
            onClick={() => add(item)}
            className="grid h-full w-9 place-items-center hover:bg-surface-muted"
            aria-label={`Add one more ${item.name}`}
          >
            <Plus className="size-4" strokeWidth={3} />
          </button>
        </div>
      )}
    </div>
  );
};
