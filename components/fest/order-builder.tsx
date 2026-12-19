"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Sparkles, Trash2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { VegMark } from "@/components/ui/veg-mark";
import { AddDishesSheet } from "@/components/fest/add-dishes-sheet";
import type { Bill } from "@/lib/fest/billing";
import { optimizeMenu, type Strategy } from "@/lib/fest/budget-optimizer";
import type { FestEvent, OrderLine } from "@/lib/fest/types";
import { useFest } from "@/lib/store/fest";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/cn";

const STRATEGIES: { id: Strategy; label: string; hint: string }[] = [
  { id: "best", label: "Best food", hint: "Top-rated dishes that fit the budget" },
  { id: "value", label: "Save the most", hint: "Cheapest way to feed everyone" },
];

type OrderBuilderProps = {
  event: FestEvent;
  bill: Bill;
  isEditable: boolean;
};

export const OrderBuilder = ({ event, bill, isEditable }: OrderBuilderProps) => {
  const setLines = useFest((state) => state.setLines);
  const [strategy, setStrategy] = useState<Strategy>("best");
  const [notes, setNotes] = useState<string[]>([]);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const fitBudget = () => {
    const result = optimizeMenu({
      headcount: event.headcount,
      budget: event.budget,
      vegShare: event.vegShare,
      strategy,
    });
    setLines(event.id, result.lines);
    setNotes(
      result.fitsBudget
        ? result.notes
        : [
            ...result.notes,
            `Short by ${formatRupees(result.shortfall)}. Raise the budget or cut guests.`,
          ],
    );
  };

  const changeQuantity = (menuItemId: string, quantity: number) =>
    setLines(
      event.id,
      event.lines
        .map((line) => (line.menuItemId === menuItemId ? { ...line, quantity } : line))
        .filter((line) => line.quantity > 0),
    );

  const addLine = (line: OrderLine) => {
    const exists = event.lines.some((current) => current.menuItemId === line.menuItemId);
    setLines(
      event.id,
      exists
        ? event.lines.map((current) =>
            current.menuItemId === line.menuItemId
              ? { ...current, quantity: current.quantity + line.quantity }
              : current,
          )
        : [...event.lines, line],
    );
  };

  return (
    <section className="rounded-3xl bg-surface p-5 ring-1 ring-line sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold">Menu</h2>
          <p className="text-sm text-ink-muted">
            {bill.servings} of {event.headcount} guests covered · bulk discounts applied
          </p>
        </div>
        {isEditable && (
          <Button variant="secondary" size="sm" onClick={() => setIsPickerOpen(true)}>
            <Plus className="size-4" /> Add dishes
          </Button>
        )}
      </div>

      {isEditable && (
        <div className="mt-5 rounded-2xl bg-gradient-to-br from-brand-soft to-surface-warm p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-xl bg-surface p-1 ring-1 ring-line" role="radiogroup">
              {STRATEGIES.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={strategy === option.id}
                  title={option.hint}
                  onClick={() => setStrategy(option.id)}
                  className={cn(
                    "relative rounded-lg px-3 py-1.5 text-sm font-bold transition-colors",
                    strategy === option.id ? "text-white" : "text-ink-muted hover:text-ink",
                  )}
                >
                  {strategy === option.id && (
                    <motion.span
                      layoutId="strategy-pill"
                      className="absolute inset-0 rounded-lg bg-ink"
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    />
                  )}
                  <span className="relative">{option.label}</span>
                </button>
              ))}
            </div>
            <Button onClick={fitBudget} className="ml-auto">
              <Wand2 className="size-4" /> Fit my budget
            </Button>
          </div>
          <AnimatePresence>
            {notes.length > 0 && (
              <motion.ul
                key={notes.join("|")}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 space-y-1 overflow-hidden text-sm text-ink-muted"
              >
                {notes.map((note) => (
                  <li key={note} className="flex gap-2">
                    <Sparkles className="mt-0.5 size-3.5 shrink-0 text-brand-ink" /> {note}
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      )}

      {bill.lines.length === 0 ? (
        <div className="py-12 text-center">
          <p className="font-bold">No dishes yet</p>
          <p className="mt-1 text-sm text-ink-muted">
            Tap <span className="font-bold text-brand-ink">Fit my budget</span> or add dishes
            yourself.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-line">
          <AnimatePresence initial={false}>
            {bill.lines.map((line) => (
              <motion.li
                key={line.item.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 sm:flex-nowrap"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-surface-warm text-2xl">
                  {line.item.emoji}
                </span>
                <div className="min-w-0 flex-1 basis-[calc(100%-3.75rem)] sm:basis-auto">
                  <p className="flex items-center gap-1.5 text-sm font-bold">
                    <VegMark veg={line.item.veg} />
                    <span className="truncate">{line.item.name}</span>
                  </p>
                  <p className="truncate text-xs text-ink-faint">
                    {line.restaurant.name} · feeds {line.servings}
                    {line.discount > 0 && ` · ${line.restaurant.bulk?.bulkDiscount}% bulk off`}
                  </p>
                </div>
                {/* On phones the controls drop under the name, so names are not cut to one letter. */}
                <div className="ml-15 flex flex-1 items-center justify-between gap-3 sm:ml-0 sm:flex-none">
                  {isEditable ? (
                    <QuantityStepper
                      value={line.quantity}
                      onChange={(quantity) => changeQuantity(line.item.id, quantity)}
                      step={line.item.serves > 1 ? 1 : 10}
                      label={line.item.name}
                    />
                  ) : (
                    <span className="text-sm font-bold text-ink-muted tabular-nums">
                      × {line.quantity}
                    </span>
                  )}
                  <span className="w-20 text-right text-sm font-extrabold tabular-nums">
                    {formatRupees(line.gross - line.discount)}
                  </span>
                </div>
                {isEditable && (
                  <button
                    type="button"
                    onClick={() => changeQuantity(line.item.id, 0)}
                    aria-label={`Remove ${line.item.name}`}
                    className="hidden size-8 place-items-center rounded-lg text-ink-faint hover:bg-danger/10 hover:text-danger sm:grid"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <AddDishesSheet
        isOpen={isPickerOpen}
        onOpenChange={setIsPickerOpen}
        headcount={event.headcount}
        onAdd={addLine}
      />
    </section>
  );
};
