"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Copy,
  FileText,
  Leaf,
  MapPin,
  RotateCcw,
  Send,
  ShoppingBag,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LinkPending } from "@/components/ui/link-pending";
import { BudgetMeter } from "@/components/fest/budget-meter";
import { OrderBuilder } from "@/components/fest/order-builder";
import { ApproverPanel } from "@/components/fest/approver-panel";
import { ApprovalTimeline } from "@/components/fest/approval-timeline";
import { DeliveryWaves } from "@/components/fest/delivery-waves";
import { StatusChip } from "@/components/fest/status-chip";
import { getCampus } from "@/lib/data";
import { computeBill, type Bill } from "@/lib/fest/billing";
import type { FestEvent } from "@/lib/fest/types";
import { formatTime12h, planWaves } from "@/lib/fest/wave-planner";
import { useFest } from "@/lib/store/fest";
import { useHydrated } from "@/lib/use-hydrated";
import { celebrate } from "@/lib/confetti";
import { formatRupees } from "@/lib/format";

export const EventWorkspace = ({ id }: { id: string }) => {
  const isHydrated = useHydrated(useFest);
  const event = useFest((state) => state.events.find((candidate) => candidate.id === id));

  // Demo events exist in the store's starting data, so they render straight away (and are
  // prerendered); saved changes replace them a moment later. Events created in this browser
  // only exist after loading saved data, so those wait behind the skeleton.
  if (!isHydrated && !event) return <WorkspaceSkeleton />;
  if (!event) return <EventNotFound />;

  return <Workspace event={event} />;
};

const Workspace = ({ event }: { event: FestEvent }) => {
  const bill = computeBill(event.lines);
  const venue = getCampus().venues.find((candidate) => candidate.id === event.venueId);
  const isEditable = event.status === "draft" || event.status === "changes";
  const lastNote = event.history.findLast((entry) => entry.note)?.note;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6">
      <Link
        href="/fest"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand"
      >
        <ArrowLeft className="size-4" /> All events
      </Link>

      <header className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-brand-ink">{event.club}</p>
          <h1 className="mt-0.5 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            {event.name}
          </h1>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
            <Meta icon={CalendarDays}>
              {new Date(event.date).toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
                timeZone: "Asia/Kolkata",
              })}
              , serve at {formatTime12h(event.serveTime)}
            </Meta>
            <Meta icon={MapPin}>{venue?.name}</Meta>
            <Meta icon={Users}>{event.headcount} guests</Meta>
            <Meta icon={Leaf}>{Math.round(event.vegShare * 100)}% veg</Meta>
          </p>
        </div>
        <StatusChip status={event.status} className="text-sm" />
      </header>

      <AnimatePresence mode="wait">
        {(event.status === "changes" || event.status === "rejected") && lastNote && (
          <motion.div
            key={event.status}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={
              event.status === "rejected"
                ? "mt-6 rounded-2xl bg-danger/10 p-4 text-sm"
                : "mt-6 rounded-2xl bg-warning/15 p-4 text-sm"
            }
          >
            <p className="font-bold">
              {event.status === "rejected" ? "Rejected" : "Changes requested"} by {event.approver}
            </p>
            <p className="mt-1 text-ink-muted">“{lastNote}”</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          {event.status === "pending" && <ApproverPreview event={event} bill={bill} />}
          {event.status === "ordered" && (
            <div data-demo="delivery-waves">
              <DeliveryWaves
                waves={planWaves(bill.lines, event.serveTime)}
                venueName={venue?.name ?? "Venue"}
                serveTime={event.serveTime}
              />
            </div>
          )}
          <OrderBuilder event={event} bill={bill} isEditable={isEditable} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div data-demo="budget-meter">
            <BudgetMeter spent={bill.total} budget={event.budget} headcount={event.headcount} />
          </div>
          <BillSummary bill={bill} />
          <PrimaryAction event={event} bill={bill} />
          <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
            <h2 className="mb-4 text-sm font-extrabold tracking-wider text-ink-faint uppercase">
              Approval trail
            </h2>
            <ApprovalTimeline history={event.history} status={event.status} />
          </div>
        </aside>
      </div>
    </div>
  );
};

