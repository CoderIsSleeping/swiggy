"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { BellRing, CheckCircle2, Clock, Crown, Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { getRestaurantById } from "@/lib/data";
import type { Booking, PaymentStatus, Treat } from "@/lib/treat/types";
import { useTreats } from "@/lib/store/treat";
import { formatDay, formatRupees, formatTime12h } from "@/lib/format";
import { cn } from "@/lib/cn";

const DEMO_PAYMENT_INTERVAL_MS = 650;

export const BookingConfirmation = ({ treat, booking }: { treat: Treat; booking: Booking }) => {
  const cancelBooking = useTreats((state) => state.cancelBooking);
  const restaurant = getRestaurantById(booking.restaurantId);
  const saved = (booking.setMenu - booking.perHead) * treat.guests;

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      <motion.article
        initial={{ opacity: 0, y: 20, rotate: -1 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 22 }}
        className="overflow-hidden rounded-3xl bg-surface shadow-lift ring-1 ring-line"
      >
        <div className="bg-gradient-to-br from-[#7b2ff7] to-[#c86dd7] p-6 text-white">
          <p className="inline-flex items-center gap-1.5 text-sm font-bold">
            <CheckCircle2 className="size-4" /> Table booked
          </p>
          <p className="mt-2 text-3xl font-extrabold">
            {restaurant?.emoji} {restaurant?.name}
          </p>
          <p className="mt-1 text-white/85">
            {formatDay(booking.date)}, {formatTime12h(booking.slot)} · table for {treat.guests}
          </p>
        </div>

        {/* Perforated edge, like a ticket stub. */}
        <div className="relative h-0 border-t-2 border-dashed border-line">
          <span className="absolute -top-3 -left-3 size-6 rounded-full bg-surface-muted" />
          <span className="absolute -top-3 -right-3 size-6 rounded-full bg-surface-muted" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-6 p-6">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
            <Item label="Booking ref" value={booking.reference} />
            <Item label="Set menu" value={`${formatRupees(booking.setMenu)} / head`} />
            <Item label="You pay" value={`${formatRupees(booking.perHead)} / head`} />
            <Item label="Total" value={formatRupees(booking.total)} />
            {saved > 0 && (
              <Item label="Saved off-peak" value={formatRupees(saved)} tone="text-success" />
            )}
            <Item
              label="Within budget"
              value={booking.perHead <= treat.budgetPerHead ? "Yes" : "No"}
            />
          </dl>
          <div className="text-center">
            <div className="rounded-xl bg-white p-2 ring-1 ring-line">
              <QRCodeSVG
                value={`SWIGGY-DINEOUT:${booking.reference}`}
                size={96}
                title={`Booking QR code, reference ${booking.reference}`}
              />
            </div>
            <p className="mt-1 text-xs text-ink-faint">Show at the table</p>
          </div>
        </div>

        <div className="border-t border-line px-6 py-4">
          <button
            type="button"
            onClick={() => cancelBooking(treat.id)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-faint hover:text-danger"
          >
            <X className="size-4" /> Cancel booking and go back to planning
          </button>
        </div>
      </motion.article>

      <SplitTracker treat={treat} booking={booking} />
    </div>
  );
};

const Item = ({ label, value, tone }: { label: string; value: string; tone?: string }) => (
  <div>
    <dt className="text-xs text-ink-faint">{label}</dt>
    <dd className={cn("font-extrabold tabular-nums", tone)}>{value}</dd>
  </div>
);

const STATUS_META: Record<PaymentStatus, { label: string; className: string; icon: typeof Clock }> =
  {
    host: { label: "Host", className: "bg-[#7b2ff7]/10 text-[#7b2ff7]", icon: Crown },
    requested: { label: "Requested", className: "bg-warning/15 text-[#a86a00]", icon: Clock },
    paid: { label: "Paid", className: "bg-success/10 text-success", icon: CheckCircle2 },
  };

const SplitTracker = ({ treat, booking }: { treat: Treat; booking: Booking }) => {
  const markPaid = useTreats((state) => state.markPaid);
  const [isSimulating, setIsSimulating] = useState(false);
  const [reminded, setReminded] = useState(false);

  const collected = booking.payments
    .filter((payment) => payment.status !== "requested")
    .reduce((sum, payment) => sum + payment.amount, 0);
  const pending = booking.payments.filter((payment) => payment.status === "requested");
  const treatId = treat.id;

  useEffect(() => {
    if (!isSimulating) return;
    const timer = setInterval(() => {
      const current = useTreats.getState().treats.find((entry) => entry.id === treatId);
      const next = current?.booking?.payments.find((payment) => payment.status === "requested");
      if (!next) {
        setIsSimulating(false);
        return;
      }
      markPaid(treatId, next.name);
    }, DEMO_PAYMENT_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isSimulating, markPaid, treatId]);

  if (booking.splitMode === "host") {
    return (
      <section className="rounded-3xl bg-surface p-6 ring-1 ring-line">
        <h2 className="text-lg font-extrabold">
          It&apos;s {treat.host.split(" ")[0]}&apos;s treat
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          One payment of {formatRupees(booking.total)}. Your friends just show up.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-3xl bg-surface p-5 ring-1 ring-line">
      <h2 className="text-lg font-extrabold">Split the bill</h2>
      <p className="text-sm text-ink-muted">
        <AnimatedNumber value={collected} format={(n) => formatRupees(Math.round(n))} /> of{" "}
        {formatRupees(booking.total)} collected
      </p>
      <div className="mt-3 h-2.5 overflow-hidden rounded-pill bg-surface-muted">
        <motion.div
          className="h-full rounded-pill bg-success"
          initial={false}
          animate={{ width: `${(collected / booking.total) * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>

      <ul className="mt-4 max-h-80 divide-y divide-line overflow-y-auto pr-1">
        {booking.payments.map((payment) => {
          const meta = STATUS_META[payment.status];
          const Icon = meta.icon;
          return (
            <li key={payment.name} className="flex items-center gap-3 py-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-extrabold">
                {payment.name.slice(0, 1)}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{payment.name}</span>
              <span className="text-sm text-ink-muted tabular-nums">
                {formatRupees(payment.amount)}
              </span>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={payment.status}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  className={cn(
                    "inline-flex w-24 items-center justify-center gap-1 rounded-pill py-0.5 text-[11px] font-bold",
                    meta.className,
                  )}
                >
                  <Icon className="size-3" /> {meta.label}
                </motion.span>
              </AnimatePresence>
            </li>
          );
        })}
      </ul>

      {pending.length > 0 ? (
        <div className="mt-4 flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            onClick={() => setReminded(true)}
            disabled={reminded}
          >
            <BellRing className="size-4" /> {reminded ? `Reminded ${pending.length}` : "Remind all"}
          </Button>
          <Button
            size="sm"
            className="flex-1 bg-success hover:bg-success/90"
            onClick={() => setIsSimulating(true)}
            disabled={isSimulating}
          >
            <Play className="size-3.5" /> Simulate payments
          </Button>
        </div>
      ) : (
        <p className="mt-4 rounded-xl bg-success/10 px-3 py-2 text-sm font-semibold text-success">
          Everyone has paid. Enjoy the treat!
        </p>
      )}
    </section>
  );
};
