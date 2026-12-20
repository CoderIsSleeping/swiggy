import { cn } from "@/lib/cn";

/** A generic page placeholder: a title bar and a few content blocks. */
export const PageSkeleton = ({
  blocks = [176, 288, 160],
  className,
}: {
  blocks?: number[];
  className?: string;
}) => (
  <div
    className={cn("mx-auto max-w-3xl animate-pulse px-4 pt-6 pb-16 sm:px-6", className)}
    aria-label="Loading"
  >
    <div className="h-5 w-24 rounded bg-surface-muted" />
    <div className="mt-4 h-9 w-64 rounded-lg bg-surface-muted" />
    {blocks.map((height, index) => (
      <div
        key={index}
        className="mt-6 rounded-3xl bg-surface-muted"
        style={{ height: `${height}px` }}
      />
    ))}
  </div>
);
