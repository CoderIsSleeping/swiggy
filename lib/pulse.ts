/**
 * Campus pulse: a mock live feed that makes the campus feel busy during the demo. Events are
 * generated from fixed templates with a seeded random, so the same index always gives the
 * same event (no hydration mismatch, and tests can check them).
 */

export type PulseKind = "fest" | "treat" | "scene" | "instamart";

export type PulseEvent = {
  id: number;
  kind: PulseKind;
  emoji: string;
  text: string;
  href: string;
};

const CLUBS = [
  "Robotics Club",
  "Dance Society",
  "Coding Club",
  "Drama Society",
  "E-Cell",
  "Music Club",
  "NSS Unit",
  "Photography Club",
];
const PEOPLE = [
  "Aarav",
  "Diya",
  "Kabir",
  "Meera",
  "Rohan",
  "Sana",
  "Ishaan",
  "Tara",
  "Neel",
  "Zoya",
];
const VENUES = ["Main Auditorium", "Open Air Theatre", "Seminar Hall B", "CSE Block Lobby"];
const HOSTELS = ["Hostel Block A", "Hostel Block C"];
const PLACES = ["Biryani Bros", "Thali Tales", "Andhra Spice House", "Seoul Street", "Cafe Canvas"];
const SHOWS = [
  "Squid Game",
  "Naruto",
  "Friends",
  "an IPL final",
  "a rainy evening",
  "an all-nighter",
];
const KITS = ["Fire Noodles + Cheese Kit", "Late-Night Shoyu Ramen Kit", "Boba Tea at Home Kit"];
const OCCASIONS = ["birthday", "placement", "farewell"];

/** Small deterministic PRNG (mulberry32). */
const seeded = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const TEMPLATES: ((
  pick: <T>(list: readonly T[]) => T,
  int: (min: number, max: number) => number,
) => Omit<PulseEvent, "id">)[] = [
  (pick, int) => ({
    kind: "fest",
    emoji: "🎪",
    text: `${pick(CLUBS)} just ordered ${int(6, 30) * 10} meals for ${pick(VENUES)}`,
    href: "/fest",
  }),
  (pick) => ({
    kind: "fest",
    emoji: "✅",
    text: `Faculty approved the ${pick(CLUBS)} fest order`,
    href: "/fest",
  }),
  (pick, int) => ({
    kind: "treat",
    emoji: "🎉",
    text: `${pick(PEOPLE)} booked a ${pick(OCCASIONS)} treat for ${int(6, 20)} at ${pick(PLACES)}`,
    href: "/treat",
  }),
  (pick, int) => ({
    kind: "treat",
    emoji: "🗳️",
    text: `${int(5, 14)} friends voted on ${pick(PEOPLE)}'s treat in the last hour`,
    href: "/treat",
  }),
  (pick, int) => ({
    kind: "scene",
    emoji: "🎬",
    text: `${int(12, 60)} students searched "${pick(SHOWS)}" on Scene-to-Plate today`,
    href: "/scene",
  }),
  (pick) => ({
    kind: "instamart",
    emoji: "⚡",
    text: `A ${pick(KITS)} reached ${pick(HOSTELS)} in 9 minutes`,
    href: "/scene",
  }),
  (pick, int) => ({
    kind: "treat",
    emoji: "💸",
    text: `Off-peak deal: ${pick(PEOPLE)}'s group saved ₹${int(4, 18) * 100} at ${pick(PLACES)}`,
    href: "/treat",
  }),
];

export const pulseEventAt = (index: number): PulseEvent => {
  const random = seeded(index * 7919 + 17);
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)];
  const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  const template = TEMPLATES[index % TEMPLATES.length];
  return { id: index, ...template(pick, int) };
};
