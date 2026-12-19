"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { DEMO_STEPS } from "@/lib/demo/steps";
import { useDemo } from "@/lib/store/demo";
import { useHydrated } from "@/lib/use-hydrated";
import { celebrate } from "@/lib/confetti";
import { cn } from "@/lib/cn";

const AUTO_PLAY_MS = 9000;
const SPOTLIGHT_POLL_MS = 150;
const SPOTLIGHT_GIVE_UP_MS = 6000;
const ACTIVE_ATTRIBUTE = "data-demo-active";
/** Sticky header height plus room for the spotlight outline. */
const SCROLL_TOP_OFFSET = 112;

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/** First visible element for a target. Routes hidden by <Activity> stay in the DOM. */
const findVisible = (target: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-demo="${target}"]`)].find(
    (element) => element.getClientRects().length > 0,
  );

/** The caption bar of the guided demo: opens each step's page and spotlights one element. */
export const DemoBar = () => {
  const router = useRouter();
  const isHydrated = useHydrated(useDemo);
  const isActive = useDemo((state) => state.isActive);
  const stepIndex = useDemo((state) => state.stepIndex);
  const isAutoPlay = useDemo((state) => state.isAutoPlay);
  const { next, previous, goTo, stop, toggleAutoPlay } = useDemo.getState();

  const step = DEMO_STEPS[stepIndex];
  const isLast = stepIndex === DEMO_STEPS.length - 1;
  const isOn = isHydrated && isActive;

  // Open the step's page, then spotlight its element once the page has rendered it.
  useEffect(() => {
    if (!isOn) return;
    step.prepare?.();

    const stepUrl = new URL(step.path, window.location.origin);
    if (window.location.pathname + window.location.search !== stepUrl.pathname + stepUrl.search) {
      router.push(step.path);
    }

    const { target } = step;
    if (!target) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    let spotlighted: HTMLElement | undefined;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const isOnStepPage = window.location.pathname === stepUrl.pathname;
      const element = isOnStepPage ? findVisible(target) : undefined;
      if (element) {
        clearInterval(timer);
        spotlighted = element;
        element.setAttribute(ACTIVE_ATTRIBUTE, "");
        // Just below the sticky header, so the caption bar at the bottom never covers it.
        const top = element.getBoundingClientRect().top + window.scrollY - SCROLL_TOP_OFFSET;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      } else if (Date.now() - startedAt > SPOTLIGHT_GIVE_UP_MS) {
        clearInterval(timer);
      }
    }, SPOTLIGHT_POLL_MS);

    return () => {
      clearInterval(timer);
      spotlighted?.removeAttribute(ACTIVE_ATTRIBUTE);
    };
  }, [isOn, step, router]);

  useEffect(() => {
    if (!isOn || !isAutoPlay) return;
    const timer = setTimeout(() => {
      if (isLast) useDemo.setState({ isAutoPlay: false });
      else next();
    }, AUTO_PLAY_MS);
    return () => clearTimeout(timer);
  }, [isOn, isAutoPlay, isLast, stepIndex, next]);

  const finish = () => {
    stop();
    celebrate();
  };

  useEffect(() => {
    if (!isOn) return;
    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event.target) || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        if (isLast) finish();
        else next();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        previous();
      } else if (event.key === "Escape") {
        stop();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // finish only calls stable store actions
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOn, isLast, next, previous, stop]);

  return (
    <AnimatePresence>
      {isOn && (
        <>
          <div aria-hidden className="h-60 sm:h-48 print:hidden" />
          <motion.aside
            key="demo-bar"
            role="region"
            aria-label="Guided demo"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl bg-ink p-4 text-white shadow-lift ring-1 ring-white/10 sm:bottom-5 sm:p-5 print:hidden"
          >
            <div className="flex gap-1" role="group" aria-label="Demo steps">
              {DEMO_STEPS.map((entry, index) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Step ${index + 1}: ${entry.title}`}
                  aria-current={index === stepIndex ? "step" : undefined}
                  className="group flex-1 py-1.5"
                >
                  <span
                    className={cn(
                      "block h-1 rounded-pill transition-colors",
                      index < stepIndex && "bg-brand",
                      index === stepIndex && "bg-white",
                      index > stepIndex && "bg-white/20 group-hover:bg-white/40",
                    )}
                  />
                </button>
              ))}
            </div>

            <div className="mt-2 flex items-start gap-4">
              <div className="min-w-0 flex-1" aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                  >
                    <p className="text-xs font-bold tracking-wider text-brand uppercase">
                      {step.module} · {stepIndex + 1} of {DEMO_STEPS.length}
                    </p>
                    <p className="mt-1 text-base leading-snug font-extrabold sm:text-lg">
                      {step.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-white/75">{step.caption}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <button
                type="button"
                onClick={stop}
                aria-label="Exit demo"
                className="grid size-8 shrink-0 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={toggleAutoPlay}
                aria-pressed={isAutoPlay}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-white/80 ring-1 ring-white/20 hover:bg-white/10"
              >
                {isAutoPlay ? <Pause className="size-4" /> : <Play className="size-4" />}
                {isAutoPlay ? "Pause" : "Auto-play"}
              </button>
              <span className="hidden text-xs text-white/40 sm:inline">← → keys · Esc to exit</span>
              <div className="ml-auto flex gap-2">
                <button
                  type="button"
                  onClick={previous}
                  disabled={stepIndex === 0}
                  className="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-semibold ring-1 ring-white/20 hover:bg-white/10 disabled:opacity-40"
                >
                  <ChevronLeft className="size-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={isLast ? finish : next}
                  className="inline-flex h-9 items-center gap-1 rounded-lg bg-brand-strong px-4 text-sm font-bold transition-transform active:scale-[0.97]"
                >
                  {isLast ? "Finish" : "Next"} {!isLast && <ChevronRight className="size-4" />}
                </button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
