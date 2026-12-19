import type { Payment, SplitMode, Vote } from "./types";

/**
 * Who pays what. In "equal" mode everyone pays the same whole-rupee share and the host
 * covers the few rupees left over, so the shares always add up to the total.
 */
export const splitBill = (
  total: number,
  host: string,
  guestNames: string[],
  mode: SplitMode,
): Payment[] => {
  if (mode === "host") return [{ name: host, amount: total, status: "host" }];

  const people = [host, ...guestNames];
  const share = Math.floor(total / people.length);
  const remainder = total - share * people.length;
  return people.map((name, index) =>
    index === 0
      ? { name, amount: share + remainder, status: "host" }
      : { name, amount: share, status: "requested" },
  );
};

/** Guest names for the split: voters first, then "Friend 1", "Friend 2"... up to the headcount. */
export const guestNamesFor = (votes: Vote[], host: string, guests: number) => {
  const voters = [...new Set(votes.map((vote) => vote.guest))].filter((name) => name !== host);
  const others = guests - 1;
  const fillers = Array.from(
    { length: Math.max(0, others - voters.length) },
    (_, index) => `Friend ${voters.length + index + 1}`,
  );
  return [...voters, ...fillers].slice(0, others);
};
