"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Pause, Play, X } from "lucide-react";
import { DEMO_STEPS } from "@/lib/demo/steps";
import { useDemo } from "@/lib/store/demo";
import { useHydrated } from "@/lib/use-hydrated";
import { celebrate } from "@/lib/confetti";
import { cn } from "@/lib/cn";

const AUTO_PLAY_MS = 9000;
const SPOTLIGHT_POLL_MS = 150;
/** Long enough for a live Gemini answer on the Scene-to-Plate step. */
const SPOTLIGHT_GIVE_UP_MS = 15_000;
const ACTIVE_ATTRIBUTE = "data-demo-active";
/** Breathing room around the spotlight outline. */
const SCROLL_MARGIN = 16;
const FALLBACK_HEADER_HEIGHT = 80;

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/** First visible element for a target. Routes hidden by <Activity> stay in the DOM. */
const findVisible = (target: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-demo="${target}"]`)].find(
    (element) => element.getClientRects().length > 0,
  );

/**
 * Scrolls so the element sits in the visible gap between the sticky header and the demo bar:
 * centred when it fits, top-aligned when it is taller than the gap (ISSUE-029).
 */
const scrollIntoGap = (element: HTMLElement, bar: HTMLElement | null) => {
  const headerBottom =
    document.querySelector("header")?.getBoundingClientRect().bottom ?? FALLBACK_HEADER_HEIGHT;
  const gapTop = headerBottom + SCROLL_MARGIN;
  const gapBottom = (bar?.getBoundingClientRect().top ?? window.innerHeight) - SCROLL_MARGIN;
  const gap = gapBottom - gapTop;
  const box = element.getBoundingClientRect();
  const centring = box.height < gap ? (gap - box.height) / 2 : 0;
  const top = box.top + window.scrollY - gapTop - centring;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
};

/** The caption bar of the guided demo: opens each step's page and spotlights one element. */
export const DemoBar = () => {
  const router = useRouter();
  const barRef = useRef<HTMLElement>(null);
  const isHydrated = useHydrated(useDemo);
  const isActive = useDemo((state) => state.isActive);
  const stepIndex = useDemo((state) => state.stepIndex);
  const isAutoPlay = useDemo((state) => state.isAutoPlay);
  const { next, previous, goTo, stop, toggleAutoPlay } = useDemo.getState();
  /** Index of the last step whose element was found (or given up on). */
  const [settledStep, setSettledStep] = useState<number | null>(null);
  const [isMinimised, setIsMinimised] = useState(false);

  const step = DEMO_STEPS[stepIndex];
  const isLast = stepIndex === DEMO_STEPS.length - 1;
  const isOn = isHydrated && isActive;
  const isStepReady = !step.target || settledStep === stepIndex;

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
        scrollIntoGap(element, barRef.current);
        setSettledStep(stepIndex);
      } else if (Date.now() - startedAt > SPOTLIGHT_GIVE_UP_MS) {
        clearInterval(timer);
        setSettledStep(stepIndex);
      }
    }, SPOTLIGHT_POLL_MS);

    return () => {
      clearInterval(timer);
      spotlighted?.removeAttribute(ACTIVE_ATTRIBUTE);
    };
  }, [isOn, step, stepIndex, router]);

  // Auto-play counts from the moment the step's element is on screen, not from the click, so a
  // slow page (or a live AI answer) still gets its full time.
  useEffect(() => {
    if (!isOn || !isAutoPlay || !isStepReady) return;
    const timer = setTimeout(() => {
      if (isLast) useDemo.setState({ isAutoPlay: false });
      else next();
    }, AUTO_PLAY_MS);
    return () => clearTimeout(timer);
  }, [isOn, isAutoPlay, isStepReady, isLast, stepIndex, next]);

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

  const nextButton = (
    <button
      type="button"
      onClick={isLast ? finish : next}
      className="inline-flex h-9 items-center gap-1 rounded-lg bg-brand-strong px-4 text-sm font-bold transition-transform active:scale-[0.97]"
    >
      {isLast ? "Finish" : "Next"} {!isLast && <ChevronRight className="size-4" />}
    </button>
  );

  return (
    <AnimatePresence>
      {isOn && (
        <>
          {/* Room at the end of the page, so the last element can scroll above the bar. */}
          <div aria-hidden className={cn("print:hidden", isMinimised ? "h-20" : "h-48 sm:h-36")} />
          <motion.aside
            ref={barRef}
            key="demo-bar"
            role="region"
            aria-label="Guided demo"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "fixed bottom-3 z-50 rounded-2xl bg-ink text-white shadow-lift ring-1 ring-white/10 sm:bottom-4 print:hidden",
              isMinimised
                ? "right-3 flex items-center gap-2 p-2 sm:right-4"
                : "inset-x-3 mx-auto max-w-4xl px-4 pt-2 pb-3",
            )}
          >
            {isMinimised ? (
              <>
                <span className="px-2 text-sm font-bold tabular-nums">
                  {stepIndex + 1}
                  <span className="text-white/50"> / {DEMO_STEPS.length}</span>
                </span>
                <IconButton label="Previous step" onClick={previous} disabled={stepIndex === 0}>
                  <ChevronLeft className="size-4" />
                </IconButton>
                {nextButton}
                <IconButton label="Show captions" onClick={() => setIsMinimised(false)}>
                  <Maximize2 className="size-4" />
                </IconButton>
              </>
            ) : (
              <>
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

                <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                  <div className="min-w-0 flex-1" aria-live="polite">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={step.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                      >
                        <p className="text-sm leading-snug font-extrabold sm:text-base">
                          <span className="mr-2 text-[11px] font-bold tracking-wider text-brand uppercase">
                            {stepIndex + 1}/{DEMO_STEPS.length} · {step.module}
                          </span>
                          {step.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-white/70 sm:text-sm">
                          {step.caption}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <IconButton
                      label={isAutoPlay ? "Pause auto-play" : "Auto-play"}
                      onClick={toggleAutoPlay}
                      pressed={isAutoPlay}
                    >
                      {isAutoPlay ? <Pause className="size-4" /> : <Play className="size-4" />}
                    </IconButton>
                    <IconButton label="Previous step" onClick={previous} disabled={stepIndex === 0}>
                      <ChevronLeft className="size-4" />
                    </IconButton>
                    {nextButton}
                    <span className="mx-0.5 h-6 w-px bg-white/15" aria-hidden />
                    <IconButton label="Hide captions" onClick={() => setIsMinimised(true)}>
                      <Minimize2 className="size-4" />
                    </IconButton>
                    <IconButton label="Exit demo" onClick={stop}>
                      <X className="size-4" />
                    </IconButton>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

const IconButton = ({
  label,
  onClick,
  disabled,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  children: ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    title={label}
    aria-pressed={pressed}
    className={cn(
      "grid size-9 shrink-0 place-items-center rounded-lg text-white/80 ring-1 ring-white/20 hover:bg-white/10 hover:text-white disabled:opacity-40",
      pressed && "bg-white/15 text-white",
    )}
  >
    {children}
  </button>
);
