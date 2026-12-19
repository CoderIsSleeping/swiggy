import { FOOD_TAGS, type FoodTag } from "@/lib/data";
import type { SceneReading } from "./types";

/**
 * Offline Scene-to-Plate: a hand-made library of shows, moods and campus moments mapped to
 * food tags. It answers instantly with no network, so the demo works on bad Wi-Fi, and it is
 * the fallback whenever Gemini is missing, slow or wrong.
 */

type VibeEntry = Omit<SceneReading, "source"> & { keywords: string[] };

export const VIBE_LIBRARY: VibeEntry[] = [
  {
    keywords: [
      "squid game",
      "k-drama",
      "kdrama",
      "korean drama",
      "crash landing",
      "kpop",
      "k-pop",
      "bts",
      "seoul",
      "korea",
      "korean",
    ],
    title: "Seoul street-stall night",
    vibe: "Red, spicy and slurpy, like the late-night stalls in every K-drama.",
    emoji: "🥢",
    tags: ["korean", "spicy", "noodles", "street-food", "cheesy"],
    ideas: ["Fire noodles with cheese", "Tteokbokki", "Korean fried chicken", "Kimbap"],
  },
  {
    keywords: [
      "naruto",
      "anime",
      "one piece",
      "ghibli",
      "spirited away",
      "demon slayer",
      "jujutsu",
      "tokyo",
      "japan",
      "japanese",
      "ramen",
    ],
    title: "Anime ramen shop",
    vibe: "A steaming bowl you can hold with both hands, just like on screen.",
    emoji: "🍜",
    tags: ["japanese", "noodles", "soup", "comfort", "rice"],
    ideas: ["Shoyu ramen", "Onigiri", "Katsu curry", "Gyoza"],
  },
  {
    keywords: [
      "friends",
      "sitcom",
      "big bang theory",
      "how i met",
      "brooklyn",
      "new york",
      "pizza",
    ],
    title: "Couch, pizza and a sitcom",
    vibe: "Cheesy, shareable food for laughing with your roommates.",
    emoji: "🍕",
    tags: ["italian", "cheesy", "shareable", "american"],
    ideas: ["Pepperoni pizza", "Garlic bread", "Pasta in a box", "Brownies"],
  },
  {
    keywords: [
      "stranger things",
      "breaking bad",
      "netflix",
      "binge",
      "marathon",
      "burger",
      "american",
      "diner",
    ],
    title: "Binge-watch diner",
    vibe: "Crispy, fried diner food that survives a whole season in one sitting.",
    emoji: "🍔",
    tags: ["american", "fried", "crispy", "cheesy", "late-night"],
    ideas: ["Smash burger", "Loaded fries", "Fried chicken", "Milkshake"],
  },
  {
    keywords: ["rain", "rainy", "monsoon", "barish", "cold", "winter", "chilly"],
    title: "Rainy day comfort",
    vibe: "Hot, crispy and comforting: what everyone craves when it pours.",
    emoji: "🌧️",
    tags: ["comfort", "fried", "soup", "drink", "crispy"],
    ideas: ["Masala chai", "Pakoras", "Maggi", "Tomato soup"],
  },
  {
    keywords: [
      "exam",
      "all-nighter",
      "all nighter",
      "study",
      "assignment",
      "deadline",
      "late night",
      "midnight",
      "3am",
      "coding",
      "hackathon",
    ],
    title: "All-nighter fuel",
    vibe: "Quick, filling and open late, for when the deadline is at 9 am.",
    emoji: "🌙",
    tags: ["late-night", "noodles", "drink", "comfort", "spicy"],
    ideas: ["Instant noodles", "Cold coffee", "Egg roll", "Chilli cheese toast"],
  },
  {
    keywords: [
      "cricket",
      "ipl",
      "match",
      "world cup",
      "football",
      "fifa",
      "game night",
      "watch party",
    ],
    title: "Match-night watch party",
    vibe: "Big, shareable plates for a room full of people shouting at the screen.",
    emoji: "🏏",
    tags: ["shareable", "party", "fried", "street-food", "spicy"],
    ideas: ["Chicken wings", "Pav bhaji", "Nachos", "Momos platter"],
  },
  {
    keywords: ["bollywood", "ddlj", "shah rukh", "srk", "punjab", "dhaba", "wedding", "shaadi"],
    title: "Bollywood dhaba feast",
    vibe: "Rich, buttery North Indian food, the kind every big Bollywood family dinner has.",
    emoji: "🎬",
    tags: ["north-indian", "comfort", "rice", "sweet"],
    ideas: ["Butter chicken", "Dal makhani", "Garlic naan", "Gulab jamun"],
  },
  {
    keywords: [
      "kota factory",
      "hostel",
      "college",
      "campus",
      "canteen",
      "budget",
      "cheap",
      "broke",
    ],
    title: "Hostel canteen classics",
    vibe: "Cheap, filling and nostalgic: the food that gets you through semester.",
    emoji: "🎒",
    tags: ["street-food", "comfort", "breakfast", "spicy"],
    ideas: ["Vada pav", "Poha", "Maggi", "Samosa"],
  },
  {
    keywords: ["heartbreak", "breakup", "sad", "lonely", "bad day", "stress", "romcom", "rom-com"],
    title: "Bad-day dessert therapy",
    vibe: "Sweet, soft and a little indulgent. You have earned it.",
    emoji: "💔",
    tags: ["dessert", "sweet", "comfort", "drink"],
    ideas: ["Chocolate brownie", "Gelato", "Cold coffee", "Waffles"],
  },
  {
    keywords: ["gym", "fitness", "workout", "diet", "protein", "healthy", "salad", "clean eating"],
    title: "Post-workout clean plate",
    vibe: "High protein, light and fresh, so the workout counts.",
    emoji: "💪",
    tags: ["healthy", "rice"],
    ideas: ["Grilled chicken bowl", "Paneer salad", "Smoothie", "Poke bowl"],
  },
  {
    keywords: ["date", "date night", "romantic", "anniversary", "valentine", "italy", "italian"],
    title: "Candle-light date night",
    vibe: "Pasta, something to share and a dessert for two.",
    emoji: "🕯️",
    tags: ["italian", "dessert", "cheesy", "sweet"],
    ideas: ["Alfredo pasta", "Bruschetta", "Tiramisu", "Mocktail"],
  },
  {
    keywords: ["diwali", "festival", "holi", "eid", "celebration", "birthday", "party"],
    title: "Festival party spread",
    vibe: "Sweets, snacks and plenty for everyone who drops by.",
    emoji: "🪔",
    tags: ["party", "sweet", "shareable", "north-indian"],
    ideas: ["Mithai box", "Chaat platter", "Biryani handi", "Cake"],
  },
  {
    keywords: ["himalaya", "mountain", "trek", "manali", "sikkim", "tibet", "momo", "momos"],
    title: "Mountain café after a trek",
    vibe: "Steamy dumplings and warm soup, like a café at the top of a trail.",
    emoji: "🏔️",
    tags: ["tibetan", "soup", "comfort", "spicy"],
    ideas: ["Steamed momos", "Thukpa", "Chilli garlic momos", "Butter tea"],
  },
  {
    keywords: ["kung fu", "chinese", "hong kong", "wok", "noodles", "manchurian", "hakka"],
    title: "Wok-fired Indo-Chinese",
    vibe: "Smoky, saucy and spicy, straight off a roaring wok.",
    emoji: "🥡",
    tags: ["chinese", "noodles", "spicy", "fried"],
    ideas: ["Hakka noodles", "Chilli paneer", "Manchurian", "Fried rice"],
  },
  {
    keywords: [
      "malgudi",
      "kerala",
      "chennai",
      "bangalore",
      "bengaluru",
      "south",
      "dosa",
      "idli",
      "filter coffee",
    ],
    title: "South Indian morning",
    vibe: "Crisp dosas, soft idlis and strong filter coffee.",
    emoji: "☕",
    tags: ["south-indian", "breakfast", "crispy", "drink"],
    ideas: ["Masala dosa", "Idli vada", "Filter coffee", "Upma"],
  },
  {
    keywords: ["sunday", "brunch", "breakfast", "morning", "lazy"],
    title: "Lazy Sunday brunch",
    vibe: "Slow, sweet-and-savoury plates for a late start.",
    emoji: "🥞",
    tags: ["breakfast", "sweet", "drink", "comfort"],
    ideas: ["Pancakes", "Egg sandwich", "Cold coffee", "Aloo paratha"],
  },
];

