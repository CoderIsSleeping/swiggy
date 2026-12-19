"use client";

import { useState } from "react";
import { formatRupeesShort } from "@/lib/impact/model";
import { cn } from "@/lib/cn";

type RampChartProps = { data: { month: number; gmv: number }[] };

const HEIGHT = 220;
const GRID_STEPS = 4;

/**
 * One series, so one colour and no legend. Bars are thin with rounded tops on a shared
 * baseline, the grid is faint, and each column is a hover/focus target wider than its bar.
 */
export const RampChart = ({ data }: RampChartProps) => {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...data.map((point) => point.gmv), 1);
  const activePoint = active === null ? null : data[active];

  return (
    <figure className="mt-6 overflow-x-auto">
      <div className="relative min-w-[24rem]" style={{ height: HEIGHT }}>
        {Array.from({ length: GRID_STEPS + 1 }, (_, index) => {
          const value = (max / GRID_STEPS) * index;
          return (
            <div
              key={index}
              className="absolute inset-x-0 flex h-0 items-center gap-2"
              style={{ bottom: `${(index / GRID_STEPS) * 100}%` }}
              aria-hidden
            >
              <span className="w-16 shrink-0 text-right text-[11px] text-ink-faint tabular-nums">
                {index === 0 ? "0" : formatRupeesShort(value)}
              </span>
              <span className={cn("h-px flex-1", index === 0 ? "bg-ink/30" : "bg-line")} />
            </div>
          );
        })}

        <div className="absolute inset-y-0 right-0 left-[4.5rem] flex items-end">
          {data.map((point, index) => (
            <button
              key={point.month}
              type="button"
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              aria-label={`Month ${point.month}: ${formatRupeesShort(point.gmv)}`}
              className="group flex h-full flex-1 items-end justify-center rounded-md outline-none focus-visible:bg-brand/5"
            >
              <span
                className={cn(
                  "w-3/5 max-w-8 rounded-t-[4px] bg-brand transition-[height,opacity] duration-300 sm:w-1/2",
                  active !== null && active !== index && "opacity-40",
                )}
                style={{ height: `${(point.gmv / max) * 100}%` }}
              />
            </button>
          ))}
        </div>

        {activePoint && active !== null && (
          <div
            role="status"
            className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-lg bg-ink px-3 py-1.5 text-xs whitespace-nowrap text-white shadow-lift"
            style={{
              left: `calc(4.5rem + (100% - 4.5rem) * ${(active + 0.5) / data.length})`,
              bottom: `calc(${(activePoint.gmv / max) * 100}% + 8px)`,
            }}
          >
            <span className="text-white/70">Month {activePoint.month}</span>{" "}
            <span className="font-bold tabular-nums">{formatRupeesShort(activePoint.gmv)}</span>
          </div>
        )}
      </div>
      <div className="mt-2 ml-[4.5rem] flex min-w-[19.5rem] text-[11px] text-ink-faint" aria-hidden>
        {data.map((point) => (
          <span key={point.month} className="flex-1 text-center">
            M{point.month}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">
        Monthly order value over the first year:{" "}
        {data.map((point) => `month ${point.month} ${formatRupeesShort(point.gmv)}`).join(", ")}.
      </figcaption>
    </figure>
  );
};
