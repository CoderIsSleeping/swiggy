"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { CAMPUS_MODULES } from "@/lib/modules";
import { cn } from "@/lib/cn";

export const ModuleGrid = () => (
  <section data-demo="modules" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
    <h2 className="text-2xl font-extrabold tracking-tight">What&apos;s on campus today?</h2>
    <p className="mt-1 text-ink-muted">Three ways to eat together, built for students.</p>

    <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
      {CAMPUS_MODULES.map((campusModule, index) => {
        const Icon = campusModule.icon;
        return (
          <motion.div
            key={campusModule.slug}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              href={`/${campusModule.slug}`}
              className="group block h-full overflow-hidden rounded-card bg-surface shadow-card ring-1 ring-line transition-shadow hover:shadow-lift"
            >
              <div
                className={cn(
                  "relative flex h-36 items-end bg-gradient-to-br p-5 text-white",
                  campusModule.accent,
                )}
              >
                <Icon
                  aria-hidden
                  className="absolute top-4 right-4 size-20 opacity-20 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
                />
                <p className="text-sm font-bold tracking-wide uppercase">{campusModule.tagline}</p>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold">{campusModule.name}</h3>
                  <ArrowUpRight className="size-5 text-ink-faint transition-colors group-hover:text-brand" />
                </div>
                <p className="mt-2 text-sm text-ink-muted">{campusModule.description}</p>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </div>
  </section>
);
