"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCampus } from "@/lib/data";
import { computeBill } from "@/lib/fest/billing";
import { formatTime12h } from "@/lib/fest/wave-planner";
import { useFest } from "@/lib/store/fest";
import { useHydrated } from "@/lib/use-hydrated";
import { formatRupees } from "@/lib/format";

/**
 * One consolidated GST invoice for the whole fest order, in the club's name.
 * "Download PDF" uses the browser's print dialog (Save as PDF), so no PDF library is needed.
 */
export const Invoice = ({ id }: { id: string }) => {
  const isHydrated = useHydrated(useFest);
  const event = useFest((state) => state.events.find((candidate) => candidate.id === id));

  if (!isHydrated) {
    return (
      <div className="mx-auto mt-10 h-[600px] max-w-3xl animate-pulse rounded-3xl bg-surface-muted" />
    );
  }
  if (!event) {
    return <p className="py-24 text-center text-ink-muted">Invoice not found in this browser.</p>;
  }

  const bill = computeBill(event.lines);
  const campus = getCampus();
  const venue = campus.venues.find((candidate) => candidate.id === event.venueId);
  const orderedAt =
    event.history.findLast((entry) => entry.action === "ordered")?.at ?? event.createdAt;
  const approval = event.history.findLast((entry) => entry.action === "approved");
  const invoiceNumber = `SC/${new Date(orderedAt).getFullYear()}/${event.id.slice(-6).toUpperCase()}`;
  const halfGst = Math.round(bill.gst / 2);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-16 print:max-w-none print:p-0">
      <div className="flex items-center justify-between print:hidden">
        <Link
          href={`/fest/${event.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand"
        >
          <ArrowLeft className="size-4" /> Back to event
        </Link>
        <Button onClick={() => window.print()}>
          <Printer className="size-4" /> Download PDF
        </Button>
      </div>

      <article className="mt-6 rounded-3xl bg-surface p-8 ring-1 ring-line print:mt-0 print:rounded-none print:ring-0">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-6">
          <div>
            <p className="text-2xl font-extrabold">
              Swiggy<span className="text-brand-ink"> Campus</span>
            </p>
            <p className="mt-1 text-sm text-ink-muted">Consolidated tax invoice · fest order</p>
            <p className="mt-1 text-xs text-ink-faint">
              Sample document for the hackathon prototype
            </p>
          </div>
          <dl className="text-right text-sm">
            <dt className="text-ink-faint">Invoice no.</dt>
            <dd className="font-bold">{invoiceNumber}</dd>
            <dt className="mt-2 text-ink-faint">Date</dt>
            <dd className="font-bold">
              {new Date(orderedAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </dd>
          </dl>
        </header>

        <section className="grid grid-cols-1 gap-6 border-b border-line py-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold tracking-wider text-ink-faint uppercase">Billed to</p>
            <p className="mt-1 font-bold">{event.club}</p>
            <p className="text-ink-muted">
              {campus.name}, {campus.city}
            </p>
            <p className="text-ink-muted">GSTIN: SAMPLE-GSTIN-0000</p>
          </div>
          <div>
            <p className="text-xs font-bold tracking-wider text-ink-faint uppercase">Event</p>
            <p className="mt-1 font-bold">{event.name}</p>
            <p className="text-ink-muted">
              {venue?.name} ·{" "}
              {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              , {formatTime12h(event.serveTime)}
            </p>
            {approval && (
              <p className="text-ink-muted">
                Approved by {approval.by},{" "}
                {new Date(approval.at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}
              </p>
            )}
          </div>
        </section>

        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs tracking-wider text-ink-faint uppercase">
              <th className="pb-2 font-bold">Item</th>
              <th className="pb-2 font-bold">Restaurant</th>
              <th className="pb-2 text-right font-bold">Qty</th>
              <th className="pb-2 text-right font-bold">Rate</th>
              <th className="pb-2 text-right font-bold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {bill.lines.map((line) => (
              <tr key={line.item.id}>
                <td className="py-2.5 font-semibold">{line.item.name}</td>
                <td className="py-2.5 text-ink-muted">{line.restaurant.name}</td>
                <td className="py-2.5 text-right tabular-nums">{line.quantity}</td>
                <td className="py-2.5 text-right tabular-nums">{formatRupees(line.item.price)}</td>
                <td className="py-2.5 text-right tabular-nums">{formatRupees(line.gross)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl data-demo="invoice-total" className="mt-6 ml-auto max-w-xs space-y-1.5 text-sm">
          <InvoiceRow label="Subtotal" value={formatRupees(bill.gross)} />
          <InvoiceRow label="Bulk discount" value={`− ${formatRupees(bill.discount)}`} />
          <InvoiceRow label="Taxable value" value={formatRupees(bill.taxable)} />
          <InvoiceRow label="CGST 2.5%" value={formatRupees(halfGst)} />
          <InvoiceRow label="SGST 2.5%" value={formatRupees(bill.gst - halfGst)} />
          <InvoiceRow label="Delivery" value={formatRupees(0)} />
          <div className="flex justify-between border-t border-line pt-2 text-base font-extrabold">
            <dt>Total payable</dt>
            <dd className="tabular-nums">{formatRupees(bill.total)}</dd>
          </div>
        </dl>

        <footer className="mt-8 border-t border-line pt-4 text-xs text-ink-faint">
          One invoice replaces {new Set(bill.lines.map((line) => line.restaurant.id)).size} separate
          restaurant bills. All amounts are mock data generated for the Swiggy Hackathon prototype.
        </footer>
      </article>
    </div>
  );
};

const InvoiceRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between text-ink-muted">
    <dt>{label}</dt>
    <dd className="tabular-nums">{value}</dd>
  </div>
);
