import type { Vote } from "./types";

/** Live vote count for the shortlist, most votes first. Votes for places not on the list are ignored. */
export type Tally = { restaurantId: string; count: number; share: number };

export const tallyVotes = (shortlist: string[], votes: Vote[]): Tally[] => {
  const counts = new Map(shortlist.map((id) => [id, 0]));
  for (const vote of votes) {
    if (counts.has(vote.restaurantId)) {
      counts.set(vote.restaurantId, (counts.get(vote.restaurantId) ?? 0) + 1);
    }
  }
  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  return [...counts]
    .map(([restaurantId, count]) => ({
      restaurantId,
      count,
      share: total === 0 ? 0 : count / total,
    }))
    .sort((a, b) => b.count - a.count);
};
