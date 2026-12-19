import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEMO_TREAT_ID } from "@/lib/treat/demo";
import { MAX_SHORTLIST, addDays, quoteFor, rankRestaurants } from "@/lib/treat/planner";
import { guestNamesFor, splitBill } from "@/lib/treat/split";
import type { SplitMode, Treat } from "@/lib/treat/types";
import { getRestaurantById } from "@/lib/data";

export { DEMO_TREAT_ID };

const toIsoDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** The next Friday at least two days away, so the demo treat is always in the future. */
const upcomingFriday = () => {
  const today = new Date();
  const daysUntilFriday = (5 - today.getDay() + 7) % 7;
  return addDays(toIsoDate(today), daysUntilFriday < 2 ? daysUntilFriday + 7 : daysUntilFriday);
};

const now = () => new Date().toISOString();

const pickShortlist = (plan: Parameters<typeof rankRestaurants>[0]) => {
  const { matches } = rankRestaurants(plan);
  const withSeats = matches.filter((match) => match.hasSeats && match.fitsBudget);
  return (withSeats.length >= MAX_SHORTLIST ? withSeats : matches)
    .slice(0, MAX_SHORTLIST)
    .map((match) => match.restaurant.id);
};

const DEMO_VOTERS = ["Aman", "Zoya", "Ishaan", "Meher", "Dev", "Tara", "Nikhil"];

const createSeedTreats = (): Treat[] => {
  const date = upcomingFriday();
  const plan = { guests: 18, budgetPerHead: 400, date, slot: "16:00", vegOnly: false };
  const shortlist = pickShortlist(plan);
  const voteFor = [0, 1, 0, 2, 0, 1, 1];

  const birthdayDate = addDays(date, -10);
  const birthdayQuote = quoteFor(getRestaurantById("r24")!, 12, 300, birthdayDate, "19:30");
  const birthdayVotes = ["Aman", "Zoya", "Tara"].map((guest) => ({
    guest,
    restaurantId: "r24",
    at: now(),
  }));
  const payments = splitBill(
    birthdayQuote.total,
    "Ananya Iyer",
    guestNamesFor(birthdayVotes, "Ananya Iyer", 12),
    "equal",
  ).map((payment, index) =>
    payment.status === "requested" && index < 8 ? { ...payment, status: "paid" as const } : payment,
  );

  return [
    {
      id: DEMO_TREAT_ID,
      occasion: "placement",
      title: "Kabir's Placement Treat",
      host: "Kabir Rao",
      ...plan,
      shortlist,
      votes: DEMO_VOTERS.map((guest, index) => ({
        guest,
        restaurantId: shortlist[voteFor[index]],
        at: now(),
      })),
      createdAt: now(),
    },
    {
      id: "ananya-birthday",
      occasion: "birthday",
      title: "Ananya's Birthday Dinner",
      host: "Ananya Iyer",
      guests: 12,
      budgetPerHead: 300,
      date: birthdayDate,
      slot: "19:30",
      vegOnly: true,
      shortlist: ["r24", "r14", "r04"],
      votes: birthdayVotes,
      booking: {
        reference: "DO-7Q4K2M",
        restaurantId: "r24",
        date: birthdayDate,
        slot: "19:30",
        setMenu: birthdayQuote.setMenu,
        perHead: birthdayQuote.perHead,
        discountPercent: birthdayQuote.discountPercent,
        total: birthdayQuote.total,
        splitMode: "equal",
        payments,
        bookedAt: now(),
      },
      createdAt: now(),
    },
  ];
};

export type NewTreatInput = Pick<
  Treat,
  "occasion" | "title" | "host" | "guests" | "budgetPerHead" | "date" | "slot" | "vegOnly"
>;

type PlanChange = Partial<Pick<Treat, "guests" | "budgetPerHead" | "date" | "slot" | "vegOnly">>;

type TreatState = {
  treats: Treat[];
  createTreat: (input: NewTreatInput) => string;
  updatePlan: (id: string, change: PlanChange) => void;
  toggleShortlist: (id: string, restaurantId: string) => void;
  /** One vote per guest; voting again changes it. */
  castVote: (id: string, guest: string, restaurantId: string) => void;
  book: (id: string, restaurantId: string, splitMode: SplitMode) => void;
  markPaid: (id: string, name: string) => void;
  cancelBooking: (id: string) => void;
  resetDemo: () => void;
};

const makeId = (title: string) =>
  `${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32)}-${Date.now().toString(36)}`;

const makeReference = () => `DO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

export const useTreats = create<TreatState>()(
  persist(
    (set) => {
      const updateTreat = (id: string, update: (treat: Treat) => Partial<Treat>) =>
        set(({ treats }) => ({
          treats: treats.map((treat) => (treat.id === id ? { ...treat, ...update(treat) } : treat)),
        }));

      return {
        treats: createSeedTreats(),

        createTreat: (input) => {
          const id = makeId(input.title);
          const treat: Treat = {
            ...input,
            id,
            shortlist: pickShortlist(input),
            votes: [],
            createdAt: now(),
          };
          set(({ treats }) => ({ treats: [treat, ...treats] }));
          return id;
        },

        updatePlan: (id, change) => updateTreat(id, () => change),

        toggleShortlist: (id, restaurantId) =>
          updateTreat(id, ({ shortlist }) => {
            if (shortlist.includes(restaurantId)) {
              return { shortlist: shortlist.filter((entry) => entry !== restaurantId) };
            }
            if (shortlist.length >= MAX_SHORTLIST) return {};
            return { shortlist: [...shortlist, restaurantId] };
          }),

        castVote: (id, guest, restaurantId) =>
          updateTreat(id, ({ votes }) => ({
            votes: [
              ...votes.filter((vote) => vote.guest.toLowerCase() !== guest.toLowerCase()),
              { guest, restaurantId, at: now() },
            ],
          })),

        book: (id, restaurantId, splitMode) =>
          updateTreat(id, (treat) => {
            const restaurant = getRestaurantById(restaurantId);
            if (!restaurant) return {};
            const quote = quoteFor(
              restaurant,
              treat.guests,
              treat.budgetPerHead,
              treat.date,
              treat.slot,
            );
            return {
              booking: {
                reference: makeReference(),
                restaurantId,
                date: treat.date,
                slot: treat.slot,
                setMenu: quote.setMenu,
                perHead: quote.perHead,
                discountPercent: quote.discountPercent,
                total: quote.total,
                splitMode,
                payments: splitBill(
                  quote.total,
                  treat.host,
                  guestNamesFor(treat.votes, treat.host, treat.guests),
                  splitMode,
                ),
                bookedAt: now(),
              },
            };
          }),

        markPaid: (id, name) =>
          updateTreat(id, ({ booking }) =>
            booking
              ? {
                  booking: {
                    ...booking,
                    payments: booking.payments.map((payment) =>
                      payment.name === name && payment.status === "requested"
                        ? { ...payment, status: "paid" }
                        : payment,
                    ),
                  },
                }
              : {},
          ),

        cancelBooking: (id) => updateTreat(id, () => ({ booking: undefined })),

        resetDemo: () => set({ treats: createSeedTreats() }),
      };
    },
    {
      name: "swiggy-campus-treat",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      version: 1,
    },
  ),
);
