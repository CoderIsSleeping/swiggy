"use client";

import { AnimatePresence, motion } from "motion/react";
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

export const Hero = () => {
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setWordIndex((index) => (index + 1) % ROTATING_WORDS.length),
      ROTATE_EVERY_MS,
    );
    return () => clearInterval(timer);
  }, []);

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
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-3 inline-flex rounded-pill bg-white/15 px-3 py-1 text-xs font-bold tracking-wider uppercase"
        >
          New on campus
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="max-w-3xl text-4xl leading-[1.1] font-extrabold tracking-tight text-balance sm:text-6xl"
        >
          Order for{" "}
          <span className="relative inline-grid align-bottom">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={ROTATING_WORDS[wordIndex]}
                initial={{ opacity: 0, y: "60%", filter: "blur(6px)" }}
                animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
                exit={{ opacity: 0, y: "-60%", filter: "blur(6px)" }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="whitespace-nowrap text-[#fff3c4]"
              >
                {ROTATING_WORDS[wordIndex]}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="mt-5 max-w-xl text-base text-white/85 sm:text-lg"
        >
          Swiggy Campus brings bulk fest orders, budget treats on Dineout and show-inspired food
          search into one student app.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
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
