"use client";

import { AnimatePresence, motion } from "motion/react";
import { ShoppingBag } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { VegMark } from "@/components/ui/veg-mark";
import { AddButton } from "@/components/ui/add-button";
import { selectItemCount, selectSubtotal, useCart } from "@/lib/store/cart";
import { formatRupees } from "@/lib/format";

const DELIVERY_FEE = 25;
const PLATFORM_FEE = 5;

export const CartDrawer = () => {
  const isOpen = useCart((state) => state.isOpen);
  const setOpen = useCart((state) => state.setOpen);
  const items = useCart((state) => state.items);
  const itemCount = useCart(selectItemCount);
  const subtotal = useCart(selectSubtotal);
  const total = subtotal + (itemCount > 0 ? DELIVERY_FEE + PLATFORM_FEE : 0);

  return (
    <Sheet
      isOpen={isOpen}
      onOpenChange={setOpen}
      title="Your cart"
      description={itemCount > 0 ? `${itemCount} item${itemCount > 1 ? "s" : ""}` : undefined}
      footer={
        itemCount > 0 && (
          <Button size="lg" className="w-full justify-between">
            <span>{formatRupees(total)}</span>
            <span>Proceed to pay</span>
          </Button>
        )
      }
    >
      {itemCount === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-brand-soft text-brand-ink">
            <ShoppingBag className="size-7" />
          </span>
          <p className="mt-4 font-bold">Your cart is empty</p>
          <p className="mt-1 text-sm text-ink-muted">Add a quick bite from the home page.</p>
          <Button variant="soft" className="mt-5" onClick={() => setOpen(false)}>
            Browse food
          </Button>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center gap-3 py-3">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-surface-warm text-2xl">
                      {item.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 truncate text-sm font-bold">
                        <VegMark veg={item.veg} /> {item.name}
                      </p>
                      <p className="truncate text-xs text-ink-faint">{item.source}</p>
                      <p className="mt-0.5 text-sm font-semibold tabular-nums">
                        {formatRupees(item.price * item.quantity)}
                      </p>
                    </div>
                    <AddButton item={item} className="h-9 w-24" />
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <dl className="mt-4 space-y-2 rounded-2xl bg-surface-muted p-4 text-sm">
            <BillRow label="Item total" value={subtotal} />
            <BillRow label="Delivery fee" value={DELIVERY_FEE} />
            <BillRow label="Platform fee" value={PLATFORM_FEE} />
            <div className="flex justify-between border-t border-line pt-2 font-extrabold">
              <dt>To pay</dt>
              <dd className="tabular-nums">{formatRupees(total)}</dd>
            </div>
          </dl>
        </>
      )}
    </Sheet>
  );
};

const BillRow = ({ label, value }: { label: string; value: number }) => (
  <div className="flex justify-between text-ink-muted">
    <dt>{label}</dt>
    <dd className="tabular-nums">{formatRupees(value)}</dd>
  </div>
);