const Meta = ({ icon: Icon, children }: { icon: typeof Users; children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-1.5">
    <Icon className="size-4 text-ink-faint" />
    {children}
  </span>
);

const BillSummary = ({ bill }: { bill: Bill }) => (
  <dl className="space-y-2 rounded-2xl bg-surface p-5 text-sm ring-1 ring-line">
    <Row label="Food total" value={formatRupees(bill.gross)} />
    <Row label="Bulk discount" value={`− ${formatRupees(bill.discount)}`} tone="text-success" />
    <Row label="GST (5%)" value={formatRupees(bill.gst)} />
    <Row label="Delivery" value="Free for fest orders" tone="text-success" />
    <div className="flex justify-between border-t border-line pt-2 text-base font-extrabold">
      <dt>Total</dt>
      <dd className="tabular-nums">{formatRupees(bill.total)}</dd>
    </div>
  </dl>
);

const Row = ({ label, value, tone }: { label: string; value: string; tone?: string }) => (
  <div className="flex justify-between text-ink-muted">
    <dt>{label}</dt>
    <dd className={`tabular-nums ${tone ?? ""}`}>{value}</dd>
  </div>
);

const PrimaryAction = ({ event, bill }: { event: FestEvent; bill: Bill }) => {
  const submitForApproval = useFest((state) => state.submitForApproval);
  const placeOrder = useFest((state) => state.placeOrder);
  const reopen = useFest((state) => state.reopen);
  const isOverBudget = bill.total > event.budget;

  switch (event.status) {
    case "draft":
    case "changes":
      return (
        <div>
          <Button
            size="lg"
            className="w-full"
            disabled={bill.lines.length === 0 || isOverBudget}
            onClick={() => submitForApproval(event.id)}
          >
            <Send className="size-4" /> Send to {event.approver}
          </Button>
          {isOverBudget && (
            <p className="mt-2 text-center text-sm text-danger">
              Bring the total under budget before sending.
            </p>
          )}
        </div>
      );
    case "pending":
      return <ShareApprovalLink eventId={event.id} approver={event.approver} />;
    case "approved":
      return (
        <Button
          size="lg"
          className="w-full"
          onClick={() => {
            placeOrder(event.id);
            celebrate();
          }}
        >
          <ShoppingBag className="size-4" /> Place order · {formatRupees(bill.total)}
        </Button>
      );
    case "ordered":
      return (
        <Link
          href={`/fest/${event.id}/invoice`}
          // Fetch the whole invoice page as soon as the button shows, so the tap is instant.
          prefetch
          className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-ink text-base font-bold text-white transition-transform active:scale-[0.97]"
        >
          <LinkPending pending="Opening invoice…">
            <FileText className="size-4" /> View GST invoice
          </LinkPending>
        </Link>
      );
    case "rejected":
      return (
        <Button size="lg" variant="secondary" className="w-full" onClick={() => reopen(event.id)}>
          <RotateCcw className="size-4" /> Edit and resubmit
        </Button>
      );
  }
};

const ShareApprovalLink = ({ eventId, approver }: { eventId: string; approver: string }) => {
  const [isCopied, setIsCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/fest/${eventId}/approve`);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1500);
  };
  return (
    <div className="rounded-2xl bg-warning/10 p-4 text-sm">
      <p className="font-bold">Waiting for {approver}</p>
      <p className="mt-1 text-ink-muted">They got a link to review this plan on their phone.</p>
      <div className="mt-3 flex gap-2">
        <Link
          href={`/fest/${eventId}/approve`}
          className="inline-flex h-9 flex-1 items-center justify-center rounded-xl bg-surface text-sm font-bold ring-1 ring-line hover:bg-surface-muted"
        >
          Open advisor view
        </Link>
        <Button variant="secondary" size="sm" onClick={copy} aria-label="Copy approval link">
          {isCopied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
        </Button>
      </div>
    </div>
  );
};

const ApproverPreview = ({ event, bill }: { event: FestEvent; bill: Bill }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    className="rounded-[28px] bg-ink p-2 shadow-lift"
  >
    <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-white/70">
      <span className="flex gap-1">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
      </span>
      <span className="ml-2">Live demo: what {event.approver} sees</span>
    </div>
    <ApproverPanel event={event} bill={bill} isCompact />
  </motion.div>
);

const WorkspaceSkeleton = () => (
  <div className="mx-auto max-w-6xl animate-pulse px-4 pt-6 sm:px-6" aria-label="Loading event">
    <div className="h-4 w-24 rounded bg-surface-muted" />
    <div className="mt-6 h-10 w-2/3 rounded-lg bg-surface-muted" />
    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
      <div className="h-96 rounded-3xl bg-surface-muted" />
      <div className="h-72 rounded-3xl bg-surface-muted" />
    </div>
  </div>
);

const EventNotFound = () => (
  <section className="mx-auto max-w-md px-4 py-24 text-center">
    <p className="text-6xl" aria-hidden>
      🎪
    </p>
    <h1 className="mt-4 text-2xl font-extrabold">We could not find this event</h1>
    <p className="mt-2 text-ink-muted">
      Events are saved in this browser. It may have been created on another device.
    </p>
    <Link
      href="/fest"
      className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand-strong px-5 text-sm font-bold text-white"
    >
      Go to Fest Desk
    </Link>
  </section>
);
