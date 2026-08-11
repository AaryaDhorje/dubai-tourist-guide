import { z } from "zod";

/**
 * Options carry a stable `id` (what the form submits and the dictionary keys off)
 * plus the English wording handed to the model. Keeping the prompt English while
 * the UI is translated gives noticeably better plans than translating the prompt.
 */
export const TRAVELLER_TYPES = [
  { id: "solo", en: "Solo traveller" },
  { id: "couple", en: "Couple" },
  { id: "familyYoung", en: "Family with young kids" },
  { id: "familyTeens", en: "Family with teens" },
  { id: "friends", en: "Group of friends" },
  { id: "business", en: "Business trip with free evenings" },
] as const;

export type TravellerId = (typeof TRAVELLER_TYPES)[number]["id"];

export const BUDGETS = [
  { id: "budget", en: "Budget" },
  { id: "mid", en: "Mid-range" },
  { id: "luxury", en: "Luxury" },
] as const;

export const PACES = [
  { id: "relaxed", en: "Relaxed — 2 things a day, long meals, downtime" },
  { id: "balanced", en: "Balanced — 3 to 4 things a day with breaks" },
  { id: "packed", en: "Packed — see as much as humanly possible" },
] as const;

export const INTERESTS = [
  { id: "landmarks", en: "Iconic landmarks" },
  { id: "culture", en: "Culture and heritage" },
  { id: "desert", en: "Desert and nature" },
  { id: "beaches", en: "Beaches and water" },
  { id: "shopping", en: "Shopping and souks" },
  { id: "themeParks", en: "Theme parks" },
  { id: "adrenaline", en: "Adrenaline and adventure" },
  { id: "food", en: "Food and street eats" },
  { id: "nightlife", en: "Nightlife and shows" },
  { id: "photography", en: "Photography spots" },
  { id: "architecture", en: "Architecture" },
  { id: "wellness", en: "Wellness and spas" },
] as const;

export type InterestId = (typeof INTERESTS)[number]["id"];

/** English month names double as dictionary keys, so they stay canonical. */
export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const plannerInputSchema = z.object({
  days: z.number().int().min(1).max(14),
  travellers: z.string(),
  groupSize: z.number().int().min(1).max(20),
  budget: z.enum(["budget", "mid", "luxury"]),
  pace: z.enum(["relaxed", "balanced", "packed"]),
  month: z.string(),
  interests: z.array(z.string()),
  stayingIn: z.string(),
  notes: z.string().max(600),
  locale: z.enum(["en", "ar"]).default("en"),
});

export type PlannerInput = z.infer<typeof plannerInputSchema>;

const blockSchema = z.object({
  time: z
    .enum(["Morning", "Midday", "Afternoon", "Evening", "Night"])
    .describe("Which part of the day this activity fills. Always one of these English values."),
  title: z.string().describe("Short name of the activity or place"),
  attractionId: z
    .string()
    .describe(
      "The catalog id from the provided list if this activity matches one, otherwise an empty string. Ids are always lowercase ASCII and must never be translated.",
    ),
  area: z.string().describe("Neighbourhood or district"),
  description: z
    .string()
    .describe("Two or three sentences on what you actually do here and why it earns its slot"),
  durationHours: z.number().describe("Realistic time on site, in hours"),
  costPerPersonAed: z.number().describe("Approximate cost per person in AED, 0 if free"),
  bookAhead: z.boolean().describe("True if this needs to be booked before arriving in Dubai"),
  tip: z.string().describe("One specific, practical tip a first-timer would not know"),
});

const daySchema = z.object({
  day: z.number().int().describe("Day number, starting at 1"),
  title: z.string().describe("Punchy theme for the day, max 6 words"),
  focusArea: z.string().describe("The main district(s) this day stays in, to minimise travel"),
  summary: z.string().describe("One sentence on the shape of the day"),
  blocks: z.array(blockSchema).min(2).max(6),
  food: z.object({
    breakfast: z.string(),
    lunch: z.string(),
    dinner: z.string(),
  }),
  transport: z
    .string()
    .describe("How to move between this day's stops, naming metro stations where relevant"),
  dayCostPerPersonAed: z
    .number()
    .describe("Rough per-person total for the day including food and transport"),
});

