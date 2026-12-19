"use client";

import Link from "next/link";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { ApproverPanel } from "@/components/fest/approver-panel";
import { ApprovalTimeline } from "@/components/fest/approval-timeline";
import { computeBill } from "@/lib/fest/billing";
import { useFest } from "@/lib/store/fest";
import { useHydrated } from "@/lib/use-hydrated";

/** What the faculty advisor opens from the approval link, sized for a phone. */
export const ApproverScreen = ({ id }: { id: string }) => {
  const isHydrated = useHydrated(useFest);
  const event = useFest((state) => state.events.find((candidate) => candidate.id === id));

  if (!isHydrated) {
    return (
      <div className="mx-auto mt-10 h-96 max-w-xl animate-pulse rounded-3xl bg-surface-muted" />
    );
  }

  if (!event) {
    return (
      <p className="mx-auto max-w-md px-4 py-24 text-center text-ink-muted">
        This approval link is not valid in this browser.
      </p>
    );
  }

  return (
    <div className="min-h-full bg-surface-muted/60 pb-16">
      <div className="mx-auto max-w-xl px-4 pt-6">
        <div className="flex items-center justify-between">
          <p className="inline-flex items-center gap-2 text-sm font-extrabold">
            <span className="grid size-8 place-items-center rounded-lg bg-[#7b2ff7] text-white">
              <GraduationCap className="size-4" />
            </span>
            Faculty approvals
          </p>
          <Link
            href={`/fest/${event.id}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-ink-muted hover:text-brand"
          >
            <ArrowLeft className="size-4" /> Coordinator view
          </Link>
        </div>
        <div data-demo="approver" className="mt-5">
          <ApproverPanel event={event} bill={computeBill(event.lines)} />
        </div>
        <div className="mt-5 rounded-3xl bg-surface p-6 ring-1 ring-line">
          <h2 className="mb-4 text-sm font-extrabold tracking-wider text-ink-faint uppercase">
            History
          </h2>
          <ApprovalTimeline history={event.history} status={event.status} />
        </div>
      </div>
    </div>
  );
};
