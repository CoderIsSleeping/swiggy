import { Clapperboard, PartyPopper, UtensilsCrossed, type LucideIcon } from "lucide-react";

export type CampusModule = {
  slug: "fest" | "treat" | "scene";
  name: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  milestone: number;
};

export const CAMPUS_MODULES: CampusModule[] = [
  {
    slug: "fest",
    name: "Fest Desk",
    tagline: "Feed the whole fest",
    description: "Bulk orders with a budget, faculty approval, delivery waves and one GST invoice.",
    icon: UtensilsCrossed,
    accent: "from-[#ff5200] to-[#ff8a3d]",
    milestone: 4,
  },
  {
    slug: "treat",
    name: "Treat Planner",
    tagline: "Treats that fit the budget",
    description:
      "Birthday and placement treats on Dineout with a fixed budget per head and a group vote.",
    icon: PartyPopper,
    accent: "from-[#7b2ff7] to-[#c86dd7]",
    milestone: 5,
  },
  {
    slug: "scene",
    name: "Scene-to-Plate",
    tagline: "Eat what you watch",
    description: "Type a show or a vibe. Get matching dishes nearby and Instamart DIY kits.",
    icon: Clapperboard,
    accent: "from-[#0f9d76] to-[#2bc4a0]",
    milestone: 6,
  },
];

export const getModule = (slug: CampusModule["slug"]) =>
  CAMPUS_MODULES.find((campusModule) => campusModule.slug === slug)!;
