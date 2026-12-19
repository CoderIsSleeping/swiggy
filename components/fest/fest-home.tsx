"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  ClipboardCheck,
  FileText,
  Plus,
  RotateCcw,
  Truck,
  Users,
  Wand2,
} from "lucide-react";
import { StatusChip } from "@/components/fest/status-chip";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { computeBill } from "@/lib/fest/billing";
import { formatTime12h } from "@/lib/fest/wave-planner";
import { DEMO_EVENT_ID, useFest } from "@/lib/store/fest";
import { useHydrated } from "@/lib/use-hydrated";
import { formatRupees } from "@/lib/format";

const STEPS = [
  { icon: CalendarDays, title: "Create the event", detail: "Guests, budget, venue, veg share" },
  { icon: Wand2, title: "Fit my budget", detail: "A full menu that fits, in one tap" },
  { icon: ClipboardCheck, title: "Faculty approves", detail: "Policy checks, one-tap approval" },
  { icon: Truck, title: "Waves + one invoice", detail: "Hot food on time, one GST bill" },
];

export const FestHome = () => {
  const isHydrated = useHydrated(useFest);
  const events = useFest((state) => state.events);
  const resetDemo = useFest((state) => state.resetDemo);

  const bills = events.map((event) => ({ event, bill: computeBill(event.lines) }));
  const totalMeals = bills.reduce((sum, { bill }) => sum + bill.servings, 0);
  const totalSaved = bills.reduce((sum, { bill }) => sum + bill.discount, 0);

  return (
    <div className="pb-20">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#ff5200] to-[#ff8a3d] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -right-10 text-[220px] leading-none opacity-15 select-none"
        >
          🎪
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="text-sm font-bold tracking-wider uppercase opacity-90">Fest Desk</p>
          <h1 className="mt-2 max-w-2xl text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
            Feed the whole fest. On budget, approved, on time.
          </h1>
          <p className="mt-4 max-w-xl text-white/85">
            Bulk orders for clubs with a budget that can&apos;t be crossed, faculty approval before
            any money moves, delivery in waves and one GST invoice.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/fest/new"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 font-bold text-brand-ink shadow-card transition-transform active:scale-[0.97]"
            >
              <Plus className="size-4" /> Plan a fest order
            </Link>
            <Link
              href={`/fest/${DEMO_EVENT_ID}`}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-white/15 px-5 font-bold text-white ring-1 ring-white/40 transition-colors hover:bg-white/25"
            >
              Open the demo event <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ol className="relative -mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, detail }, index) => (
            <motion.li
              key={title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-2xl bg-surface p-4 shadow-card ring-1 ring-line"
            >
              <span className="absolute top-4 right-4 text-xs font-extrabold text-ink-faint">
                0{index + 1}
              </span>
              <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand-ink">
                <Icon className="size-5" />
              </span>
              <p className="mt-3 font-extrabold">{title}</p>
              <p className="text-sm text-ink-muted">{detail}</p>
            </motion.li>
          ))}
        </ol>

        <div className="mt-10 grid grid-cols-3 gap-3">
          {[
            { label: "Events", value: events.length, format: (n: number) => String(Math.round(n)) },
            { label: "Meals planned", value: totalMeals },
            {
              label: "Saved with bulk pricing",
              value: totalSaved,
              format: (n: number) => formatRupees(Math.round(n)),
            },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-surface-muted px-4 py-3">
              <p className="text-xl font-extrabold tabular-nums sm:text-2xl">
                {isHydrated ? <AnimatedNumber value={stat.value} format={stat.format} /> : "–"}
              </p>
              <p className="text-xs text-ink-muted sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex items-end justify-between">
          <h2 className="text-2xl font-extrabold tracking-tight">Your club events</h2>
          <button
            type="button"
            onClick={resetDemo}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-faint hover:text-brand"
          >
            <RotateCcw className="size-3.5" /> Reset demo data
          </button>
        </div>

        {!isHydrated ? (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {[0, 1].map((key) => (
              <div key={key} className="h-40 animate-pulse rounded-3xl bg-surface-muted" />
            ))}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {bills.map(({ event, bill }, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -4 }}
              >
                <Link
                  href={`/fest/${event.id}`}
                  className="group block rounded-3xl bg-surface p-5 ring-1 ring-line transition-shadow hover:shadow-lift"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-brand-ink">{event.club}</p>
                      <h3 className="mt-0.5 truncate text-lg font-extrabold">{event.name}</h3>
                    </div>
                    <StatusChip status={event.status} />
                  </div>
                  <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-4" />
                      {new Date(event.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                      , {formatTime12h(event.serveTime)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-4" /> {event.headcount} guests
                    </span>
                    {event.status === "ordered" && (
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="size-4" /> Invoice ready
                      </span>
                    )}
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-pill bg-surface-muted">
                      <div
                        className={
                          bill.total > event.budget
                            ? "h-full rounded-pill bg-danger"
                            : "h-full rounded-pill bg-success"
                        }
                        style={{ width: `${Math.min(100, (bill.total / event.budget) * 100)}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold tabular-nums">
                      {formatRupees(bill.total)}{" "}
                      <span className="font-medium text-ink-faint">
                        / {formatRupees(event.budget)}
                      </span>
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
