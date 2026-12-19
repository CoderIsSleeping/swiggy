"use client";

import { AnimatePresence, motion } from "motion/react";
import { Hero } from "@/components/home/hero";
import { ModuleGrid } from "@/components/home/module-grid";
import { CampusPulse } from "@/components/home/campus-pulse";
import { useCampus } from "@/lib/store/campus";

/** Top of the home page. Campus mode on: campus hero + module cards. Off: the regular Swiggy top. */
export const CampusSwitchboard = () => {
  const isCampusMode = useCampus((state) => state.isCampusMode);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {isCampusMode ? (
        <motion.div
          key="campus"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <Hero />
          <ModuleGrid />
          <CampusPulse />
        </motion.div>
      ) : (
        <motion.section
          key="regular"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="bg-surface-warm"
        >
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
            <h1 className="max-w-2xl text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
              Order food and groceries. Discover the best restaurants nearby.
            </h1>
            <p className="mt-4 max-w-xl text-ink-muted">
              Switch on <span className="font-bold text-brand-ink">Campus</span> in the header to
              see fest orders, group treats and Scene-to-Plate.
            </p>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
};
