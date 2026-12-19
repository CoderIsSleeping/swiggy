"use client";

import { useId, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, ShieldCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusChip } from "@/components/fest/status-chip";
import { getCampus } from "@/lib/data";
import type { Bill } from "@/lib/fest/billing";
import { runPolicyChecks } from "@/lib/fest/policy";
import type { FestEvent } from "@/lib/fest/types";
import { formatTime12h } from "@/lib/fest/wave-planner";
import { useFest } from "@/lib/store/fest";
import { celebrate } from "@/lib/confetti";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/cn";

type ApproverPanelProps = {
  event: FestEvent;
  bill: Bill;
  /** Compact layout for the side-by-side demo view. */
  isCompact?: boolean;
};

export const ApproverPanel = ({ event, bill, isCompact = false }: ApproverPanelProps) => {
  const approve = useFest((state) => state.approve);
  const requestChanges = useFest((state) => state.requestChanges);
  const reject = useFest((state) => state.reject);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const noteId = useId();

  const checks = runPolicyChecks(event, bill);
  const passedCount = checks.filter((check) => check.passed).length;
  const venue = getCampus().venues.find((candidate) => candidate.id === event.venueId);
  const canAct = event.status === "pending";

  const requireNote = (action: (id: string, note: string) => void) => {
    if (!note.trim()) {
      setNoteError("Add a short note so the coordinator knows what to fix.");
      return;
    }
    action(event.id, note.trim());
    setNote("");
    setNoteError("");
  };

  const handleApprove = () => {
    approve(event.id, note.trim() || undefined);
    setNote("");
    celebrate();
  };

  return (
    <div
      className={cn("rounded-3xl bg-surface ring-1 ring-line", isCompact ? "p-5" : "p-6 sm:p-8")}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-wider text-[#7b2ff7] uppercase">
            Faculty approval
          </p>
          <h2 className={cn("mt-1 font-extrabold", isCompact ? "text-lg" : "text-2xl")}>
            {event.name}
          </h2>
          <p className="text-sm text-ink-muted">
            {event.club} · requested by {event.coordinator}
          </p>
        </div>
        <StatusChip status={event.status} />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        {[
          ["Guests", String(event.headcount)],
          ["Total", formatRupees(bill.total)],
          ["Per head", formatRupees(Math.round(bill.total / Math.max(1, event.headcount)))],
          [
            "When",
            `${new Date(event.date).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              timeZone: "Asia/Kolkata",
            })}, ${formatTime12h(event.serveTime)}`,
          ],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-surface-muted px-3 py-2">
            <dt className="text-xs text-ink-faint">{label}</dt>
            <dd className="font-extrabold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-ink-faint">Venue: {venue?.name}</p>

      <div className="mt-5">
        <p className="flex items-center gap-2 text-sm font-bold">
          <ShieldCheck className="size-4 text-success" />
          Policy check: {passedCount} of {checks.length} passed
        </p>
        <ul className="mt-2 space-y-1.5">
          {checks.map((check, index) => (
            <motion.li
              key={check.id}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.07 }}
              className="flex items-start gap-2 text-sm"
            >
              {check.passed ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
              ) : (
                <XCircle className="mt-0.5 size-4 shrink-0 text-danger" />
              )}
              <span>
                <span className="font-semibold">{check.label}</span>
                <span className="text-ink-faint"> · {check.detail}</span>
              </span>
            </motion.li>
          ))}
        </ul>
      </div>

      {!isCompact && (
        <ul className="mt-5 divide-y divide-line rounded-2xl ring-1 ring-line">
          {bill.lines.map((line) => (
            <li key={line.item.id} className="flex justify-between gap-3 px-4 py-2.5 text-sm">
              <span className="truncate">
                {line.item.emoji} {line.item.name}{" "}
                <span className="text-ink-faint">× {line.quantity}</span>
              </span>
              <span className="font-semibold tabular-nums">
                {formatRupees(line.gross - line.discount)}
              </span>
            </li>
          ))}
        </ul>
      )}

      {canAct ? (
        <div className="mt-5">
          <label htmlFor={noteId} className="text-sm font-bold">
            Note to coordinator{" "}
            <span className="font-normal text-ink-faint">
              (needed to reject or ask for changes)
            </span>
          </label>
          <textarea
            id={noteId}
            value={note}
            onChange={(changeEvent) => {
              setNote(changeEvent.target.value);
              if (noteError) setNoteError("");
            }}
            rows={2}
            placeholder="e.g. Approved, keep the receipts for audit."
            className="mt-1.5 w-full resize-none rounded-xl bg-surface-muted px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand"
          />
          {noteError && <p className="mt-1 text-sm text-danger">{noteError}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button onClick={handleApprove} className="flex-1 bg-success hover:bg-success/90">
              <CheckCircle2 className="size-4" /> Approve
            </Button>
            <Button variant="secondary" onClick={() => requireNote(requestChanges)}>
              Ask for changes
            </Button>
            <Button variant="ghost" onClick={() => requireNote(reject)} className="text-danger">
              Reject
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-5 rounded-xl bg-surface-muted px-4 py-3 text-sm text-ink-muted">
          {event.status === "draft" || event.status === "changes"
            ? "Nothing to review yet. The coordinator has not sent this plan."
            : "This request has been decided. See the timeline for details."}
        </p>
      )}
    </div>
  );
};
