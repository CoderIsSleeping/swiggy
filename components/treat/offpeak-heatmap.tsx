"use client";

import { motion } from "motion/react";
import type { Restaurant } from "@/lib/data";
import { TIME_SLOTS, weekHeatmap } from "@/lib/treat/planner";
import { formatRupees, formatTime12h } from "@/lib/format";
import { cn } from "@/lib/cn";

type OffPeakHeatmapProps = {
  restaurant: Restaurant;
  guests: number;
  budgetPerHead: number;
  startDate: string;
  selected: { date: string; slot: string };
  onSelect: (date: string, slot: string) => void;
};

const SHORT_SLOT = (slot: string) => formatTime12h(slot).replace(":00", "").replace(" ", "");

/**
 * When is a table free and cheapest? Green cells are off-peak deals, white cells are normal
 * price, grey cells cannot seat the group. Tapping a cell moves the treat to that time.
 */
export const OffPeakHeatmap = ({
  restaurant,
  guests,
  budgetPerHead,
  startDate,
  selected,
  onSelect,
}: OffPeakHeatmapProps) => {
  const grid = weekHeatmap(restaurant, guests, budgetPerHead, startDate);

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] border-separate border-spacing-1 text-center text-[11px]">
          <thead>
            <tr>
              <th className="w-10" />
              {TIME_SLOTS.map((slot) => (
                <th key={slot} className="font-semibold text-ink-faint">
                  {SHORT_SLOT(slot)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.map((day, dayIndex) => (
              <tr key={day[0].date}>
                <th className="text-left font-bold text-ink-muted">
                  {new Date(`${day[0].date}T00:00:00`).toLocaleDateString("en-IN", {
                    weekday: "short",
                  })}
                </th>
                {day.map((cell, slotIndex) => {
                  const isSelected = cell.date === selected.date && cell.slot === selected.slot;
                  return (
                    <td key={cell.slot} className="p-0">
                      <motion.button
                        type="button"
                        disabled={!cell.hasRoom}
                        onClick={() => onSelect(cell.date, cell.slot)}
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: (dayIndex * 8 + slotIndex) * 0.006 }}
                        whileHover={cell.hasRoom ? { scale: 1.12 } : undefined}
                        aria-label={`${cell.date} ${formatTime12h(cell.slot)}: ${
                          cell.hasRoom
                            ? `${formatRupees(cell.perHead)} per head, ${cell.freeSeats} seats free`
                            : "no table for your group"
                        }`}
                        aria-pressed={isSelected}
                        className={cn(
                          "h-7 w-full rounded-md font-bold tabular-nums transition-colors",
                          !cell.hasRoom && "cursor-not-allowed bg-surface-muted text-ink-faint/60",
                          cell.hasRoom && cell.isOffPeak && "bg-success/85 text-white",
                          cell.hasRoom && !cell.isOffPeak && "bg-success/10 text-ink-muted",
                          isSelected && "ring-2 ring-[#7b2ff7] ring-offset-1",
                        )}
                      >
                        {cell.hasRoom ? cell.perHead : "–"}
                      </motion.button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
        <Legend className="bg-success/85" label="Off-peak deal" />
        <Legend className="bg-success/10 ring-1 ring-line" label="Normal price" />
        <Legend className="bg-surface-muted" label={`No table for ${guests}`} />
      </p>
    </div>
  );
};

const Legend = ({ className, label }: { className: string; label: string }) => (
  <span className="inline-flex items-center gap-1.5">
    <span className={cn("size-3 rounded-sm", className)} />
    {label}
  </span>
);
