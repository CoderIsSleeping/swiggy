import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type ChipProps = ComponentProps<"button"> & {
  isActive?: boolean;
};

export const Chip = ({ isActive = false, className, type = "button", ...props }: ChipProps) => (
  <button
    type={type}
    aria-pressed={isActive}
    className={cn(
      "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-pill px-4 text-sm font-semibold ring-1 transition-colors active:scale-[0.97]",
      isActive
        ? "bg-ink text-white ring-ink"
        : "bg-surface text-ink/80 ring-line hover:ring-ink/30",
      className,
    )}
    {...props}
  />
);
