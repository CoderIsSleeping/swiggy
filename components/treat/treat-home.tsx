"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, CalendarCheck, Leaf, RotateCcw, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { getRestaurantById } from "@/lib/data";
import { TIME_SLOTS, addDays, isOffPeak, rankRestaurants } from "@/lib/treat/planner";
import { OCCASIONS, type Occasion } from "@/lib/treat/types";
import { DEMO_TREAT_ID, useTreats } from "@/lib/store/treat";
import { useHydrated } from "@/lib/use-hydrated";
import { formatDay, formatRupees, formatTime12h } from "@/lib/format";
import { cn } from "@/lib/cn";

const BUDGET_PRESETS = [250, 350, 450, 600];
const noopSubscribe = () => () => {};
const todayIso = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};
/** Today on the client; empty during prerender so server and client HTML match. */
const useToday = () => useSyncExternalStore(noopSubscribe, todayIso, () => "");

const firstName = (name: string) => name.trim().split(" ")[0] || "My";

export const TreatHome = () => {
  const router = useRouter();
  const isHydrated = useHydrated(useTreats);
  const treats = useTreats((state) => state.treats);
  const createTreat = useTreats((state) => state.createTreat);
  const resetDemo = useTreats((state) => state.resetDemo);
  const today = useToday();
  const ids = { host: useId(), guests: useId(), budget: useId() };

  const [occasion, setOccasion] = useState<Occasion>("birthday");
  const [host, setHost] = useState("");
  const [guests, setGuests] = useState(12);
  const [budgetPerHead, setBudgetPerHead] = useState(350);
  const [dayOffset, setDayOffset] = useState(2);
  const [slot, setSlot] = useState<string>("16:00");
  const [vegOnly, setVegOnly] = useState(false);
  const [hostError, setHostError] = useState("");
  const hostInputRef = useRef<HTMLInputElement>(null);

  const days = today ? Array.from({ length: 7 }, (_, offset) => addDays(today, offset)) : [];
  const date = days[dayOffset] ?? "";
  const plan = { guests, budgetPerHead, date: date || "2026-12-21", slot, vegOnly };
  const { matches } = rankRestaurants(plan);
  const fitting = matches.filter((match) => match.fitsBudget && match.hasSeats);
  const occasionMeta = OCCASIONS.find((entry) => entry.id === occasion)!;

  const submit = () => {
    if (!host.trim()) {
      setHostError("Add your name. Friends see it on the invite.");
      // The name box is far above the button, so bring it into view and put the cursor in it.
      hostInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      hostInputRef.current?.focus({ preventScroll: true });
      return;
    }
    const id = createTreat({
      occasion,
      title: `${firstName(host)}'s ${occasionMeta.label} Treat`,
      host: host.trim(),
      guests,
      budgetPerHead,
      date,
      slot,
      vegOnly,
    });
    router.push(`/treat/${id}`);
  };

  return (
    <div className="pb-20">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#7b2ff7] to-[#c86dd7] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 -right-6 text-[200px] leading-none opacity-15 select-none"
        >
          🎉
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <p className="text-sm font-bold tracking-wider uppercase opacity-90">Treat Planner</p>
          <h1 className="mt-2 max-w-2xl text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
            Throw the treat. Skip the bill shock.
          </h1>
          <p className="mt-4 max-w-xl text-white/85">
            Set a budget per head, see Dineout places that fit and can seat everyone, let friends
            vote and split the bill in one tap.
          </p>
          <Link
            href={`/treat/${DEMO_TREAT_ID}`}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-white/15 px-5 text-sm font-bold ring-1 ring-white/40 hover:bg-white/25"
          >
            Open the demo treat <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <div className="relative mx-auto -mt-8 grid max-w-6xl grid-cols-1 items-start gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="space-y-6 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line sm:p-7">
          <div>
            <p className="mb-2 text-sm font-bold">What&apos;s the occasion?</p>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map((entry) => (
                <Chip
                  key={entry.id}
                  isActive={occasion === entry.id}
                  onClick={() => setOccasion(entry.id)}
                >
                  <span aria-hidden>{entry.emoji}</span> {entry.label}
                </Chip>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor={ids.host} className="mb-2 block text-sm font-bold">
                Your name
              </label>
              <input
                ref={hostInputRef}
                id={ids.host}
                aria-invalid={Boolean(hostError)}
                aria-describedby={hostError ? `${ids.host}-error` : undefined}
                value={host}
                onChange={(event) => {
                  setHost(event.target.value);
                  if (hostError) setHostError("");
                }}
                placeholder="e.g. Kabir Rao"
                className="h-12 w-full rounded-xl bg-surface-muted px-4 outline-none focus:ring-2 focus:ring-[#7b2ff7]"
              />
              {hostError && (
                <p id={`${ids.host}-error`} className="mt-1.5 text-sm text-danger">
                  {hostError}
                </p>
              )}
            </div>
            <div>
              <label htmlFor={ids.guests} className="mb-2 flex justify-between text-sm font-bold">
                People, including you <span className="text-[#7b2ff7] tabular-nums">{guests}</span>
              </label>
              <input
                id={ids.guests}
                type="range"
                min={2}
                max={60}
                value={guests}
                onChange={(event) => setGuests(Number(event.target.value))}
                className="mt-3 w-full accent-[#7b2ff7]"
              />
            </div>
          </div>

          <div>
            <label htmlFor={ids.budget} className="mb-2 flex justify-between text-sm font-bold">
              Budget per head
              <span className="text-[#7b2ff7] tabular-nums">
                {formatRupees(budgetPerHead)} · {formatRupees(budgetPerHead * guests)} total
              </span>
            </label>
            <div className="flex flex-wrap gap-2">
              {BUDGET_PRESETS.map((preset) => (
                <Chip
                  key={preset}
                  isActive={budgetPerHead === preset}
                  onClick={() => setBudgetPerHead(preset)}
                >
                  ₹{preset}
                </Chip>
              ))}
            </div>
            <input
              id={ids.budget}
              type="range"
              min={150}
              max={800}
              step={25}
              value={budgetPerHead}
              onChange={(event) => setBudgetPerHead(Number(event.target.value))}
              className="mt-3 w-full accent-[#7b2ff7]"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-bold">When?</p>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {days.map((day, offset) => (
                <Chip
                  key={day}
                  isActive={dayOffset === offset}
                  onClick={() => setDayOffset(offset)}
                >
                  {offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : formatDay(day)}
                </Chip>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {TIME_SLOTS.map((option) => {
                const isDeal = date ? isOffPeak(date, option) : false;
                return (
                  <Chip key={option} isActive={slot === option} onClick={() => setSlot(option)}>
                    {formatTime12h(option)}
                    {isDeal && (
                      <span
                        className={cn(
                          "text-[10px] font-extrabold",
                          slot === option ? "text-white" : "text-success",
                        )}
                      >
                        DEAL
                      </span>
                    )}
                  </Chip>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-ink-faint">
              Weekdays 3 to 6 pm are off-peak: up to 30% off.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <button
              type="button"
              role="switch"
              aria-checked={vegOnly}
              onClick={() => setVegOnly((current) => !current)}
              className={cn(
                "inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-bold ring-1 transition-colors",
                vegOnly ? "bg-veg text-white ring-veg" : "ring-line hover:bg-surface-muted",
              )}
            >
              <Leaf className="size-4" /> Pure veg places only
            </button>
            <Button
              size="lg"
              onClick={submit}
              disabled={!date}
              className="bg-[#7b2ff7] hover:bg-[#6a22e0]"
            >
              <Sparkles className="size-4" /> Find places
            </Button>
            {hostError && (
              <p role="alert" className="w-full text-right text-sm font-semibold text-danger">
                Add your name above to continue.
              </p>
            )}
          </div>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-3xl bg-ink p-5 text-white">
            <p className="text-sm text-white/70">Live preview</p>
            <p className="mt-1 text-4xl font-extrabold tabular-nums">
              {today ? <AnimatedNumber value={fitting.length} /> : "–"}
              <span className="ml-2 text-base font-semibold text-white/70">
                {fitting.length === 1 ? "place fits" : "places fit"}
              </span>
            </p>
            <p className="mt-1 text-sm text-white/70">
              Under {formatRupees(budgetPerHead)} a head with a free table for {guests}
            </p>
            <ul className="mt-4 space-y-2">
              {fitting.slice(0, 3).map((match) => (
                <motion.li
                  key={match.restaurant.id}
                  layout
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm"
                >
                  <span aria-hidden>{match.restaurant.emoji}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold">
                    {match.restaurant.name}
                  </span>
                  <span className="text-white/80 tabular-nums">
                    {formatRupees(match.quote.perHead)}
                  </span>
                </motion.li>
              ))}
            </ul>
            {today && fitting.length === 0 && (
              <p className="mt-3 text-sm text-[#ffb347]">
                Nothing fits yet. Raise the budget or try an off-peak slot.
              </p>
            )}
          </div>

          <div className="rounded-3xl bg-surface p-5 ring-1 ring-line">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold">Your treats</h2>
              <button
                type="button"
                onClick={resetDemo}
                className="inline-flex items-center gap-1 text-xs font-semibold text-ink-faint hover:text-[#7b2ff7]"
              >
                <RotateCcw className="size-3" /> Reset demo
              </button>
            </div>
            {!isHydrated ? (
              <div className="mt-3 h-24 animate-pulse rounded-xl bg-surface-muted" />
            ) : (
              <ul className="mt-3 space-y-2">
                {treats.map((treat) => {
                  const booked = treat.booking
                    ? getRestaurantById(treat.booking.restaurantId)
                    : null;
                  return (
                    <li key={treat.id}>
                      <Link
                        href={`/treat/${treat.id}`}
                        className="flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-surface-muted"
                      >
                        <span className="grid size-10 place-items-center rounded-xl bg-[#7b2ff7]/10 text-xl">
                          {OCCASIONS.find((entry) => entry.id === treat.occasion)?.emoji}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold">{treat.title}</span>
                          <span className="flex items-center gap-1 text-xs text-ink-muted">
                            {booked ? (
                              <>
                                <CalendarCheck className="size-3 text-success" /> {booked.name}
                              </>
                            ) : (
                              <>
                                <Users className="size-3" />{" "}
                                {new Set(treat.votes.map((vote) => vote.guest)).size} votes so far
                              </>
                            )}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
