"use client";

import { motion, useReducedMotion } from "motion/react";
import { DemoButton } from "@/components/demo/demo-button";
import { InstallButton } from "@/components/demo/install-button";
import { useEffect, useState } from "react";

const ROTATING_WORDS = [
  "the whole fest",
  "a birthday treat",
  "that K-drama scene",
  "placement night",
];
const ROTATE_EVERY_MS = 2200;
/**
 * Hidden words are nearly, not fully, transparent. Chrome skips opacity-0 text when it picks
 * the Largest Contentful Paint, so each word would count as a brand-new paint when it rotated
 * in, pushing LCP to 5 s. At 0.001 they are painted, and counted, on the first frame (ISSUE-022).
 */
const HIDDEN_WORD_OPACITY = 0.001;

export const Hero = () => {
  const [wordIndex, setWordIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  // Auto-rotating text stays still for people who ask the OS for less motion.
  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = setInterval(
      () => setWordIndex((index) => (index + 1) % ROTATING_WORDS.length),
      ROTATE_EVERY_MS,
    );
    return () => clearInterval(timer);
  }, [prefersReducedMotion]);

  return (
    <section className="relative overflow-hidden bg-brand text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-white/10 blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-16 size-80 rounded-full bg-black/10 blur-2xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <motion.p
          initial={{ y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-3 inline-flex rounded-pill bg-black/20 px-3 py-1 text-xs font-bold tracking-wider uppercase"
        >
          New on campus
        </motion.p>

        <motion.h1
          initial={{ y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="max-w-3xl text-4xl leading-[1.1] font-extrabold tracking-tight text-balance sm:text-6xl"
        >
          Order for{" "}
          {/*
            Every word stays mounted in one grid cell and only fades. Swapping DOM nodes made
            Chrome invalidate the page's Largest Contentful Paint on every rotation (ISSUE-022).
          */}
          <span className="relative inline-grid align-bottom">
            {ROTATING_WORDS.map((word, index) => {
              const isActive = index === wordIndex;
              const isPast =
                index === (wordIndex - 1 + ROTATING_WORDS.length) % ROTATING_WORDS.length;
              return (
                <motion.span
                  key={word}
                  aria-hidden={!isActive}
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : HIDDEN_WORD_OPACITY,
                    y: isActive ? "0%" : isPast ? "-60%" : "60%",
                    filter: isActive ? "blur(0px)" : "blur(6px)",
                  }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="whitespace-nowrap text-white underline decoration-[#ffd76a] decoration-4 underline-offset-[0.18em] [grid-area:1/1]"
                >
                  {word}
                </motion.span>
              );
            })}
          </span>
        </motion.h1>

        <motion.p
          initial={{ y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="mt-5 max-w-xl text-base text-white/85 sm:text-lg"
        >
          Swiggy Campus brings bulk fest orders, budget treats on Dineout and show-inspired food
          search into one student app.
        </motion.p>

        <motion.div
          initial={{ y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-7 flex flex-wrap gap-3"
        >
          <DemoButton variant="hero" />
          <InstallButton />
        </motion.div>
      </div>
    </section>
  );
};
