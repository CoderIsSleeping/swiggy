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

/** Time on each step once its element is on screen. */
const AUTO_PLAY_MS = 3000;
const SPOTLIGHT_POLL_MS = 150;
/** Covers a live Gemini answer; the API itself falls back to offline matching after 6 s. */
const SPOTLIGHT_GIVE_UP_MS = 7000;
const ACTIVE_ATTRIBUTE = "data-demo-active";
/** If a step's page has not opened by then, push again; later, load it the hard way. */
const NAVIGATION_RETRY_MS = 1200;
const HARD_NAVIGATION_AFTER_MS = 3000;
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
 * Scrolls the element into the space below the sticky header: centred when it fits, top-aligned
 * when it is taller. The demo card only shortens that space when it actually sits beside the
 * element (on wide screens it usually sits in the empty margin) (ISSUE-029, ISSUE-031).
 */
const scrollIntoView = (element: HTMLElement, card: HTMLElement | null) => {
  const headerBottom =
    document.querySelector("header")?.getBoundingClientRect().bottom ?? FALLBACK_HEADER_HEIGHT;
  const box = element.getBoundingClientRect();
  const cardBox = card?.getBoundingClientRect();
  const cardOverlaps = cardBox && cardBox.left < box.right && cardBox.right > box.left;
  const gapTop = headerBottom + SCROLL_MARGIN;
  const gapBottom = (cardOverlaps ? cardBox.top : window.innerHeight) - SCROLL_MARGIN;
  const gap = gapBottom - gapTop;
  const centring = box.height < gap ? (gap - box.height) / 2 : 0;
  const top = box.top + window.scrollY - gapTop - centring;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
};

