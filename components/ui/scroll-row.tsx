"use client";

import { useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { cn } from "@/lib/cn";

type ScrollRowProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
};

/** A titled horizontal row with Swiggy-style round arrow buttons. */
export const ScrollRow = ({ title, subtitle, children, className }: ScrollRowProps) => {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className={className}>
      <SectionHeader
        title={title}
        subtitle={subtitle}
        action={
          <div className="hidden gap-2 sm:flex">
            <ArrowButton label="Scroll left" onClick={() => scrollBy(-1)}>
              <ArrowLeft className="size-4" />
            </ArrowButton>
            <ArrowButton label="Scroll right" onClick={() => scrollBy(1)}>
              <ArrowRight className="size-4" />
            </ArrowButton>
          </div>
        }
      />
      <div
        ref={trackRef}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-4 overflow-x-auto scroll-smooth px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
    </div>
  );
};

const ArrowButton = ({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className={cn(
      "grid size-8 place-items-center rounded-full bg-surface-muted text-ink transition-[background-color,transform] hover:bg-ink/10 active:scale-90",
    )}
  >
    {children}
  </button>
);
