/**
 * Mock data for the home page (Milestone 2).
 * Milestone 3 replaces this with the full restaurant / menu / Instamart dataset.
 * All names, prices and ratings are made up.
 */

export type Category = { id: string; label: string; emoji: string; tint: string };

export type RestaurantPreview = {
  id: string;
  name: string;
  cuisines: string[];
  rating: number;
  etaMin: number;
  area: string;
  offer?: string;
  emoji: string;
  gradient: string;
  isStudentFavourite?: boolean;
};

export type QuickBite = {
  id: string;
  name: string;
  price: number;
  veg: boolean;
  emoji: string;
  source: string;
  tag?: string;
};

export type CampusOffer = { id: string; title: string; detail: string; tone: string };

export const CATEGORIES: Category[] = [
  { id: "biryani", label: "Biryani", emoji: "🍛", tint: "bg-amber-100" },
  { id: "pizza", label: "Pizza", emoji: "🍕", tint: "bg-red-100" },
  { id: "burger", label: "Burgers", emoji: "🍔", tint: "bg-yellow-100" },
  { id: "noodles", label: "Noodles", emoji: "🍜", tint: "bg-orange-100" },
  { id: "chicken", label: "Fried Chicken", emoji: "🍗", tint: "bg-rose-100" },
  { id: "dosa", label: "Dosa", emoji: "🥞", tint: "bg-lime-100" },
  { id: "momos", label: "Momos", emoji: "🥟", tint: "bg-sky-100" },
  { id: "rolls", label: "Rolls", emoji: "🌯", tint: "bg-emerald-100" },
  { id: "chai", label: "Chai", emoji: "☕", tint: "bg-stone-200" },
  { id: "dessert", label: "Desserts", emoji: "🍨", tint: "bg-pink-100" },
  { id: "thali", label: "Thali", emoji: "🍱", tint: "bg-teal-100" },
  { id: "shake", label: "Shakes", emoji: "🥤", tint: "bg-violet-100" },
];

export const RESTAURANTS: RestaurantPreview[] = [
  {
    id: "r-biryani-bros",
    name: "Biryani Bros",
    cuisines: ["Biryani", "Mughlai"],
    rating: 4.4,
    etaMin: 25,
    area: "Gate 2",
    offer: "₹100 OFF ABOVE ₹299",
    emoji: "🍛",
    gradient: "from-amber-500 to-orange-700",
    isStudentFavourite: true,
  },
  {
    id: "r-slice-hostel",
    name: "Slice Hostel",
    cuisines: ["Pizza", "Italian"],
    rating: 4.2,
    etaMin: 20,
    area: "Hostel Road",
    offer: "BUY 1 GET 1 FREE",
    emoji: "🍕",
    gradient: "from-red-500 to-rose-700",
  },
  {
    id: "r-seoul-street",
    name: "Seoul Street",
    cuisines: ["Korean", "Fried Chicken"],
    rating: 4.5,
    etaMin: 30,
    area: "Market Complex",
    offer: "20% OFF UPTO ₹120",
    emoji: "🍗",
    gradient: "from-fuchsia-500 to-purple-700",
    isStudentFavourite: true,
  },
  {
    id: "r-dosa-point",
    name: "Dosa Point",
    cuisines: ["South Indian"],
    rating: 4.3,
    etaMin: 18,
    area: "Library Lane",
    offer: "ITEMS AT ₹79",
    emoji: "🥞",
    gradient: "from-lime-500 to-green-700",
  },
  {
    id: "r-wok-this-way",
    name: "Wok This Way",
    cuisines: ["Chinese", "Noodles"],
    rating: 4.1,
    etaMin: 28,
    area: "Gate 1",
    offer: "₹75 OFF ABOVE ₹249",
    emoji: "🍜",
    gradient: "from-orange-500 to-red-700",
  },
  {
    id: "r-momo-junction",
    name: "Momo Junction",
    cuisines: ["Tibetan", "Momos"],
    rating: 4.6,
    etaMin: 15,
    area: "Sports Complex",
    emoji: "🥟",
    gradient: "from-sky-500 to-blue-700",
    isStudentFavourite: true,
  },
  {
    id: "r-chai-sutta",
    name: "Late Night Chai Co.",
    cuisines: ["Chai", "Snacks"],
    rating: 4.4,
    etaMin: 12,
    area: "Hostel Block A",
    offer: "FREE DELIVERY",
    emoji: "☕",
    gradient: "from-stone-500 to-stone-800",
  },
  {
    id: "r-shake-lab",
    name: "Shake Lab",
    cuisines: ["Shakes", "Desserts"],
    rating: 4.3,
    etaMin: 22,
    area: "Food Court",
    offer: "30% OFF UPTO ₹75",
    emoji: "🥤",
    gradient: "from-violet-500 to-indigo-700",
  },
];

export const QUICK_BITES: QuickBite[] = [
  {
    id: "qb-veg-biryani",
    name: "Veg Dum Biryani",
    price: 179,
    veg: true,
    emoji: "🍛",
    source: "Biryani Bros",
    tag: "Bestseller",
  },
  {
    id: "qb-kfc-bowl",
    name: "Korean Fried Chicken Bowl",
    price: 229,
    veg: false,
    emoji: "🍗",
    source: "Seoul Street",
    tag: "Trending",
  },
  {
    id: "qb-paneer-momos",
    name: "Paneer Momos (8 pc)",
    price: 119,
    veg: true,
    emoji: "🥟",
    source: "Momo Junction",
  },
  {
    id: "qb-masala-dosa",
    name: "Masala Dosa",
    price: 89,
    veg: true,
    emoji: "🥞",
    source: "Dosa Point",
    tag: "Under ₹100",
  },
  {
    id: "qb-hakka",
    name: "Chilli Garlic Hakka Noodles",
    price: 149,
    veg: true,
    emoji: "🍜",
    source: "Wok This Way",
  },
  {
    id: "qb-cutting-chai",
    name: "Cutting Chai + Bun Maska",
    price: 49,
    veg: true,
    emoji: "☕",
    source: "Late Night Chai Co.",
    tag: "Night owl",
  },
];

export const CAMPUS_OFFERS: CampusOffer[] = [
  {
    id: "o-fest",
    title: "Fest orders 100+ meals",
    detail: "Flat 12% off + free delivery waves",
    tone: "from-[#ff5200] to-[#ff8a3d]",
  },
  {
    id: "o-offpeak",
    title: "Off-peak treats, 3 to 6 pm",
    detail: "Up to 25% off on Dineout tables",
    tone: "from-[#7b2ff7] to-[#c86dd7]",
  },
  {
    id: "o-kit",
    title: "K-drama night kits",
    detail: "Ramen + cheese + toppings from ₹199",
    tone: "from-[#0f9d76] to-[#2bc4a0]",
  },
  {
    id: "o-exam",
    title: "Exam week fuel",
    detail: "Free chai with orders after 11 pm",
    tone: "from-[#1f2937] to-[#4b5563]",
  },
];
