"use client";

import { motion } from "motion/react";

const RADIUS = 18;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const colourFor = (score: number) =>
  score >= 80 ? "#1ba672" : score >= 60 ? "#f5a623" : "#e43b4f";

/** Circular "match %" gauge that fills when the score changes. */
export const ScoreRing = ({ score }: { score: number }) => (
  <div className="relative grid size-12 shrink-0 place-items-center" title={`${score}% match`}>
    <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90" aria-hidden>
      <circle
        cx="22"
        cy="22"
        r={RADIUS}
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        className="text-surface-muted"
      />
      <motion.circle
        cx="22"
        cy="22"
        r={RADIUS}
        fill="none"
        stroke={colourFor(score)}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        initial={false}
        animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - score / 100) }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      />
    </svg>
    <span className="text-xs font-extrabold tabular-nums">
      {score}
      <span className="text-[9px]">%</span>
    </span>
  </div>
);
