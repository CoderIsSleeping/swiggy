"use client";

import { motion } from "motion/react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/cn";

type BudgetMeterProps = {
  spent: number;
  budget: number;
  headcount: number;
};

const WARNING_AT = 0.9;

const toneFor = (ratio: number) => {
  if (ratio > 1) return { bar: "bg-danger", text: "text-danger", label: "Over budget" };
  if (ratio >= WARNING_AT)
    return { bar: "bg-warning", text: "text-warning", label: "Almost at limit" };
  return { bar: "bg-success", text: "text-success", label: "Within budget" };
};

/** Liquid-style budget bar that fills, changes colour near the limit and shakes when over. */
export const BudgetMeter = ({ spent, budget, headcount }: BudgetMeterProps) => {
  const ratio = budget > 0 ? spent / budget : 0;
  const tone = toneFor(ratio);
  const isOver = ratio > 1;
  const remaining = budget - spent;

  return (
    <motion.div
      animate={isOver ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl bg-surface p-5 ring-1 ring-line"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-wider text-ink-faint uppercase">Budget used</p>
          <p className="mt-1 text-3xl font-extrabold tabular-nums">
            ₹<AnimatedNumber value={spent} />
          </p>
          <p className="text-sm text-ink-muted">of {formatRupees(budget)}</p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-xs font-bold",
            tone.text,
            isOver ? "bg-danger/10" : ratio >= WARNING_AT ? "bg-warning/15" : "bg-success/10",
          )}
        >
          {isOver ? <AlertTriangle className="size-3.5" /> : <CheckCircle2 className="size-3.5" />}
          {tone.label}
        </span>
      </div>

      <div
        className="relative mt-4 h-4 overflow-hidden rounded-pill bg-surface-muted"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={budget}
        aria-valuenow={spent}
        aria-label="Budget used"
      >
        <motion.div
          className={cn(
            "absolute inset-y-0 left-0 rounded-pill transition-colors duration-300",
            tone.bar,
          )}
          initial={false}
          animate={{ width: `${Math.min(ratio, 1) * 100}%` }}
          transition={{ type: "spring", stiffness: 140, damping: 22 }}
        >
          <span className="absolute inset-0 animate-[shimmer_2s_linear_infinite] bg-[linear-gradient(110deg,transparent_30%,rgba(255,255,255,0.45)_50%,transparent_70%)] bg-[length:200%_100%]" />
        </motion.div>
        <span
          aria-hidden
          className="absolute inset-y-0 w-0.5 bg-ink/25"
          style={{ left: `${WARNING_AT * 100}%` }}
        />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-surface-muted px-3 py-2">
          <dt className="text-xs text-ink-faint">Per head</dt>
          <dd className="font-extrabold tabular-nums">
            {formatRupees(headcount > 0 ? Math.round(spent / headcount) : 0)}
          </dd>
        </div>
        <div className="rounded-xl bg-surface-muted px-3 py-2">
          <dt className="text-xs text-ink-faint">{remaining >= 0 ? "Left over" : "Over by"}</dt>
          <dd className={cn("font-extrabold tabular-nums", remaining < 0 && "text-danger")}>
            {formatRupees(Math.abs(remaining))}
          </dd>
        </div>
      </dl>
    </motion.div>
  );
};
