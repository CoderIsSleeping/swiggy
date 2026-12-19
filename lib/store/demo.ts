import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEMO_STEPS } from "@/lib/demo/steps";

type DemoState = {
  isActive: boolean;
  stepIndex: number;
  isAutoPlay: boolean;
  start: () => void;
  goTo: (index: number) => void;
  next: () => void;
  previous: () => void;
  toggleAutoPlay: () => void;
  stop: () => void;
};

const clampStep = (index: number) => Math.max(0, Math.min(DEMO_STEPS.length - 1, index));

/** Guided demo state. Kept in sessionStorage so a page reload mid-pitch keeps the place. */
export const useDemo = create<DemoState>()(
  persist(
    (set) => ({
      isActive: false,
      stepIndex: 0,
      isAutoPlay: false,
      // Plays on its own from the start; the presenter can pause at any step.
      start: () => set({ isActive: true, stepIndex: 0, isAutoPlay: true }),
      goTo: (index) => set({ stepIndex: clampStep(index) }),
      next: () => set(({ stepIndex }) => ({ stepIndex: clampStep(stepIndex + 1) })),
      previous: () => set(({ stepIndex }) => ({ stepIndex: clampStep(stepIndex - 1) })),
      toggleAutoPlay: () => set(({ isAutoPlay }) => ({ isAutoPlay: !isAutoPlay })),
      stop: () => set({ isActive: false, isAutoPlay: false }),
    }),
    {
      name: "swiggy-campus-demo",
      storage: createJSONStorage(() => sessionStorage),
      skipHydration: true,
    },
  ),
);