const DEFAULT_READING: Omit<SceneReading, "source"> = {
  title: "Campus comfort pick",
  vibe: "We could not place that scene, so here are the campus comfort favourites.",
  emoji: "🍽️",
  tags: ["comfort", "spicy", "street-food"],
  ideas: ["Biryani", "Momos", "Maggi", "Cold coffee"],
};

const normalise = (text: string) =>
  ` ${text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;

/** A whole-word (or whole-phrase) match, so "rain" does not match "brain". */
const hasPhrase = (haystack: string, phrase: string) => haystack.includes(` ${phrase} `);

/** Tag words typed directly, e.g. "something spicy and cheesy". */
const tagsNamedIn = (text: string): FoodTag[] =>
  FOOD_TAGS.filter((tag) => hasPhrase(text, tag) || hasPhrase(text, tag.replace("-", " ")));

export const matchOffline = (query: string): SceneReading => {
  const text = normalise(query);

  // Longer keyword phrases are more specific, so they count for more.
  const scored = VIBE_LIBRARY.map((entry) => ({
    entry,
    score: entry.keywords
      .filter((keyword) => hasPhrase(text, keyword))
      .reduce((sum, keyword) => sum + keyword.split(" ").length, 0),
  })).sort((a, b) => b.score - a.score);

  const best = scored[0];
  const namedTags = tagsNamedIn(text);

  if (best && best.score > 0) {
    const { title, vibe, emoji, ideas } = best.entry;
    // The scene's main flavour stays first; flavours the user typed come right after it.
    const [mainTag, ...otherTags] = best.entry.tags;
    const tags = [...new Set([mainTag, ...namedTags, ...otherTags])].slice(0, 6);
    return { title, vibe, emoji, tags, ideas, source: "offline" };
  }

  if (namedTags.length > 0) {
    return {
      title: `Something ${namedTags.slice(0, 2).join(" and ")}`,
      vibe: "Matched on the flavours you asked for.",
      emoji: "🔥",
      tags: namedTags,
      ideas: [],
      source: "offline",
    };
  }

  return { ...DEFAULT_READING, source: "offline" };
};

/** Example searches shown as chips and in the rotating placeholder. */
export const EXAMPLE_QUERIES = [
  "Squid Game marathon",
  "Rainy evening in the hostel",
  "Naruto ramen craving",
  "Exam all-nighter",
  "IPL final watch party",
  "Bad day, need dessert",
  "Something spicy and cheesy",
];
