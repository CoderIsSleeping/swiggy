"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, Play, Square, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VoteBars } from "@/components/treat/vote-bars";
import { tallyVotes } from "@/lib/treat/votes";
import type { Treat } from "@/lib/treat/types";
import { useTreats } from "@/lib/store/treat";
import { useOrigin } from "@/lib/use-origin";

/** Friends that "vote" when the demo button is pressed. */
const DEMO_NAMES = [
  "Aman",
  "Zoya",
  "Ishaan",
  "Meher",
  "Dev",
  "Tara",
  "Nikhil",
  "Sana",
  "Arjun",
  "Kavya",
  "Rohan",
  "Pooja",
  "Vikram",
  "Naina",
  "Kunal",
  "Diya",
  "Farhan",
  "Ira",
  "Yash",
  "Anika",
];
const DEMO_VOTE_INTERVAL_MS = 700;

export const VotePanel = ({ treat }: { treat: Treat }) => {
  const castVote = useTreats((state) => state.castVote);
  const origin = useOrigin();
  const [isCopied, setIsCopied] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  const treatId = treat.id;
  const voteUrl = `${origin}/treat/${treat.id}/vote`;
  const tally = tallyVotes(treat.shortlist, treat.votes);
  const voterCount = new Set(treat.votes.map((vote) => vote.guest)).size;
  const friends = treat.guests - 1;

  useEffect(() => {
    if (!isSimulating) return;
    const timer = setInterval(() => {
      const current = useTreats.getState().treats.find((entry) => entry.id === treatId);
      if (!current) return;
      const voted = new Set(current.votes.map((vote) => vote.guest));
      const next = DEMO_NAMES.find((name) => !voted.has(name));
      if (!next || voted.size >= current.guests - 1 || current.shortlist.length === 0) {
        setIsSimulating(false);
        return;
      }
      // Earlier places on the list are a little more popular, so a leader emerges.
      const weights = current.shortlist.map((_, index) => current.shortlist.length - index + 1);
      let roll = Math.random() * weights.reduce((sum, weight) => sum + weight, 0);
      const pick = current.shortlist.find((_, index) => (roll -= weights[index]) < 0);
      castVote(current.id, next, pick ?? current.shortlist[0]);
    }, DEMO_VOTE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isSimulating, castVote, treatId]);

  const copy = async () => {
    await navigator.clipboard.writeText(voteUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1500);
  };

  return (
    <section className="rounded-3xl bg-surface p-5 ring-1 ring-line">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold">Group vote</h2>
          <p className="flex items-center gap-1.5 text-sm text-ink-muted">
            <Users className="size-4" />
            {voterCount} of {friends} friends voted
          </p>
        </div>
        <div className="rounded-xl bg-white p-1.5 ring-1 ring-line">
          {origin ? (
            <QRCodeSVG
              value={voteUrl}
              size={72}
              fgColor="#02060c"
              title="QR code for the vote link"
            />
          ) : (
            <div className="size-[72px]" />
          )}
        </div>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-pill bg-surface-muted">
        <div
          className="h-full rounded-pill bg-[#7b2ff7] transition-[width] duration-500"
          style={{ width: `${Math.min(100, (voterCount / Math.max(1, friends)) * 100)}%` }}
        />
      </div>

      <div className="mt-5">
        <VoteBars tally={tally} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href={`/treat/${treat.id}/vote`}
          className="inline-flex h-9 flex-1 items-center justify-center rounded-xl bg-surface text-sm font-bold ring-1 ring-line hover:bg-surface-muted"
        >
          Open guest view
        </Link>
        <Button variant="secondary" size="sm" onClick={copy} aria-label="Copy vote link">
          {isCopied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
        </Button>
        <Button
          variant="soft"
          size="sm"
          onClick={() => setIsSimulating((current) => !current)}
          disabled={treat.shortlist.length === 0}
          className="w-full bg-[#7b2ff7]/10 text-[#7b2ff7] hover:bg-[#7b2ff7]/15"
        >
          {isSimulating ? <Square className="size-3.5" /> : <Play className="size-3.5" />}
          {isSimulating ? "Stop demo votes" : "Simulate friends voting"}
        </Button>
      </div>
    </section>
  );
};
