# Dubai Tourist Guide

A Dubai travel guide with an AI trip planner that builds a **day-by-day itinerary around the number
of days you're staying** — one day gets the icons and nothing else, a week gets old Dubai, the
desert and a mountain day trip.

Built with Next.js 16 (App Router), React 19, Tailwind CSS 4 and the AI SDK, streaming from either
Google Gemini (free tier, no card) or Vercel AI Gateway.

## What's in it

Fully bilingual: every page exists in English and Arabic at `/en/…` and `/ar/…`, with proper RTL
layout.

| Page | What it does |
| --- | --- |
| `/[locale]` | Hero, an interactive "how many days?" preview, category grid, must-see shortlist, free-things section |
| `/[locale]/explore` | Full catalog of 55 curated experiences with search, category / area / price filters and sorting |
| `/[locale]/plan` | The AI planner — pick 1–14 days, traveller type, budget, pace, month and interests; the itinerary streams in day by day, in the active language |
| `/[locale]/guide` | Practicalities: metro and Nol cards, taxi costs, daily budgets, dress code, Ramadan, emergency numbers and a month-by-month weather table |

### The planner

`POST /api/itinerary` validates the trip details with Zod, then calls `streamObject` against a
schema (`src/lib/itinerary.ts`). The model is handed a compact catalog of the real attractions in
`src/data/attractions.ts` and told to reference them by id, so the itinerary links back to entries
with verified prices and Google Maps links instead of inventing places.

The route reads the **first chunk before returning a 200**. `streamObject` sends headers immediately
and then closes the stream quietly if the upstream call fails, so returning it directly would send an
empty 200 and leave the browser waiting forever. Instead a failure becomes a 502 carrying the
provider's own message — walking the error's `cause` chain to find it — so billing, bad-key,
rate-limit and unknown-model problems are all readable in the UI.

The client uses `useObject` from `@ai-sdk/react`, so each day appears as soon as the model finishes
writing it rather than after the whole plan is done. Finished plans can be copied as plain text or
printed to PDF (print styles strip the chrome).

The trip length genuinely changes the output — the prompt sets different rules for 1–2, 3–5 and 6+
day trips, and the plan reports what **didn't** fit so you know the trade-off you're making.

## Photography

The hero and closing CTA use real photographs, self-hosted in `public/images` rather than hotlinked,
so nothing depends on a third-party CDN staying up.

| File | Photo | Licence | Attribution |
| --- | --- | --- | --- |
| `dubai-skyline-sunset.webp` | "Dubai UAE Landscape" by Rupak Chatterjee | CC0 1.0 | not required |
| `dubai-desert-dunes.webp` | "Sunset over the sand dunes in Dubai's desert" by traveljunction | CC BY-SA 2.0 | **required** |

Both come from Wikimedia Commons, downscaled and converted to WebP — 54 KB and 21 KB respectively.
Credits render in the site footer from `src/data/image-credits.ts`; **the desert credit is a licence
condition, not decoration**, so keep it rendered. If you swap an image, update that file in the same
commit.

Two things worth knowing if you change them:

- The CTA source is **pre-cropped to a 3:1 band around the dune ridge**. The CTA box is roughly
  3.5:1, so an uncropped 1.5:1 photo makes `object-cover` zoom into featureless sky.
- Both sit under a vertical dark scrim so white text stays legible. The scrims differ on purpose —
  the pale pastel desert needs a lighter one than the skyline, or it turns into a brown rectangle.
  Vertical-only gradients also avoid having to mirror anything for RTL.

The hand-drawn SVG art in `src/components/dubai-art.tsx` is still used for the khatam-star texture
and the dhow accent. `DubaiSkyline`, `DesertDunes` and `SunGlow` are no longer rendered — the photos
replaced them — but they're kept in that file if you'd rather go back to illustration.

## Languages (English / العربية)

`src/proxy.ts` redirects any unprefixed path to `/en` or `/ar`, guessing from `Accept-Language` on
first visit. `src/app/[locale]/layout.tsx` is the root layout and sets `lang` and `dir` from the
segment, so RTL comes from the document rather than per-component overrides.

- **UI strings** live in `src/i18n/en.ts` (source of truth) and `src/i18n/ar.ts`. The `Dictionary`
  type is inferred from the English file, so a missing Arabic key is a compile error rather than a
  blank label.
- **Catalog and guide content** are translated once by `npm run translate:ar` and committed as
  `src/data/attractions.ar.ts` and `src/data/practical.ar.ts`. `src/data/localize.ts` merges them
  over the English records, falling back per-field so a short translation can never drop content.
  `mapsQuery` deliberately stays English — Google Maps resolves it far more reliably.
- **Itineraries** are generated in the active language. The prompt itself stays English (it produces
  better plans) with a language rule appended; `time` and `attractionId` are pinned to English
  because they're machine keys the UI looks up.

