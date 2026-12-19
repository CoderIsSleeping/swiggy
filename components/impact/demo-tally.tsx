"use client";

import { MonitorPlay } from "lucide-react";
import { useFest } from "@/lib/store/fest";
import { useTreats } from "@/lib/store/treat";
import { useCart } from "@/lib/store/cart";
import { useHydrated } from "@/lib/use-hydrated";
import { computeBill } from "@/lib/fest/billing";
import { formatRupees } from "@/lib/format";

/** Real numbers from what was clicked in this browser, next to the illustrative model. */
export const DemoTally = () => {
  const isFestReady = useHydrated(useFest);
  const isTreatReady = useHydrated(useTreats);
  const events = useFest((state) => state.events);
  const treats = useTreats((state) => state.treats);
  const cartItems = useCart((state) => state.items);

  if (!isFestReady || !isTreatReady) {
    return <div className="h-36 animate-pulse rounded-3xl bg-surface-muted" />;
  }

  const approved = events.filter(
    (event) => event.status === "approved" || event.status === "ordered",
  );
  const festValue = approved.reduce((sum, event) => sum + computeBill(event.lines).total, 0);
  const booked = treats.filter((treat) => treat.booking);
  const treatValue = booked.reduce((sum, treat) => sum + (treat.booking?.total ?? 0), 0);
  const votes = treats.reduce((sum, treat) => sum + treat.votes.length, 0);
  const cartValue = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const stats = [
    { label: "Fest orders approved", value: `${approved.length}`, sub: formatRupees(festValue) },
    { label: "Treats booked", value: `${booked.length}`, sub: formatRupees(treatValue) },
    { label: "Friends' votes", value: `${votes}`, sub: `across ${treats.length} treats` },
    {
      label: "In the cart now",
      value: `${cartItems.reduce((sum, item) => sum + item.quantity, 0)}`,
      sub: formatRupees(cartValue),
    },
  ];

  return (
    <section className="rounded-3xl bg-surface p-5 ring-1 ring-line sm:p-7">
      <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
        <MonitorPlay className="size-5 text-brand-ink" /> In this demo so far
      </h2>
      <p className="text-sm text-ink-muted">
        Counted from what has been clicked in this browser. Mock restaurants, real flows.
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt className="text-sm text-ink-muted">{stat.label}</dt>
            <dd className="text-2xl font-extrabold tabular-nums">{stat.value}</dd>
            <dd className="text-xs text-ink-faint tabular-nums">{stat.sub}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