/** The guided demo's explainer card: opens each step's page and spotlights one element. */
export const DemoBar = () => {
  const router = useRouter();
  const cardRef = useRef<HTMLElement>(null);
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
  const isStepReady = settledStep === stepIndex;

  // Open the step's page, then spotlight its element once the page has rendered it.
  useEffect(() => {
    if (!isOn) return;
    step.prepare?.();

    const stepUrl = new URL(step.path, window.location.origin);
    const isOnStepUrl = () =>
      window.location.pathname + window.location.search === stepUrl.pathname + stepUrl.search;
    const isOnStepPage = () => window.location.pathname === stepUrl.pathname;
    if (!isOnStepUrl()) router.push(step.path);

    let spotlighted: HTMLElement | undefined;
    let lastPushAt = Date.now();
    const startedAt = lastPushAt;
    const settle = () => {
      clearInterval(timer);
      setSettledStep(stepIndex);
    };
    const timer = setInterval(() => {
      const now = Date.now();
      // The App Router sometimes drops a push made while another update is in flight, leaving
      // the demo on the old page (ISSUE-032). Push again, then fall back to a full page load;
      // the demo's place is kept in sessionStorage, so it resumes on the same step.
      if (!isOnStepPage()) {
        if (now - startedAt > HARD_NAVIGATION_AFTER_MS) {
          clearInterval(timer);
          window.location.assign(step.path);
        } else if (now - lastPushAt > NAVIGATION_RETRY_MS) {
          lastPushAt = now;
          router.push(step.path);
        }
        return;
      }

      if (!step.target) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        settle();
        return;
      }

      const element = findVisible(step.target);
      if (element) {
        spotlighted = element;
        element.setAttribute(ACTIVE_ATTRIBUTE, "");
        scrollIntoView(element, cardRef.current);
        settle();
      } else if (now - startedAt > SPOTLIGHT_GIVE_UP_MS) {
        settle();
      }
    }, SPOTLIGHT_POLL_MS);

    return () => {
      clearInterval(timer);
      spotlighted?.removeAttribute(ACTIVE_ATTRIBUTE);
    };
  }, [isOn, step, stepIndex, router]);

  // Auto-play counts from the moment the step's element is on screen, not from the click, so a
  // slow page (or a live AI answer) is never skipped.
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

  const playButton = (
    <IconButton
      label={isAutoPlay ? "Pause auto-play" : "Auto-play"}
      onClick={toggleAutoPlay}
      pressed={isAutoPlay}
    >
      {isAutoPlay ? <Pause className="size-4" /> : <Play className="size-4" />}
    </IconButton>
  );
  const backButton = (
    <IconButton label="Previous step" onClick={previous} disabled={stepIndex === 0}>
      <ChevronLeft className="size-4" />
    </IconButton>
  );
  const nextButton = (
    <button
      type="button"
      onClick={isLast ? finish : next}
      className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-lg bg-brand-strong px-4 text-sm font-bold transition-transform active:scale-[0.97]"
    >
      {isLast ? "Finish" : "Next"} {!isLast && <ChevronRight className="size-4" />}
    </button>
  );

  return (
    <AnimatePresence>
      {isOn && (
        <>
          {/* Room at the end of the page, so the last element can scroll clear of the card. */}
          <div aria-hidden className={cn("print:hidden", isMinimised ? "h-20" : "h-56 sm:h-24")} />
          <motion.aside
            ref={cardRef}
            key="demo-card"
            role="region"
            aria-label="Guided demo"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "fixed z-50 rounded-2xl bg-ink text-white shadow-lift ring-1 ring-white/10 print:hidden",
              isMinimised
                ? "right-3 bottom-3 flex w-64 items-center gap-2 p-2 sm:right-5 sm:bottom-5"
                : "inset-x-3 bottom-3 p-4 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[23rem]",
            )}
          >
            {isMinimised ? (
              <>
                <span className="pl-1.5 text-sm font-bold tabular-nums">
                  {stepIndex + 1}
                  <span className="text-white/50">/{DEMO_STEPS.length}</span>
                </span>
                {playButton}
                {nextButton}
                <IconButton label="Show captions" onClick={() => setIsMinimised(false)}>
                  <Maximize2 className="size-4" />
                </IconButton>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold tracking-wider text-brand uppercase">
                    {step.module} · {stepIndex + 1} of {DEMO_STEPS.length}
                  </p>
                  <div className="-mr-1.5 flex">
                    <GhostButton label="Hide captions" onClick={() => setIsMinimised(true)}>
                      <Minimize2 className="size-3.5" />
                    </GhostButton>
                    <GhostButton label="Exit demo" onClick={stop}>
                      <X className="size-4" />
                    </GhostButton>
                  </div>
                </div>

                <div className="min-h-[5.5rem]" aria-live="polite">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                    >
                      <p className="text-base leading-snug font-extrabold">{step.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-white/70">{step.caption}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-3 flex gap-1" role="group" aria-label="Demo steps">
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
                          "block h-1 overflow-hidden rounded-pill transition-colors",
                          index < stepIndex && "bg-brand",
                          index > stepIndex && "bg-white/20 group-hover:bg-white/40",
                          index === stepIndex && "bg-white/30",
                        )}
                      >
                        {index === stepIndex && (
                          <StepProgress
                            key={`${stepIndex}-${isAutoPlay && isStepReady}`}
                            isRunning={isAutoPlay && isStepReady}
                          />
                        )}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mt-2 flex items-center gap-2">
                  {playButton}
                  {backButton}
                  {nextButton}
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

/** Fills the current step's segment over the auto-play time, so the countdown is visible. */
const StepProgress = ({ isRunning }: { isRunning: boolean }) => (
  <motion.span
    className="block h-full origin-left bg-white"
    initial={{ scaleX: isRunning ? 0 : 1 }}
    animate={{ scaleX: 1 }}
    transition={{ duration: isRunning ? AUTO_PLAY_MS / 1000 : 0, ease: "linear" }}
  />
);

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

const GhostButton = ({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className="grid size-7 place-items-center rounded-md text-white/55 hover:bg-white/10 hover:text-white"
  >
    {children}
  </button>
);
