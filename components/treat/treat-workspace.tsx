"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "motion/react";
import { ArrowLeft, CalendarDays, CalendarCheck, Clock, Leaf, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { MatchCard } from "@/components/treat/match-card";
import { VotePanel } from "@/components/treat/vote-panel";
import { OffPeakHeatmap } from "@/components/treat/offpeak-heatmap";
import { BookingSheet } from "@/components/treat/booking-sheet";
import { BookingConfirmation } from "@/components/treat/booking-confirmation";
import { getRestaurantById } from "@/lib/data";
import { MAX_SHORTLIST, addDays, rankRestaurants } from "@/lib/treat/planner";
import { tallyVotes } from "@/lib/treat/votes";
import { OCCASIONS, type Treat } from "@/lib/treat/types";
import { useTreats } from "@/lib/store/treat";
import { useHydrated } from "@/lib/use-hydrated";
import { formatDay, formatRupees, formatTime12h } from "@/lib/format";
import { cn } from "@/lib/cn";

const MIN_GUESTS = 2;
const BUDGET = { min: 150, max: 800, step: 25 };

export const TreatWorkspace = ({ id }: { id: string }) => {
  const isHydrated = useHydrated(useTreats);
  const treat = useTreats((state) => state.treats.find((candidate) => candidate.id === id));

  if (!isHydrated) return <WorkspaceSkeleton />;
  if (!treat) return <TreatNotFound />;
  return <Workspace treat={treat} />;
};

const todayIso = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

/** Show the week that contains the treat date, starting today when possible. */
const heatmapStart = (treatDate: string) => {
  const today = todayIso();
  return treatDate > addDays(today, 6) ? addDays(treatDate, -3) : today;
};

const Workspace = ({ treat }: { treat: Treat }) => {
  const updatePlan = useTreats((state) => state.updatePlan);
  const toggleShortlist = useTreats((state) => state.toggleShortlist);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [bookId, setBookId] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);

  const occasion = OCCASIONS.find((entry) => entry.id === treat.occasion);
  const { matches, tooSmallCount } = rankRestaurants(treat);
  const tally = tallyVotes(treat.shortlist, treat.votes);
  const leaderId = tally[0]?.count ? tally[0].restaurantId : treat.shortlist[0];
  const focused =
    getRestaurantById(focusId ?? leaderId ?? matches[0]?.restaurant.id ?? "") ??
    matches[0]?.restaurant;
  const chosenId = bookId && treat.shortlist.includes(bookId) ? bookId : leaderId;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6">
      <Link
        href="/treat"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-[#7b2ff7]"
      >
        <ArrowLeft className="size-4" /> All treats
      </Link>

      <header className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#7b2ff7]">
            {occasion?.emoji} {occasion?.label} treat · hosted by {treat.host}
          </p>
          <h1 className="mt-0.5 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            {treat.title}
          </h1>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4 text-ink-faint" /> {formatDay(treat.date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-ink-faint" /> {formatTime12h(treat.slot)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4 text-ink-faint" /> {treat.guests} people
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              {formatRupees(treat.budgetPerHead)} a head
            </span>
          </p>
        </div>
        <span
          className={cn(
            "rounded-pill px-3 py-1 text-sm font-bold",
            treat.booking ? "bg-success/10 text-success" : "bg-[#7b2ff7]/10 text-[#7b2ff7]",
          )}
        >
          {treat.booking ? "Booked" : "Voting open"}
        </span>
      </header>

      <div className="mt-8">
        {treat.booking ? (
          <BookingConfirmation treat={treat} booking={treat.booking} />
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="space-y-5">
              <section className="grid grid-cols-1 gap-5 rounded-3xl bg-surface p-5 ring-1 ring-line sm:grid-cols-[1fr_auto]">
                <div>
                  <label htmlFor="treat-budget" className="flex justify-between text-sm font-bold">
                    Budget per head
                    <span className="text-[#7b2ff7] tabular-nums">
                      {formatRupees(treat.budgetPerHead)}
                    </span>
                  </label>
                  <input
                    id="treat-budget"
                    type="range"
                    min={BUDGET.min}
                    max={BUDGET.max}
                    step={BUDGET.step}
                    value={treat.budgetPerHead}
                    onChange={(event) =>
                      updatePlan(treat.id, { budgetPerHead: Number(event.target.value) })
                    }
                    className="mt-3 w-full accent-[#7b2ff7]"
                  />
                  <p className="mt-1 text-xs text-ink-faint">Drag it: the list re-ranks live.</p>
                </div>
                <div className="flex flex-wrap items-end gap-3">
                  <div>
                    <p className="mb-1.5 text-sm font-bold">People</p>
                    <QuantityStepper
                      value={treat.guests}
                      onChange={(guests) =>
                        updatePlan(treat.id, { guests: Math.max(MIN_GUESTS, guests) })
                      }
                      label="people"
                    />
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={treat.vegOnly}
                    onClick={() => updatePlan(treat.id, { vegOnly: !treat.vegOnly })}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-bold ring-1 transition-colors",
                      treat.vegOnly
                        ? "bg-veg text-white ring-veg"
                        : "ring-line hover:bg-surface-muted",
                    )}
                  >
                    <Leaf className="size-4" /> Pure veg
                  </button>
                </div>
              </section>

              <div className="flex items-end justify-between">
                <h2 className="text-xl font-extrabold">
                  {matches.length} places can seat {treat.guests}
                </h2>
                <p className="text-sm text-ink-muted">
                  {treat.shortlist.length} of {MAX_SHORTLIST} on the vote
                </p>
              </div>
              {tooSmallCount > 0 && (
                <p className="-mt-3 text-sm text-ink-faint">
                  {tooSmallCount} smaller {tooSmallCount === 1 ? "place is" : "places are"} hidden
                  because they cannot seat your group.
                </p>
              )}

              {matches.length === 0 ? (
                <div className="rounded-3xl bg-surface-muted p-10 text-center">
                  <p className="font-bold">No place can seat {treat.guests} together</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    Try fewer people or turn off pure veg.
                  </p>
                </div>
              ) : (
                <ul data-demo="treat-matches" className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <AnimatePresence initial={false}>
                    {matches.map((match, index) => (
                      <MatchCard
                        key={match.restaurant.id}
                        match={match}
                        rank={index + 1}
                        isShortlisted={treat.shortlist.includes(match.restaurant.id)}
                        isShortlistFull={treat.shortlist.length >= MAX_SHORTLIST}
                        isFocused={focused?.id === match.restaurant.id}
                        onToggle={() => toggleShortlist(treat.id, match.restaurant.id)}
                        onFocus={() => setFocusId(match.restaurant.id)}
                      />
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            <aside className="space-y-5">
              <div data-demo="vote-panel">
                <VotePanel treat={treat} />
              </div>

              {treat.shortlist.length > 0 && chosenId && (
                <section className="rounded-3xl bg-surface p-5 ring-1 ring-line">
                  <p className="text-sm font-bold">Book a table</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {treat.shortlist.map((restaurantId) => {
                      const restaurant = getRestaurantById(restaurantId);
                      return (
                        <button
                          key={restaurantId}
                          type="button"
                          aria-pressed={chosenId === restaurantId}
                          onClick={() => setBookId(restaurantId)}
                          className={cn(
                            "rounded-pill px-3 py-1.5 text-sm font-semibold ring-1 transition-colors",
                            chosenId === restaurantId
                              ? "bg-ink text-white ring-ink"
                              : "ring-line hover:bg-surface-muted",
                          )}
                        >
                          {restaurant?.emoji} {restaurant?.name}
                          {restaurantId === leaderId && tally[0]?.count ? " 👑" : ""}
                        </button>
                      );
                    })}
                  </div>
                  <Button
                    size="lg"
                    className="mt-4 w-full bg-[#7b2ff7] hover:bg-[#6a22e0]"
                    onClick={() => setIsBooking(true)}
                  >
                    <CalendarCheck className="size-4" /> Book {getRestaurantById(chosenId)?.name}
                  </Button>
                  <BookingSheet
                    treat={treat}
                    restaurantId={chosenId}
                    isOpen={isBooking}
                    onOpenChange={setIsBooking}
                  />
                </section>
              )}
              {focused?.dineout && (
                <section
                  data-demo="heatmap"
                  className="rounded-3xl bg-surface p-5 ring-1 ring-line"
                >
                  <h2 className="text-lg font-extrabold">When is it cheapest?</h2>
                  <p className="mb-3 text-sm text-ink-muted">
                    {focused.emoji} {focused.name}: price per head for {treat.guests}. Tap a cell to
                    move the treat.
                  </p>
                  <OffPeakHeatmap
                    restaurant={focused}
                    guests={treat.guests}
                    budgetPerHead={treat.budgetPerHead}
                    startDate={heatmapStart(treat.date)}
                    selected={{ date: treat.date, slot: treat.slot }}
                    onSelect={(date, slot) => updatePlan(treat.id, { date, slot })}
                  />
                </section>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

const WorkspaceSkeleton = () => (
  <div className="mx-auto max-w-6xl animate-pulse px-4 pt-6 sm:px-6" aria-label="Loading treat">
    <div className="h-4 w-24 rounded bg-surface-muted" />
    <div className="mt-6 h-10 w-2/3 rounded-lg bg-surface-muted" />
    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_400px]">
      <div className="h-96 rounded-3xl bg-surface-muted" />
      <div className="h-72 rounded-3xl bg-surface-muted" />
    </div>
  </div>
);

const TreatNotFound = () => (
  <section className="mx-auto max-w-md px-4 py-24 text-center">
    <p className="text-6xl" aria-hidden>
      🎉
    </p>
    <h1 className="mt-4 text-2xl font-extrabold">We could not find this treat</h1>
    <p className="mt-2 text-ink-muted">
      Treats are saved in this browser. It may have been made on another device.
    </p>
    <Link
      href="/treat"
      className="mt-6 inline-flex h-11 items-center rounded-xl bg-[#7b2ff7] px-5 text-sm font-bold text-white"
    >
      Go to Treat Planner
    </Link>
  </section>
);
