"use client";

import { useState } from "react";
import { CalendarCheck, Crown, Users, Wallet } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { getRestaurantById } from "@/lib/data";
import { quoteFor } from "@/lib/treat/planner";
import type { SplitMode, Treat } from "@/lib/treat/types";
import { useTreats } from "@/lib/store/treat";
import { celebrate } from "@/lib/confetti";
import { formatDay, formatRupees, formatTime12h } from "@/lib/format";
import { cn } from "@/lib/cn";

type BookingSheetProps = {
  treat: Treat;
  restaurantId: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export const BookingSheet = ({ treat, restaurantId, isOpen, onOpenChange }: BookingSheetProps) => {
  const book = useTreats((state) => state.book);
  const [splitMode, setSplitMode] = useState<SplitMode>("equal");
  const restaurant = getRestaurantById(restaurantId);
  if (!restaurant?.dineout) return null;

  const quote = quoteFor(restaurant, treat.guests, treat.budgetPerHead, treat.date, treat.slot);
  const saved = (quote.setMenu - quote.perHead) * treat.guests;
  const share = Math.floor(quote.total / treat.guests);

  const confirm = () => {
    book(treat.id, restaurantId, splitMode);
    onOpenChange(false);
    celebrate();
  };

  return (
    <Sheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={`Book ${restaurant.name}`}
      description="Table held for 10 minutes while you confirm (demo)."
      footer={
        <Button size="lg" className="w-full bg-[#7b2ff7] hover:bg-[#6a22e0]" onClick={confirm}>
          <CalendarCheck className="size-4" /> Confirm booking · {formatRupees(quote.total)}
        </Button>
      }
    >
      <div className={cn("rounded-2xl bg-gradient-to-br p-4", restaurant.gradient)}>
        <p className="text-3xl" aria-hidden>
          {restaurant.emoji}
        </p>
        <p className="mt-1 text-lg font-extrabold">{restaurant.name}</p>
        <p className="text-sm text-ink-muted">
          {formatDay(treat.date)}, {formatTime12h(treat.slot)} · table for {treat.guests}
        </p>
      </div>

      <dl className="mt-5 space-y-2 text-sm">
        <Row label={`Set menu × ${treat.guests}`} value={`${formatRupees(quote.setMenu)} / head`} />
        {quote.discountPercent > 0 && (
          <Row
            label={`Off-peak discount (${quote.discountPercent}%)`}
            value={`− ${formatRupees(saved)}`}
            tone="text-success"
          />
        )}
        <Row label="Taxes and service" value="Included" />
        <div className="flex justify-between border-t border-line pt-2 text-base font-extrabold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatRupees(quote.total)}</dd>
        </div>
      </dl>

      <fieldset className="mt-6">
        <legend className="text-sm font-bold">Who pays?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <SplitOption
            isActive={splitMode === "equal"}
            onClick={() => setSplitMode("equal")}
            icon={Users}
            title="Split equally"
            detail={`About ${formatRupees(share)} each, UPI requests sent`}
          />
          <SplitOption
            isActive={splitMode === "host"}
            onClick={() => setSplitMode("host")}
            icon={Crown}
            title={`${treat.host.split(" ")[0]} pays`}
            detail="It's your treat. One payment."
          />
        </div>
      </fieldset>

      {quote.perHead > treat.budgetPerHead && (
        <p className="mt-4 rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">
          {formatRupees(quote.perHead - treat.budgetPerHead)} a head over your budget.
        </p>
      )}
      <p className="mt-4 flex items-center gap-1.5 text-xs text-ink-faint">
        <Wallet className="size-3.5" /> No money moves in this prototype.
      </p>
    </Sheet>
  );
};

const Row = ({ label, value, tone }: { label: string; value: string; tone?: string }) => (
  <div className="flex justify-between text-ink-muted">
    <dt>{label}</dt>
    <dd className={cn("tabular-nums", tone)}>{value}</dd>
  </div>
);

const SplitOption = ({
  isActive,
  onClick,
  icon: Icon,
  title,
  detail,
}: {
  isActive: boolean;
  onClick: () => void;
  icon: typeof Users;
  title: string;
  detail: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={isActive}
    className={cn(
      "rounded-2xl p-3 text-left ring-1 transition-colors",
      isActive ? "bg-[#7b2ff7]/10 ring-2 ring-[#7b2ff7]" : "ring-line hover:bg-surface-muted",
    )}
  >
    <Icon className={cn("size-5", isActive ? "text-[#7b2ff7]" : "text-ink-faint")} />
    <p className="mt-1.5 text-sm font-extrabold">{title}</p>
    <p className="text-xs text-ink-muted">{detail}</p>
  </button>
);
