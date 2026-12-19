"use client";

import { motion } from "motion/react";
import { GraduationCap } from "lucide-react";
import { useCampus } from "@/lib/store/campus";
import { cn } from "@/lib/cn";

export const CampusToggle = () => {
  const isCampusMode = useCampus((state) => state.isCampusMode);
  const toggleCampusMode = useCampus((state) => state.toggleCampusMode);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isCampusMode}
      aria-label="Campus mode"
      onClick={toggleCampusMode}
      className={cn(
        "flex h-9 items-center gap-2 rounded-pill pr-1 pl-3 text-xs font-extrabold tracking-wide uppercase ring-1 transition-colors duration-300",
        isCampusMode
          ? "bg-brand-strong text-white ring-brand-strong"
          : "bg-surface-muted text-ink-muted ring-line",
      )}
    >
      <GraduationCap className="size-4" />
      <span className="hidden sm:inline">Campus</span>
      <span
        className={cn(
          "relative flex h-7 w-12 items-center rounded-pill p-1 transition-colors duration-300",
          isCampusMode ? "justify-end bg-white/25" : "justify-start bg-ink/10",
        )}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 600, damping: 32 }}
          className="size-5 rounded-full bg-white shadow-card"
        />
      </span>
    </button>
  );
};
