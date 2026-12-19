export type Occasion = "birthday" | "placement" | "farewell" | "club-win";

export const OCCASIONS: { id: Occasion; label: string; emoji: string }[] = [
  { id: "birthday", label: "Birthday", emoji: "🎂" },
  { id: "placement", label: "Placement", emoji: "💼" },
  { id: "farewell", label: "Farewell", emoji: "👋" },
  { id: "club-win", label: "Club win", emoji: "🏆" },
];

export type Vote = { guest: string; restaurantId: string; at: string };

export type SplitMode = "host" | "equal";

export type PaymentStatus = "host" | "requested" | "paid";

export type Payment = { name: string; amount: number; status: PaymentStatus };

export type Booking = {
  reference: string;
  restaurantId: string;
  date: string;
  slot: string;
  setMenu: number;
  perHead: number;
  discountPercent: number;
  total: number;
  splitMode: SplitMode;
  payments: Payment[];
  bookedAt: string;
};

export type Treat = {
  id: string;
  occasion: Occasion;
  title: string;
  host: string;
  guests: number;
  budgetPerHead: number;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, one of TIME_SLOTS */
  slot: string;
  vegOnly: boolean;
  /** Up to three restaurant ids the group votes on. */
  shortlist: string[];
  votes: Vote[];
  booking?: Booking;
  createdAt: string;
};