export const itinerarySchema = z.object({
  title: z.string().describe("Title for the trip"),
  overview: z
    .string()
    .describe("Two to three sentences on the strategy behind this plan for this specific trip length"),
  bestSeasonNote: z
    .string()
    .describe(
      "What the chosen travel month means in practice for this plan, including anything seasonal that is closed",
    ),
  days: z.array(daySchema),
  budget: z.object({
    perPersonMinAed: z.number(),
    perPersonMaxAed: z.number(),
    excludes: z.string().describe("What the estimate does not cover, e.g. flights and hotel"),
  }),
  bookNow: z.array(z.string()).describe("Things to book before flying, in priority order"),
  packing: z.array(z.string()).describe("Items that specifically matter for this trip and season"),
  etiquette: z
    .array(z.string())
    .describe("Local customs or rules that matter for this particular plan"),
  moneySavers: z.array(z.string()).describe("Concrete ways to cut cost on this plan"),
  didNotFit: z
    .array(z.string())
    .describe(
      "Notable Dubai experiences left out because the trip is too short, so the traveller knows the trade-off",
    ),
});

export type Itinerary = z.infer<typeof itinerarySchema>;

function labelFor(
  list: readonly { id: string; en: string }[],
  id: string,
  fallback: string,
) {
  return list.find((item) => item.id === id)?.en ?? fallback;
}

export function buildPrompt(input: PlannerInput, catalog: string) {
  const travellers = labelFor(TRAVELLER_TYPES, input.travellers, input.travellers);
  const budget = labelFor(BUDGETS, input.budget, input.budget);
  const pace = labelFor(PACES, input.pace, input.pace);
  const interests = input.interests.map((id) => labelFor(INTERESTS, id, id));

  const languageRule =
    input.locale === "ar"
      ? `LANGUAGE
Write every piece of prose in Modern Standard Arabic suitable for a UAE audience: the title,
overview, season note, day titles, focus areas, summaries, activity titles, areas, descriptions,
tips, food suggestions, transport notes and every list item. Use the Arabic names locals use
(برج خليفة, دبي مول, برج العرب, متحف المستقبل, برواز دبي, نخلة جميرا, القرية العالمية, سوق الذهب,
ديرة, بر دبي, الفهيدي, خور دبي, مرسى دبي, وسط مدينة دبي). Write "درهم" rather than "AED" inside
prose. Keep restaurant and hotel brand names in whatever script locals use for them.
Write any number that appears inside a sentence using Arabic-Indic numerals (٠١٢٣٤٥٦٧٨٩) —
the rest of the page uses them, so Western digits in your prose look out of place.
Two fields are machine-readable keys and must stay exactly as specified in English:
"time" (one of Morning/Midday/Afternoon/Evening/Night) and "attractionId" (lowercase ascii ids).
All numeric fields stay as plain numbers.`
      : `LANGUAGE
Write everything in English.`;

  return `Plan a ${input.days}-day Dubai trip.

${languageRule}

TRAVELLER
- Who: ${travellers} (${input.groupSize} ${input.groupSize === 1 ? "person" : "people"})
- Budget level: ${budget}
- Pace: ${pace}
- Travelling in: ${input.month}
- Staying in / near: ${input.stayingIn || "not decided yet — suggest a sensible base"}
- Interests, most important first: ${interests.length ? interests.join(", ") : "open to anything"}
- Extra notes: ${input.notes || "none"}

CATALOG OF VERIFIED DUBAI EXPERIENCES
Use these ids in the attractionId field whenever an activity matches one. You may also add
restaurants, viewpoints, day trips or neighbourhoods that are not listed — set attractionId to ""
for those.

${catalog}

RULES
1. The plan must be genuinely different for ${input.days} day${input.days === 1 ? "" : "s"}. With 1–2 days,
   only the unmissable icons and no long day trips. With 3–5 days, add old Dubai and the desert.
   With 6+ days, add day trips (Hatta, Abu Dhabi, Al Ain), slower mornings and neighbourhood time.
2. Group each day geographically so travel time is short. Never send them Downtown → Marina → Deira
   in one day.
3. Respect the season. In ${input.month}, say plainly if outdoor sights need early mornings, and do not
   schedule anything the catalog marks seasonal if it is closed in ${input.month}.
4. Match the ${budget.toLowerCase()} budget in every choice, including how they travel and where they eat.
5. Put the fountain, souks, canal walks and desert camps in the evening; museums and malls at midday when it is hottest.
6. Costs are per person in AED and should be realistic, not aspirational.
7. Every tip must be specific to that place. No filler like "bring a camera" or "wear comfortable shoes".
8. Name real restaurants and dishes in the food fields, priced for this budget level.
9. Produce exactly ${input.days} day object${input.days === 1 ? "" : "s"}, numbered 1 to ${input.days}.`;
}
