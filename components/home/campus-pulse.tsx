"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { pulseEventAt } from "@/lib/pulse";
import { cn } from "@/lib/cn";

const TICK_MS = 3200;
const VISIBLE = 3;

/** A small "live" feed of mock campus activity. Pauses on hover so a line can be read. */
export const CampusPulse = () => {
  const [head, setHead] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [ordersToday, setOrdersToday] = useState(1284);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;
    const timer = setInterval(() => {
      setHead((current) => current + 1);
      setOrdersToday((current) => current + 1 + (current % 3));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [isPaused, prefersReducedMotion]);

  const events = Array.from({ length: VISIBLE }, (_, offset) => pulseEventAt(head + offset));

  return (
    <section
      data-demo="campus-pulse"
      aria-label="Campus pulse, mock live activity"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="mx-auto max-w-6xl px-4 sm:px-6"
    >
      <div className="grid grid-cols-1 gap-4 rounded-3xl bg-ink p-5 text-white sm:p-6 md:grid-cols-[220px_minmax(0,1fr)] md:items-center">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#2bd47d] opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-[#2bd47d]" />
            </span>
            Campus pulse
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums">
            {ordersToday.toLocaleString("en-IN")}
          </p>
          <p className="text-sm text-white/60">orders on North Campus today (mock)</p>
        </div>

        <ul className="relative space-y-2 overflow-hidden" aria-live="off">
          <AnimatePresence initial={false} mode="popLayout">
            {events.map((event, index) => (
              <motion.li
                key={event.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  href={event.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-white/15",
                    index === 0 ? "bg-white/[0.12]" : "bg-white/[0.04] text-white/85",
                  )}
                >
                  <span aria-hidden className="text-lg">
                    {event.emoji}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{event.text}</span>
                  <span className="shrink-0 text-xs text-white/70">
                    {index === 0 ? "just now" : `${index * 2} min ago`}
                  </span>
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  );
};
