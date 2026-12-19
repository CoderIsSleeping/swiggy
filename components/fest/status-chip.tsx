import type { FestStatus } from "@/lib/fest/types";
import { cn } from "@/lib/cn";

export const STATUS_META: Record<FestStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-surface-muted text-ink-muted" },
  pending: { label: "Awaiting approval", className: "bg-warning/15 text-[#a86a00]" },
  changes: { label: "Changes requested", className: "bg-warning/15 text-[#a86a00]" },
  approved: { label: "Approved", className: "bg-success/10 text-success" },
  rejected: { label: "Rejected", className: "bg-danger/10 text-danger" },
  ordered: { label: "Order placed", className: "bg-brand-soft text-brand-ink" },
};

export const StatusChip = ({ status, className }: { status: FestStatus; className?: string }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-bold",
      STATUS_META[status].className,
      className,
    )}
  >
    <span className="size-1.5 rounded-full bg-current" />
    {STATUS_META[status].label}
  </span>
);
