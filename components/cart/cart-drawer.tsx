"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LoaderCircle, ShieldCheck, ShoppingBag } from "lucide-react";
import { OrderTracking } from "@/components/cart/order-tracking";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { VegMark } from "@/components/ui/veg-mark";
import { AddButton } from "@/components/ui/add-button";
import { selectItemCount, selectSubtotal, useCart } from "@/lib/store/cart";
import { formatRupees } from "@/lib/format";

const DELIVERY_FEE = 25;
const PLATFORM_FEE = 5;
/** How long the pretend payment takes: long enough to read, short enough not to worry. */
const SIMULATED_PAYMENT_MS = 1200;

export const CartDrawer = () => {
  const isOpen = useCart((state) => state.isOpen);
  const setOpen = useCart((state) => state.setOpen);
  const items = useCart((state) => state.items);
  const itemCount = useCart(selectItemCount);
  const subtotal = useCart(selectSubtotal);
  const total = subtotal + (itemCount > 0 ? DELIVERY_FEE + PLATFORM_FEE : 0);
  const order = useCart((state) => state.order);
  const placeOrder = useCart((state) => state.placeOrder);
  const dismissOrder = useCart((state) => state.dismissOrder);
  const [isPaying, setIsPaying] = useState(false);
  const isShowingOrder = order !== undefined && itemCount === 0;

  const pay = () => {
    setIsPaying(true);
    setTimeout(() => {
      placeOrder(total);
      setIsPaying(false);
    }, SIMULATED_PAYMENT_MS);
  };

  const finish = () => {
    setOpen(false);
    dismissOrder();
  };

  const footer = isShowingOrder ? (
    <Button size="lg" variant="secondary" className="w-full" onClick={finish}>
      Done
    </Button>
  ) : (
    itemCount > 0 && (
      <div>
        <p className="mb-2 flex items-center justify-center gap-1.5 text-xs text-ink-muted">
          <ShieldCheck className="size-3.5 text-success" /> UPI · simulated, no money moves
        </p>
        <Button
          size="lg"
          className="w-full justify-between"
          onClick={pay}
          disabled={isPaying}
          aria-busy={isPaying}
        >
          <span>{formatRupees(total)}</span>
          {isPaying ? (
            <span className="inline-flex items-center gap-2">
              <LoaderCircle className="size-4 animate-spin" /> Paying…
            </span>
          ) : (
            <span>Proceed to pay</span>
          )}
        </Button>
      </div>
    )
  );

  return (
    <Sheet
      isOpen={isOpen}
      onOpenChange={setOpen}
      title={isShowingOrder ? "Your order" : "Your cart"}
      description={
        isShowingOrder
          ? `#${order.id}`
          : itemCount > 0
            ? `${itemCount} item${itemCount > 1 ? "s" : ""}`
            : undefined
      }
      footer={footer}
    >
      {isShowingOrder ? (
        <OrderTracking order={order} />
      ) : itemCount === 0 ? (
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
