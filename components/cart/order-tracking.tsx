"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Bike, Check, ChefHat, PartyPopper, Receipt } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { PlacedOrder } from "@/lib/store/cart";
import { VegMark } from "@/components/ui/veg-mark";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/cn";

/** A demo-speed delivery: each stage starts this many seconds after the order is placed. */
const STAGES: { at: number; icon: LucideIcon; title: string; detail: string }[] = [
  { at: 0, icon: Receipt, title: "Order confirmed", detail: "Payment received (simulated)" },
  { at: 4, icon: ChefHat, title: "Being prepared", detail: "The kitchen has started on it" },
  { at: 10, icon: Bike, title: "Out for delivery", detail: "Rider Arjun is on the way" },
  { at: 18, icon: PartyPopper, title: "Delivered", detail: "Enjoy your food!" },
];
const DELIVERED_AT = STAGES.at(-1)!.at;
const SHOWN_ETA_MIN = 25;

const useSecondsSince = (start: number) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);
  return Math.max(0, (now - start) / 1000);
};

export const OrderTracking = ({ order }: { order: PlacedOrder }) => {
  const elapsed = useSecondsSince(order.placedAt);
  const stageIndex = STAGES.findLastIndex((stage) => elapsed >= stage.at);
  const isDelivered = stageIndex === STAGES.length - 1;
  const minutesLeft = Math.max(1, Math.ceil(SHOWN_ETA_MIN * (1 - elapsed / DELIVERED_AT)));

  return (
    <div>
      <div className="flex flex-col items-center py-4 text-center">
        <motion.span
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 15 }}
          className="grid size-16 place-items-center rounded-full bg-success text-white shadow-lg"
        >
          <Check className="size-8" strokeWidth={3} />
        </motion.span>
        <p className="mt-3 text-xl font-extrabold">{isDelivered ? "Delivered!" : "Order placed"}</p>
        <p className="text-sm text-ink-muted" aria-live="polite">
          {isDelivered ? "Hope it hits the spot." : `Arriving in about ${minutesLeft} min`}
        </p>
      </div>

      <ol className="mt-2 space-y-0" aria-label="Order status">
        {STAGES.map((stage, index) => {
          const isDone = index <= stageIndex;
          const isCurrent = index === stageIndex && !isDelivered;
          const Icon = stage.icon;
          return (
            <li key={stage.title} className="relative flex gap-3 pb-5 last:pb-0">
              {index < STAGES.length - 1 && (
                <span className="absolute top-9 left-[17px] h-[calc(100%-2.25rem)] w-0.5 overflow-hidden bg-line">
                  <motion.span
                    className="block w-full bg-success"
                    initial={false}
                    animate={{ height: index < stageIndex ? "100%" : "0%" }}
                    transition={{ duration: 0.5 }}
                  />
                </span>
              )}
              <span
                className={cn(
                  "relative grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-300",
                  isDone ? "bg-success text-white" : "bg-surface-muted text-ink-faint",
                )}
              >
                {isCurrent && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-success/40" />
                )}
                <Icon className="relative size-4" />
              </span>
              <div className="pt-1.5">
                <p className={cn("text-sm font-bold", !isDone && "text-ink-faint")}>
                  {stage.title}
                </p>
                <p className="text-xs text-ink-muted">{stage.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 rounded-2xl bg-surface-muted p-4 text-sm">
        <p className="flex justify-between font-bold">
          <span>Order #{order.id}</span>
          <span className="tabular-nums">{formatRupees(order.total)}</span>
        </p>
        <ul className="mt-2 space-y-1 text-ink-muted">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-1.5">
              <VegMark veg={item.veg} />
              <span className="truncate">
                {item.quantity} × {item.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-center text-xs text-ink-faint">
        Prototype: payment and delivery are simulated. No money moved.
      </p>
    </div>
  );
};
