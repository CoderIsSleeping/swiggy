"use client";

import { motion } from "motion/react";
import { AlertTriangle, Check, Plus, Star } from "lucide-react";
import { ScoreRing } from "@/components/treat/score-ring";
import type { Match } from "@/lib/treat/planner";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/cn";

type MatchCardProps = {
  match: Match;
  rank: number;
  isShortlisted: boolean;
  isShortlistFull: boolean;
  isFocused: boolean;
  onToggle: () => void;
  onFocus: () => void;
};

export const MatchCard = ({
  match,
  rank,
  isShortlisted,
  isShortlistFull,
  isFocused,
  onToggle,
  onFocus,
}: MatchCardProps) => {
  const { restaurant, quote, score, fitsBudget, hasSeats, reasons } = match;
  const canAdd = isShortlisted || !isShortlistFull;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
      className={cn(
        "rounded-2xl bg-surface p-4 ring-1 transition-shadow",
        isShortlisted ? "ring-2 ring-[#7b2ff7]" : "ring-line",
        isFocused && "shadow-lift",
      )}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onFocus}
          aria-label={`Show the ${restaurant.name} heatmap`}
          className={cn(
            "relative grid size-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-3xl",
            restaurant.gradient,
          )}
        >
          {restaurant.emoji}
          <span className="absolute -top-1.5 -left-1.5 grid size-5 place-items-center rounded-full bg-ink text-[10px] font-extrabold text-white">
            {rank}
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <button type="button" onClick={onFocus} className="block max-w-full text-left">
            <p className="truncate font-extrabold">{restaurant.name}</p>
          </button>
          <p className="flex items-center gap-1.5 text-xs text-ink-muted">
            <Star className="size-3 fill-success text-success" />
            {restaurant.rating} · {restaurant.cuisines.slice(0, 2).join(", ")} ·{" "}
            {restaurant.distanceKm} km
          </p>
          <p className="mt-2 flex items-baseline gap-2">
            <span
              className={cn(
                "text-lg font-extrabold tabular-nums",
                fitsBudget ? "text-ink" : "text-danger",
              )}
            >
              {formatRupees(quote.perHead)}
            </span>
            {quote.discountPercent > 0 && (
              <span className="text-xs text-ink-faint line-through">
                {formatRupees(quote.setMenu)}
              </span>
            )}
            <span className="text-xs text-ink-muted">
              / head · {formatRupees(quote.total)} total
            </span>
          </p>
        </div>

        <ScoreRing score={score} />
      </div>

      <ul className="mt-3 flex flex-wrap gap-1.5">
        {reasons.map((reason) => {
          const isWarning = reason.includes("over budget") || reason.startsWith("Busy");
          const isDeal = reason.includes("off-peak");
          return (
            <li
              key={reason}
              className={cn(
                "inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-[11px] font-semibold",
                isWarning && "bg-danger/10 text-danger",
                isDeal && "bg-success/10 text-success",
                !isWarning && !isDeal && "bg-surface-muted text-ink-muted",
              )}
            >
              {isWarning && <AlertTriangle className="size-3" />}
              {reason}
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={onToggle}
        disabled={!canAdd}
        aria-pressed={isShortlisted}
        className={cn(
          "mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl text-sm font-bold transition-colors active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
          isShortlisted
            ? "bg-[#7b2ff7] text-white"
            : "bg-[#7b2ff7]/10 text-[#7b2ff7] hover:bg-[#7b2ff7]/15",
        )}
      >
        {isShortlisted ? <Check className="size-4" /> : <Plus className="size-4" />}
        {isShortlisted ? "On the vote" : canAdd ? "Add to the vote" : "Vote is full (3 places)"}
        {!hasSeats && !isShortlisted && " · busy"}
      </button>
    </motion.li>
  );
};
