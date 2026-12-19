"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Clock, FilePlus2, MessageSquareWarning, Send, Truck, X } from "lucide-react";
import type { ApprovalAction, ApprovalEntry, FestStatus } from "@/lib/fest/types";
import { cn } from "@/lib/cn";

const ACTION_META: Record<ApprovalAction, { label: string; icon: typeof Check; tone: string }> = {
  created: { label: "Event created", icon: FilePlus2, tone: "bg-ink text-white" },
  submitted: { label: "Sent for approval", icon: Send, tone: "bg-brand-strong text-white" },
  approved: { label: "Approved", icon: Check, tone: "bg-success text-white" },
  changes: {
    label: "Changes requested",
    icon: MessageSquareWarning,
    tone: "bg-warning text-white",
  },
  rejected: { label: "Rejected", icon: X, tone: "bg-danger text-white" },
  ordered: {
    label: "Order placed with restaurants",
    icon: Truck,
    tone: "bg-brand-strong text-white",
  },
};

const formatStamp = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    // Campus time, so server and browser render the same text in any timezone.
    timeZone: "Asia/Kolkata",
  });

const NEXT_STEP: Partial<Record<FestStatus, string>> = {
  draft: "Send the plan to your faculty advisor",
  changes: "Update the plan and send it again",
  pending: "Waiting for the faculty advisor",
  approved: "Place the order with the restaurants",
};

export const ApprovalTimeline = ({
  history,
  status,
}: {
  history: ApprovalEntry[];
  status: FestStatus;
}) => (
  <ol className="relative space-y-5">
    <span aria-hidden className="absolute top-2 bottom-2 left-[15px] w-0.5 bg-line" />
    <AnimatePresence initial={false}>
      {history.map((entry, index) => {
        const meta = ACTION_META[entry.action];
        const Icon = meta.icon;
        return (
          <motion.li
            key={`${entry.action}-${entry.at}-${index}`}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex gap-3"
          >
            <motion.span
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 18 }}
              className={cn("z-10 grid size-8 shrink-0 place-items-center rounded-full", meta.tone)}
            >
              <Icon className="size-4" strokeWidth={2.5} />
            </motion.span>
            <div className="min-w-0 pt-0.5">
              <p className="text-sm font-bold">{meta.label}</p>
              <p className="text-xs text-ink-faint">
                {entry.by}, {entry.role} · {formatStamp(entry.at)}
              </p>
              {entry.note && (
                <p className="mt-1.5 rounded-xl bg-surface-muted px-3 py-2 text-sm text-ink-muted">
                  “{entry.note}”
                </p>
              )}
            </div>
          </motion.li>
        );
      })}
    </AnimatePresence>
    {NEXT_STEP[status] && (
      <li className="relative flex gap-3">
        <span className="z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 border-dashed border-ink/20 bg-surface text-ink-faint">
          <Clock className="size-4" />
        </span>
        <p className="pt-1.5 text-sm font-semibold text-ink-faint">{NEXT_STEP[status]}</p>
      </li>
    )}
  </ol>
);
