"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { VegMark } from "@/components/ui/veg-mark";
import { getCampus } from "@/lib/data";
import { BudgetChoicePicker } from "@/components/fest/budget-choice-picker";
import { computeBill } from "@/lib/fest/billing";
import {
  budgetChoices,
  budgetNeededFor,
  cheapestFullMealCost,
  type BudgetChoiceId,
} from "@/lib/fest/budget-optimizer";
import { PER_HEAD_CAP } from "@/lib/fest/policy";
import { useFest } from "@/lib/store/fest";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/cn";

const STEPS = ["The event", "Guests and budget", "Review"] as const;
const PER_HEAD_PRESETS = [150, 200, 250, 300];
const MIN_GUESTS = 10;
const MIN_PER_HEAD = 60;

const noopSubscribe = () => () => {};
const isoDateInDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

/** A week from today on the client; empty during prerender so server and client HTML match. */
const useDefaultDate = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => isoDateInDays(7),
    () => "",
  );

export const NewEventWizard = () => {
  const router = useRouter();
  const createEvent = useFest((state) => state.createEvent);
  const campus = getCampus();
  const defaultDate = useDefaultDate();
  const ids = {
    club: useId(),
    name: useId(),
    date: useId(),
    time: useId(),
    venue: useId(),
    guests: useId(),
    budget: useId(),
    veg: useId(),
  };

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [club, setClub] = useState(campus.clubs[0]);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [serveTime, setServeTime] = useState("13:00");
  const [venueId, setVenueId] = useState(campus.venues[0].id);
  const [headcount, setHeadcount] = useState(150);
  const [budget, setBudget] = useState(150 * 200);
  const [vegShare, setVegShare] = useState(0.6);
  const [pickedChoiceId, setPickedChoiceId] = useState<BudgetChoiceId>();
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const eventDate = date || defaultDate;
  const venue = campus.venues.find((candidate) => candidate.id === venueId)!;
  const perHead = Math.round(budget / Math.max(1, headcount));

  const errors = {
    name: name.trim().length < 3 ? "Give the event a name, like “Hackathon Night Dinner”." : "",
    date: !eventDate ? "Pick a date." : "",
    headcount: headcount < MIN_GUESTS ? `Fest orders start at ${MIN_GUESTS} guests.` : "",
    budget:
      perHead < MIN_PER_HEAD
        ? `That is ₹${perHead} per guest. Plan at least ₹${MIN_PER_HEAD} per guest.`
        : "",
  };
  const stepFields: (keyof typeof errors)[][] = [["name", "date"], ["headcount", "budget"], []];
  const stepIsValid = stepFields[step].every((field) => !errors[field]);

  const goTo = (next: number) => {
    if (next > step && !stepIsValid) {
      setTouched((current) => ({
        ...current,
        ...Object.fromEntries(stepFields[step].map((field) => [field, true])),
      }));
      return;
    }
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const plan = budgetChoices({ headcount, budget, vegShare });
  // Default to a plan that feeds everyone within budget; never silently pick one that is over.
  const defaultChoice =
    plan.choices.find((choice) => choice.id === "full" && choice.fitsBudget) ??
    plan.choices.find((choice) => choice.id === "mix") ??
    plan.choices.find((choice) => choice.fitsBudget) ??
    plan.choices[0];
  const chosen = plan.choices.find((choice) => choice.id === pickedChoiceId) ?? defaultChoice;
  const preview = computeBill(chosen.lines);
  const fullMealCost = budgetNeededFor(cheapestFullMealCost({ headcount, vegShare }));

  const submit = () => {
    const id = createEvent({
      club,
      name: name.trim(),
      date: eventDate,
      serveTime,
      venueId,
      headcount,
      budget,
      vegShare,
      lines: chosen.lines,
    });
    router.push(`/fest/${id}`);
  };

  const fieldError = (field: keyof typeof errors) =>
    touched[field] && errors[field] ? (
      <p className="mt-1.5 text-sm text-danger">{errors[field]}</p>
    ) : null;

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 pb-20 sm:px-6">
      <Link
        href="/fest"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand"
      >
        <ArrowLeft className="size-4" /> Fest Desk
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Plan a fest order</h1>

      <ol className="mt-6 grid grid-cols-3 gap-2" aria-label="Steps">
        {STEPS.map((label, index) => (
          <li key={label}>
            <div className="h-1.5 overflow-hidden rounded-pill bg-surface-muted">
              <motion.div
                className="h-full rounded-pill bg-brand"
                initial={false}
                animate={{ width: index <= step ? "100%" : "0%" }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <p
              className={cn(
                "mt-2 text-xs font-bold sm:text-sm",
                index === step ? "text-ink" : "text-ink-faint",
              )}
              aria-current={index === step ? "step" : undefined}
            >
              {index < step ? <Check className="mr-1 inline size-3.5 text-success" /> : null}
              {label}
            </p>
          </li>
        ))}
      </ol>

      <div className="relative mt-8 overflow-hidden">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={step}
            custom={direction}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -40 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {step === 0 && (
              <>
                <Field label="Club" htmlFor={ids.club}>
                  <select
                    id={ids.club}
                    value={club}
                    onChange={(e) => setClub(e.target.value)}
                    className={inputClass}
                  >
                    {campus.clubs.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Event name" htmlFor={ids.name}>
                  <input
                    id={ids.name}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                    placeholder="e.g. Hackathon Night Dinner"
                    className={inputClass}
                  />
                  {fieldError("name")}
                </Field>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <Field label="Date" htmlFor={ids.date}>
                    <input
                      id={ids.date}
                      type="date"
                      value={eventDate}
                      onChange={(e) => setDate(e.target.value)}
                      className={inputClass}
                    />
                    {fieldError("date")}
                  </Field>
                  <Field label="Serve food at" htmlFor={ids.time}>
                    <input
                      id={ids.time}
                      type="time"
                      value={serveTime}
                      onChange={(e) => setServeTime(e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                </div>
                <Field label="Venue" htmlFor={ids.venue}>
                  <select
                    id={ids.venue}
                    value={venueId}
                    onChange={(e) => setVenueId(e.target.value)}
                    className={inputClass}
                  >
                    {campus.venues.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name} (seats {option.capacity})
                      </option>
                    ))}
                  </select>
                </Field>
              </>
            )}

            {step === 1 && (
              <>
                <Field label="How many guests?" htmlFor={ids.guests}>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min={MIN_GUESTS}
                      max={1000}
                      step={10}
                      value={headcount}
                      onChange={(e) => setHeadcount(Number(e.target.value))}
                      aria-label="Guests slider"
                      className="flex-1 accent-[#ff5200]"
                    />
                    <input
                      id={ids.guests}
                      type="number"
                      min={MIN_GUESTS}
                      value={headcount}
                      onChange={(e) => setHeadcount(Math.max(0, Number(e.target.value) || 0))}
                      onBlur={() => setTouched((t) => ({ ...t, headcount: true }))}
                      className={cn(inputClass, "w-24 text-center font-bold")}
                    />
                  </div>
                  {fieldError("headcount")}
                  {headcount > venue.capacity && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#a86a00]">
                      <AlertTriangle className="size-4" /> {venue.name} seats {venue.capacity}. Your
                      advisor will see this.
                    </p>
                  )}
                </Field>

                <Field label="Total food budget" htmlFor={ids.budget}>
                  <div className="flex flex-wrap gap-2">
                    {PER_HEAD_PRESETS.map((preset) => (
                      <Chip
                        key={preset}
                        isActive={perHead === preset}
                        onClick={() => setBudget(preset * headcount)}
                      >
                        ₹{preset} / guest
                      </Chip>
                    ))}
                  </div>
                  <div className="mt-3 flex h-12 items-center rounded-xl bg-surface-muted px-4 focus-within:ring-2 focus-within:ring-brand">
                    <span className="font-bold text-ink-muted">₹</span>
                    <input
                      id={ids.budget}
                      type="number"
                      min={0}
                      step={500}
                      value={budget}
                      onChange={(e) => setBudget(Math.max(0, Number(e.target.value) || 0))}
                      onBlur={() => setTouched((t) => ({ ...t, budget: true }))}
                      className="h-full flex-1 bg-transparent pl-1 text-lg font-extrabold tabular-nums outline-none"
                    />
                    <span className="text-sm text-ink-muted">₹{perHead} per guest</span>
                  </div>
                  {fieldError("budget")}
                  {headcount >= MIN_GUESTS && (
                    <p
                      className={cn(
                        "mt-2 text-sm",
                        budget >= fullMealCost ? "text-success" : "text-[#a86a00]",
                      )}
                    >
                      {budget >= fullMealCost
                        ? `Enough for a full meal for all ${headcount} guests.`
                        : `A full meal for ${headcount} guests starts at about ${formatRupees(
                            fullMealCost,
                          )}. Keep your budget: next you choose what it covers.`}
                    </p>
                  )}
                  {perHead > PER_HEAD_CAP && (
                    <p className="mt-1.5 text-sm text-[#a86a00]">
                      College policy caps food at ₹{PER_HEAD_CAP} per guest. Your advisor may push
                      back.
                    </p>
                  )}
                </Field>

                <Field label="Veg guests" htmlFor={ids.veg}>
                  <input
                    id={ids.veg}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(vegShare * 100)}
                    onChange={(e) => setVegShare(Number(e.target.value) / 100)}
                    className="w-full accent-[#1ba672]"
                  />
                  <div className="mt-2 flex h-3 overflow-hidden rounded-pill">
                    <motion.div className="bg-veg" animate={{ width: `${vegShare * 100}%` }} />
                    <motion.div
                      className="bg-nonveg"
                      animate={{ width: `${(1 - vegShare) * 100}%` }}
                    />
                  </div>
                  <p className="mt-2 flex justify-between text-sm font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <VegMark veg /> {Math.round(headcount * vegShare)} veg
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      {headcount - Math.round(headcount * vegShare)} non-veg <VegMark veg={false} />
                    </span>
                  </p>
                </Field>
              </>
            )}

            {step === 2 && (
              <>
                <div className="rounded-3xl bg-surface p-5 ring-1 ring-line">
                  <p className="text-sm font-bold text-brand-ink">{club}</p>
                  <p className="text-xl font-extrabold">{name}</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {eventDate &&
                      new Date(eventDate).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}{" "}
                    at {serveTime} · {venue.name} · {headcount} guests ·{" "}
                    {Math.round(vegShare * 100)}% veg · budget {formatRupees(budget)}
                  </p>
                </div>

                {!plan.coversEveryone && (
                  <div className="rounded-3xl bg-surface p-5 ring-1 ring-line">
                    <p className="font-extrabold">
                      {formatRupees(budget)} won&rsquo;t buy a full meal for {headcount} guests
                    </p>
                    <p className="mb-4 text-sm text-ink-muted">
                      Choose what your budget covers. Every option marked within budget stays under{" "}
                      {formatRupees(budget)}.
                    </p>
                    <BudgetChoicePicker
                      choices={plan.choices}
                      headcount={headcount}
                      budget={budget}
                      selectedId={chosen.id}
                      onSelect={(choice) => setPickedChoiceId(choice.id)}
                    />
                  </div>
                )}

                <div className="rounded-3xl bg-gradient-to-br from-brand-soft to-surface-warm p-5">
                  <p className="flex items-center gap-2 font-extrabold">
                    <Sparkles className="size-4 text-brand-ink" /> Your starting menu
                  </p>
                  <p className="text-sm text-ink-muted">
                    Built by Fit my budget. You can change everything on the next screen.
                  </p>
                  <ul className="mt-4 space-y-2">
                    {preview.lines.map((line, index) => (
                      <motion.li
                        key={line.item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 + index * 0.08 }}
                        className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2"
                      >
                        <span className="text-xl" aria-hidden>
                          {line.item.emoji}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                          {line.item.name}
                          <span className="text-ink-faint"> · {line.restaurant.name}</span>
                        </span>
                        <span className="text-sm font-bold tabular-nums">
                          {formatRupees(line.gross - line.discount)}
                        </span>
                      </motion.li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-3">
                    <span className="text-sm text-ink-muted">Total with GST</span>
                    <span
                      className={cn(
                        "text-lg font-extrabold tabular-nums",
                        chosen.fitsBudget ? "text-success" : "text-danger",
                      )}
                    >
                      {formatRupees(preview.total)}
                    </span>
                  </div>
                  {chosen.fitsBudget ? (
                    <p className="mt-1 text-right text-xs text-ink-muted">
                      {formatRupees(budget - preview.total)} of your budget left
                    </p>
                  ) : (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm text-danger">
                        {formatRupees(preview.total - budget)} over your budget.
                      </p>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setBudget(budgetNeededFor(preview.total))}
                      >
                        Raise budget to {formatRupees(budgetNeededFor(preview.total))}
                      </Button>
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-8 flex gap-3">
        {step > 0 && (
          <Button variant="secondary" size="lg" onClick={() => goTo(step - 1)}>
            <ArrowLeft className="size-4" /> Back
          </Button>
        )}
        {step < STEPS.length - 1 ? (
          <Button size="lg" className="flex-1" onClick={() => goTo(step + 1)}>
            Continue <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button size="lg" className="flex-1" onClick={submit} disabled={!chosen.fitsBudget}>
            <Wand2 className="size-4" /> Create event and open menu
          </Button>
        )}
      </div>
    </div>
  );
};

const inputClass =
  "h-12 w-full rounded-xl bg-surface-muted px-4 text-base outline-none focus:ring-2 focus:ring-brand";

const Field = ({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) => (
  <div>
    <label htmlFor={htmlFor} className="mb-2 block text-sm font-bold">
      {label}
    </label>
    {children}
  </div>
);
