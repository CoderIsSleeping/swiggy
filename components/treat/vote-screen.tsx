"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, PartyPopper, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VoteBars } from "@/components/treat/vote-bars";
import { getRestaurantById } from "@/lib/data";
import { quoteFor } from "@/lib/treat/planner";
import { tallyVotes } from "@/lib/treat/votes";
import { OCCASIONS } from "@/lib/treat/types";
import { useTreats } from "@/lib/store/treat";
import { useHydrated } from "@/lib/use-hydrated";
import { formatDay, formatRupees, formatTime12h } from "@/lib/format";
import { cn } from "@/lib/cn";

/** What a friend sees after scanning the QR code: pick one place, see the live result. */
export const VoteScreen = ({ id }: { id: string }) => {
  const isHydrated = useHydrated(useTreats);
  const treat = useTreats((state) => state.treats.find((candidate) => candidate.id === id));
  const castVote = useTreats((state) => state.castVote);
  const [name, setName] = useState("");
  const [choice, setChoice] = useState<string | null>(null);
  const [votedAs, setVotedAs] = useState<string | null>(null);
  const [error, setError] = useState("");
  const nameId = useId();

  if (!isHydrated) {
    return (
      <div className="mx-auto mt-10 h-[500px] max-w-md animate-pulse rounded-3xl bg-surface-muted" />
    );
  }
  if (!treat) {
    return (
      <p className="mx-auto max-w-md px-4 py-24 text-center text-ink-muted">
        This vote link is not valid in this browser.
      </p>
    );
  }

  const occasion = OCCASIONS.find((entry) => entry.id === treat.occasion);
  const tally = tallyVotes(treat.shortlist, treat.votes);
  const isClosed = Boolean(treat.booking);

  const submit = () => {
    if (!name.trim()) return setError("Add your name so the host knows who voted.");
    if (!choice) return setError("Pick one place.");
    castVote(treat.id, name.trim(), choice);
    setVotedAs(name.trim());
    setError("");
  };

  return (
    <div className="min-h-full bg-gradient-to-b from-[#7b2ff7]/10 to-transparent pb-16">
      <div className="mx-auto max-w-md px-4 pt-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-surface p-6 text-center shadow-card ring-1 ring-line"
        >
          <p className="text-5xl" aria-hidden>
            {occasion?.emoji}
          </p>
          <p className="mt-3 text-sm font-bold text-[#7b2ff7]">{treat.host} invited you</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">{treat.title}</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {formatDay(treat.date)}, {formatTime12h(treat.slot)} · {treat.guests} people
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {votedAs || isClosed ? (
            <motion.section
              key="result"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-5 rounded-3xl bg-surface p-6 ring-1 ring-line"
            >
              <p className="flex items-center gap-2 font-extrabold">
                <PartyPopper className="size-5 text-[#7b2ff7]" />
                {isClosed
                  ? `Booked at ${getRestaurantById(treat.booking!.restaurantId)?.name}!`
                  : `Thanks, ${votedAs}! Your vote is in.`}
              </p>
              <p className="mb-4 text-sm text-ink-muted">Live result</p>
              <VoteBars tally={tally} />
              {!isClosed && (
                <button
                  type="button"
                  onClick={() => setVotedAs(null)}
                  className="mt-5 text-sm font-semibold text-[#7b2ff7]"
                >
                  Change my vote
                </button>
              )}
            </motion.section>
          ) : (
            <motion.section key="form" exit={{ opacity: 0, y: -8 }} className="mt-5 space-y-4">
              <div>
                <label htmlFor={nameId} className="text-sm font-bold">
                  Your name
                </label>
                <input
                  id={nameId}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Zoya"
                  className="mt-1.5 h-12 w-full rounded-xl bg-surface px-4 ring-1 ring-line outline-none focus:ring-2 focus:ring-[#7b2ff7]"
                />
              </div>

              <fieldset>
                <legend className="text-sm font-bold">Where should we go?</legend>
                <div className="mt-2 space-y-2">
                  {treat.shortlist.map((restaurantId, index) => {
                    const restaurant = getRestaurantById(restaurantId);
                    if (!restaurant) return null;
                    const quote = quoteFor(
                      restaurant,
                      treat.guests,
                      treat.budgetPerHead,
                      treat.date,
                      treat.slot,
                    );
                    const isChosen = choice === restaurantId;
                    return (
                      <motion.button
                        key={restaurantId}
                        type="button"
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + index * 0.07 }}
                        whileTap={{ scale: 0.98 }}
                        aria-pressed={isChosen}
                        onClick={() => setChoice(restaurantId)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-2xl bg-surface p-3 text-left ring-1 transition-shadow",
                          isChosen ? "shadow-card ring-2 ring-[#7b2ff7]" : "ring-line",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-2xl",
                            restaurant.gradient,
                          )}
                        >
                          {restaurant.emoji}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-extrabold">{restaurant.name}</span>
                          <span className="flex items-center gap-1 text-xs text-ink-muted">
                            <Star className="size-3 fill-success text-success" />{" "}
                            {restaurant.rating} · {restaurant.cuisines.slice(0, 2).join(", ")} ·{" "}
                            {formatRupees(quote.perHead)}/head
                          </span>
                        </span>
                        <span
                          className={cn(
                            "grid size-6 shrink-0 place-items-center rounded-full ring-2",
                            isChosen ? "bg-[#7b2ff7] text-white ring-[#7b2ff7]" : "ring-line",
                          )}
                        >
                          {isChosen && <Check className="size-3.5" strokeWidth={3} />}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </fieldset>

              {error && <p className="text-sm text-danger">{error}</p>}
              <Button size="lg" className="w-full bg-[#7b2ff7] hover:bg-[#6a22e0]" onClick={submit}>
                Cast my vote
              </Button>
            </motion.section>
          )}
        </AnimatePresence>

        <p className="mt-8 text-center text-xs text-ink-faint">
          <Link href={`/treat/${treat.id}`} className="underline">
            Host view
          </Link>{" "}
          · Swiggy Dineout treat (demo)
        </p>
      </div>
    </div>
  );
};
