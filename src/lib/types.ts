export const CATEGORIES = [
  "landmark",
  "culture",
  "desert",
  "beach",
  "shopping",
  "family",
  "adventure",
  "food",
  "nature",
  "nightlife",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type Attraction = {
  id: string;
  name: string;
  tagline: string;
  category: Category;
  area: string;
  description: string;
  /** Approximate adult ticket price range in AED. `null` means free entry. */
  priceAed: [number, number] | null;
  priceNote?: string;
  /** Typical visit length in hours, [min, max]. */
  durationHours: [number, number];
  bestTime: string;
  tips: string[];
  /** Only open / worthwhile during part of the year. */
  seasonal?: string;
  indoor: boolean;
  mustSee: boolean;
  familyFriendly: boolean;
  /** Free or under ~AED 60 per person. */
  budgetFriendly: boolean;
  mapsQuery: string;
};

/** Visual identity only — the display label comes from the active dictionary. */
export const CATEGORY_META: Record<
  Category,
  { icon: string; gradient: string; accent: string }
> = {
  landmark: {
    icon: "🏙️",
    gradient: "from-sky-500 via-blue-600 to-indigo-700",
    accent: "text-sky-600 dark:text-sky-400",
  },
  culture: {
    icon: "🕌",
    gradient: "from-amber-500 via-orange-600 to-rose-700",
    accent: "text-amber-600 dark:text-amber-400",
  },
  desert: {
    icon: "🐪",
    gradient: "from-orange-400 via-amber-600 to-yellow-800",
    accent: "text-orange-600 dark:text-orange-400",
  },
  beach: {
    icon: "🏖️",
    gradient: "from-cyan-400 via-sky-500 to-blue-700",
    accent: "text-cyan-600 dark:text-cyan-400",
  },
  shopping: {
    icon: "🛍️",
    gradient: "from-fuchsia-500 via-purple-600 to-violet-800",
    accent: "text-fuchsia-600 dark:text-fuchsia-400",
  },
  family: {
    icon: "🎢",
    gradient: "from-emerald-400 via-teal-500 to-cyan-700",
    accent: "text-emerald-600 dark:text-emerald-400",
  },
  adventure: {
    icon: "🪂",
    gradient: "from-red-500 via-orange-500 to-amber-600",
    accent: "text-red-600 dark:text-red-400",
  },
  food: {
    icon: "🍽️",
    gradient: "from-yellow-400 via-orange-500 to-red-600",
    accent: "text-yellow-600 dark:text-yellow-400",
  },
  nature: {
    icon: "🌿",
    gradient: "from-lime-400 via-green-600 to-emerald-800",
    accent: "text-green-600 dark:text-green-400",
  },
  nightlife: {
    icon: "✨",
    gradient: "from-violet-500 via-purple-800 to-slate-900",
    accent: "text-violet-600 dark:text-violet-400",
  },
};

export function mapsUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