Three things that needed care beyond translating strings:

1. **Arabic plural rules.** 1 takes the singular, 2 has a dedicated dual form, 3–10 take the plural,
   and 11+ revert to an accusative singular. `arabicCount()` in `src/i18n/index.ts` handles it;
   getting this wrong is the most obvious sign of a machine-translated page.
2. **Numerals.** `Intl.NumberFormat("ar-AE")` returns Western digits, which clashed with the
   Arabic-Indic numerals in the translated prose. The locale is `ar-AE-u-nu-arab` instead. Drop the
   extension if you'd rather standardise on Western digits.
3. **Bidi isolation.** A range like `1–1.5` renders as `1.5–1` in an RTL paragraph, because the two
   numbers are separate LTR runs and RTL layout puts the first on the right. `isolate()` wraps such
   values in U+2066/U+2069 so they keep their own reading order. The same applies to `24°`.

Known cosmetic limit: `<input type="number">` always renders Western digits, so the group-size field
shows `2` rather than `٢`.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then add one provider key to `.env.local`. `resolveModel()` in the route picks whichever is present,
checking Google first:

| Priority | Env var | Default model | Cost |
| --- | --- | --- | --- |
| 1 | `GOOGLE_GENERATIVE_AI_API_KEY` | `gemini-3.5-flash` (override: `GOOGLE_MODEL`) | Free tier, **no credit card** — key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| 2 | `AI_GATEWAY_API_KEY` | `anthropic/claude-sonnet-5` (override: `ITINERARY_MODEL`) | Requires a card on file, even for the free credits |

Without either, the whole guide still works and the planner returns a message explaining what to add
rather than failing silently.

Two gotchas worth knowing if the planner errors:

- **The `gemini-2.5-*` models 404 for keys created after mid-2026** ("no longer available to new
  users") even though they still appear in `GET /v1beta/models`. Stay on the 3.x family. Verified
  working: `gemini-3.6-flash`, `gemini-3.5-flash`, `gemini-flash-latest`, `gemini-3-flash-preview`,
  `gemini-3.1-flash-lite`, `gemini-3.5-flash-lite`.
- Free tiers cap requests per minute and per day, **per model**. A 429 in the UI means wait a minute,
  not a bug — and if one model's daily quota is spent, pointing `GOOGLE_MODEL` at another from the
  list above gets you going again immediately.

### Generation speed

Time is dominated by two things: Gemini's reasoning phase before it emits anything, and the sheer
volume of JSON the schema asks for. Measured on `gemini-3.6-flash` (the numbers hold for
`gemini-3.5-flash`, the current default):

| | time to first byte | total (3-day) | total (7-day) |
| --- | --- | --- | --- |
| Model default reasoning | 5–18s (highly variable) | ~30s | ~29s |
| `thinkingLevel: "minimal"` | ~1.9s | ~16s | ~25s |

Minimal reasoning is the default here. The prompt already states the day-count and geography rules
explicitly, so there is little for the model to work out, and spot-checks showed no drop in quality —
day counts, seasonal closures, neighbourhood grouping and catalog-id accuracy all held up. Raise it
with `GOOGLE_THINKING=low|medium|high` if plans ever come out sloppy.

Total time scales with output length, not input, so a 7-day plan takes longer than a 3-day one. The
UI streams day by day, so the wait is mostly invisible — day 1 is readable while the last day is
still being written.

## Deploying

```bash
npm i -g vercel
vercel link
vercel env add AI_GATEWAY_API_KEY   # or skip: linked projects authenticate via OIDC
vercel deploy --prod
```

## Project layout

```
src/
├── app/
│   ├── api/itinerary/route.ts   streamObject endpoint
│   ├── explore/page.tsx
│   ├── guide/page.tsx
│   ├── plan/page.tsx
│   ├── layout.tsx               header, footer, fonts, metadata
│   └── globals.css              theme tokens, dune background, print styles
├── components/
│   ├── attraction-card.tsx      catalog card with expandable tips
│   ├── days-teaser.tsx          homepage day-count preview
│   ├── explorer.tsx             search + filter UI
│   ├── itinerary-view.tsx       streaming itinerary renderer
│   ├── planner.tsx              planner form + useObject
│   └── site-header.tsx / site-footer.tsx
├── data/
│   ├── attractions.ts           the catalog (50+ entries)
│   └── practical.ts             transport, money, etiquette, weather by month
└── lib/
    ├── day-hints.ts             what fits in N days, without calling the model
    ├── itinerary.ts             Zod schemas + prompt construction
    └── types.ts                 Attraction type, category metadata, formatters
```

## A note on the data

Prices are approximate adult rates in AED and change often; seasonal attractions like Global Village
and Miracle Garden close for the summer. Everything in the catalog carries a visit length, best time
of day and the caveats that matter — but confirm on the official site before booking. The footer
says the same thing to visitors.
