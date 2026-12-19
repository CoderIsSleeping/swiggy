"use client";

import { motion } from "motion/react";
import { Check, Coffee, Soup, Users, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  budgetNeededFor,
  type BudgetChoice,
  type BudgetChoiceId,
} from "@/lib/fest/budget-optimizer";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/cn";

type BudgetChoicePickerProps = {
  choices: BudgetChoice[];
  headcount: number;
  budget: number;
  selectedId: BudgetChoiceId | undefined;
  onSelect: (choice: BudgetChoice) => void;
};

const describe = (
  choice: BudgetChoice,
  headcount: number,
  budget: number,
): { icon: LucideIcon; title: string; detail: string } => {
  switch (choice.id) {
    case "snacks":
      return {
        icon: Coffee,
        title: "Snacks for everyone",
        detail: "All guests get a bite, no full meal",
      };
    case "mix":
      return {
        icon: Soup,
        title: `Meals for ${choice.mealGuests}, snacks for ${headcount - choice.mealGuests}`,
        detail: "Everyone eats something",
      };
    case "partial":
      return {
        icon: Users,
        title: `Full meal for ${choice.mealGuests} guests`,
        detail: `${headcount - choice.mealGuests} guests not covered`,
      };
    case "full":
      return {
        icon: UtensilsCrossed,
        title: "Full meal for everyone",
        detail: choice.fitsBudget
          ? "Fits your budget"
          : `Needs about ${formatRupees(budgetNeededFor(choice.total))}, ${formatRupees(
              choice.total - budget,
            )} more`,
      };
  }
};

/** The ways a tight budget can still feed a fest; the coordinator picks one. */
export const BudgetChoicePicker = ({
  choices,
  headcount,
  budget,
  selectedId,
  onSelect,
}: BudgetChoicePickerProps) => (
  <div role="radiogroup" aria-label="What should the budget cover?" className="grid gap-2">
    {choices.map((choice, index) => {
      const { icon: Icon, title, detail } = describe(choice, headcount, budget);
      const isSelected = choice.id === selectedId;
      return (
        <motion.button
          key={choice.id}
          type="button"
          role="radio"
          aria-checked={isSelected}
          onClick={() => onSelect(choice)}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.06 }}
          whileTap={{ scale: 0.98 }}
          className={cn(
            "flex items-center gap-3 rounded-2xl bg-surface p-3 text-left ring-1 transition-shadow",
            isSelected ? "shadow-md ring-2 ring-brand" : "ring-line hover:ring-ink/30",
          )}
        >
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-xl",
              isSelected ? "bg-brand text-white" : "bg-surface-warm text-brand-ink",
            )}
          >
            {isSelected ? <Check className="size-5" /> : <Icon className="size-5" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold">{title}</span>
            <span
              className={cn(
                "block text-xs",
                choice.fitsBudget ? "text-ink-muted" : "font-semibold text-danger",
              )}
            >
              {detail}
            </span>
          </span>
          <span className="text-right">
            <span className="block text-sm font-extrabold tabular-nums">
              {formatRupees(choice.total)}
            </span>
            <span
              className={cn(
                "block text-xs font-semibold",
                choice.fitsBudget ? "text-success" : "text-danger",
              )}
            >
              {choice.fitsBudget ? "Within budget" : "Over budget"}
            </span>
          </span>
        </motion.button>
      );
    })}
  </div>
);
