"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  step?: number;
  label: string;
  disabled?: boolean;
  className?: string;
};

/** Number stepper for bulk quantities. Holds plain numbers, no cart coupling. */
export const QuantityStepper = ({
  value,
  onChange,
  step = 1,
  label,
  disabled = false,
  className,
}: QuantityStepperProps) => (
  <div
    className={cn(
      "flex h-9 items-center rounded-xl bg-surface text-veg ring-1 ring-line",
      disabled && "opacity-60",
      className,
    )}
  >
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(Math.max(0, value - step))}
      aria-label={`Fewer ${label}`}
      className="grid h-full w-8 place-items-center rounded-l-xl hover:bg-surface-muted disabled:pointer-events-none"
    >
      <Minus className="size-3.5" strokeWidth={3} />
    </button>
    <input
      type="number"
      inputMode="numeric"
      min={0}
      disabled={disabled}
      value={value}
      aria-label={`${label} quantity`}
      onChange={(event) => onChange(Math.max(0, Number(event.target.value) || 0))}
      className="h-full w-12 [appearance:textfield] bg-transparent text-center text-sm font-extrabold tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none"
    />
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(value + step)}
      aria-label={`More ${label}`}
      className="grid h-full w-8 place-items-center rounded-r-xl hover:bg-surface-muted disabled:pointer-events-none"
    >
      <Plus className="size-3.5" strokeWidth={3} />
    </button>
  </div>
);
