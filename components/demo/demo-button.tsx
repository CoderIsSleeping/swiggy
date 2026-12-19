"use client";

import { MonitorPlay } from "lucide-react";
import { startDemo } from "@/lib/demo/start";
import { cn } from "@/lib/cn";

type DemoButtonProps = { variant?: "header" | "hero"; className?: string };

/** Starts the guided demo. In the header it is an icon button; on the hero, a full button. */
export const DemoButton = ({ variant = "header", className }: DemoButtonProps) => (
  <button
    type="button"
    onClick={startDemo}
    aria-label={variant === "header" ? "Start guided demo" : undefined}
    className={cn(
      variant === "header"
        ? "flex items-center gap-2 rounded-pill px-2 py-2 text-sm font-semibold text-ink/80 transition-colors hover:text-brand"
        : "inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-brand-ink shadow-lift transition-transform active:scale-[0.97]",
      className,
    )}
  >
    <MonitorPlay className="size-5" />
    <span className={variant === "header" ? "hidden md:inline" : undefined}>
      {variant === "header" ? "Demo" : "Watch the guided demo"}
    </span>
  </button>
);
