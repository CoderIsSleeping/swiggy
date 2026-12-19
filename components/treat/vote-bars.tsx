"use client";

import { motion } from "motion/react";
import { Crown } from "lucide-react";
import { getRestaurantById } from "@/lib/data";
import type { Tally } from "@/lib/treat/votes";
import { cn } from "@/lib/cn";

/** Live vote race: bars grow and swap places as votes come in. */
export const VoteBars = ({ tally }: { tally: Tally[] }) => {
  const totalVotes = tally.reduce((sum, entry) => sum + entry.count, 0);
  const leaderCount = tally[0]?.count ?? 0;

  if (tally.length === 0) {
    return <p className="text-sm text-ink-muted">Add places to the vote to start the race.</p>;
  }

  return (
    <ol className="space-y-2.5">
      {tally.map((entry) => {
        const restaurant = getRestaurantById(entry.restaurantId);
        const isLeader = totalVotes > 0 && entry.count === leaderCount;
        return (
          <motion.li
            key={entry.restaurantId}
            layout
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
          >
            <div className="flex items-center justify-between text-sm">
              <span className="flex min-w-0 items-center gap-1.5 font-bold">
                <span aria-hidden>{restaurant?.emoji}</span>
                <span className="truncate">{restaurant?.name}</span>
                {isLeader && (
                  <Crown className="size-3.5 shrink-0 text-[#f5a623]" aria-label="Leading" />
                )}
              </span>
              <span className="shrink-0 text-ink-muted tabular-nums">
                {entry.count} {entry.count === 1 ? "vote" : "votes"}
              </span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-pill bg-surface-muted">
              <motion.div
                className={cn("h-full rounded-pill", isLeader ? "bg-[#7b2ff7]" : "bg-[#c86dd7]/60")}
                initial={false}
                animate={{ width: `${Math.max(entry.share * 100, entry.count > 0 ? 4 : 0)}%` }}
                transition={{ type: "spring", stiffness: 140, damping: 20 }}
              />
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
};
