/**
 * One-time translation of the catalog and practical guide into Arabic.
 *
 *   npm run translate:ar
 *
 * Writes src/data/attractions.ar.ts and src/data/practical.ar.ts. Re-run it only
 * when the English source changes — the output is committed data, not something
 * generated at request time.
 */
import { writeFileSync } from "node:fs";
import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { ATTRACTIONS } from "../src/data/attractions.ts";
import { INFO_SECTIONS, MONTHS, FREE_THINGS } from "../src/data/practical.ts";

const MODEL = google(process.env.GOOGLE_MODEL ?? "gemini-3.6-flash");

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Seconds between calls — the free tier allows roughly 10 requests a minute. */
const THROTTLE_MS = 8_000;

/**
 * The free tier returns 429 with a RetryInfo hint. Honour it rather than
 * hammering, and back off progressively if it keeps refusing.
 */
async function withRetry<T>(label: string, fn: () => Promise<T>, attempts = 6): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      const text = JSON.stringify(
        error,
        (_k, v) => (v instanceof Error ? { message: v.message, ...v } : v),
      );
      const rateLimited = text.includes("RESOURCE_EXHAUSTED") || text.includes("429");
      if (!rateLimited || attempt >= attempts) throw error;

      const hinted = Number(text.match(/"retryDelay":\s*"(\d+)s"/)?.[1] ?? 0);
      const waitMs = Math.max(hinted * 1000, 15_000) * attempt;
      console.log(
        `  ${label}: rate limited, waiting ${Math.round(waitMs / 1000)}s (attempt ${attempt})`,
      );
      await sleep(waitMs);
    }
  }
}

const STYLE = `You are translating a Dubai travel guide from English into Modern Standard Arabic
for a UAE audience.

Rules:
- Use the Arabic names Dubai residents actually use for landmarks: برج خليفة, دبي مول,
  برج العرب, متحف المستقبل, برواز دبي, نخلة جميرا, القرية العالمية, حديقة الزهور,
  سوق الذهب, ديرة, بر دبي, الفهيدي, خور دبي, مرسى دبي, وسط مدينة دبي.
- Keep it natural and idiomatic, not literal. Match the original's tone: direct,
  practical, no marketing fluff, no exclamation marks.
- Keep the same level of detail. Do not add or remove facts, prices or numbers.
- Write numerals as Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩) only inside prose; leave any
  Latin brand names in Latin script where that is what locals use (e.g. IMG, Ski Dubai).
- "AED" becomes "درهم".`;

const attractionSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      tagline: z.string(),
      area: z.string(),
      description: z.string(),
      bestTime: z.string(),
      priceNote: z.string(),
      seasonal: z.string(),
      tips: z.array(z.string()),
    }),
  ),
});

async function translateAttractions() {
  const out: Record<string, unknown> = {};
  const batchSize = 8;

  for (let i = 0; i < ATTRACTIONS.length; i += batchSize) {
    if (i > 0) await sleep(THROTTLE_MS);
    const batch = ATTRACTIONS.slice(i, i + batchSize);
    const payload = batch.map((a) => ({
      id: a.id,
      name: a.name,
      tagline: a.tagline,
      area: a.area,
      description: a.description,
      bestTime: a.bestTime,
      priceNote: a.priceNote ?? "",
      seasonal: a.seasonal ?? "",
      tips: a.tips,
    }));

    const { object } = await withRetry(`batch ${i / batchSize + 1}`, () =>
      generateObject({
        model: MODEL,
        schema: attractionSchema,
        system: STYLE,
        prompt:
          `Translate every string value in this JSON into Arabic. Return the same ids unchanged.\n` +
          `Leave a field as an empty string only if it is already empty. Keep the tips array the ` +
          `same length and order.\n\n${JSON.stringify(payload, null, 2)}`,
      }),
    );

    for (const item of object.items) {
      const { id, priceNote, seasonal, ...rest } = item;
      out[id] = {
        ...rest,
        ...(priceNote ? { priceNote } : {}),
        ...(seasonal ? { seasonal } : {}),
      };
    }

    console.log(`  attractions ${i + batch.length}/${ATTRACTIONS.length}`);
  }

  const missing = ATTRACTIONS.filter((a) => !out[a.id]).map((a) => a.id);
  if (missing.length) throw new Error(`model dropped ids: ${missing.join(", ")}`);

  return out;
}

const practicalSchema = z.object({
  months: z.array(z.object({ month: z.string(), note: z.string() })),
  sections: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      blurb: z.string(),
      items: z.array(z.object({ label: z.string(), detail: z.string() })),
    }),
  ),
  freeThings: z.array(z.string()),
});

async function translatePractical() {
  const { object } = await withRetry("practical", () =>
    generateObject({
      model: MODEL,
      schema: practicalSchema,
      system: STYLE,
      prompt:
      `Translate every string value into Arabic. Keep ids and the English month names in the ` +
      `"month" key unchanged — they are lookup keys, not display text. Keep all arrays the same ` +
      `length and order.\n\n` +
      JSON.stringify(
        {
          months: MONTHS.map((m) => ({ month: m.month, note: m.note })),
          sections: INFO_SECTIONS.map((s) => ({
            id: s.id,
            title: s.title,
            blurb: s.blurb,
            items: s.items,
          })),
          freeThings: FREE_THINGS,
        },
        null,
        2,
      ),
    }),
  );

  return object;
}

function banner(name: string) {
  return `// AUTO-GENERATED by scripts/translate-data.mts — do not edit by hand.\n// Re-run \`npm run translate:ar\` after changing the English ${name}.\n\n`;
}

console.log("Translating attractions…");
const attractions = await translateAttractions();

console.log("Translating practical guide…");
const practical = await translatePractical();

writeFileSync(
  "src/data/attractions.ar.ts",
  banner("catalog") +
    `import type { AttractionTranslation } from "@/data/localize";\n\n` +
    `export const ATTRACTIONS_AR: Record<string, AttractionTranslation> = ${JSON.stringify(
      attractions,
      null,
      2,
    )};\n`,
  "utf8",
);

writeFileSync(
  "src/data/practical.ar.ts",
  banner("practical guide") +
    `import type { PracticalTranslation } from "@/data/localize";\n\n` +
    `export const PRACTICAL_AR: PracticalTranslation = ${JSON.stringify(
      practical,
      null,
      2,
    )};\n`,
  "utf8",
);

console.log("\nWrote src/data/attractions.ar.ts and src/data/practical.ar.ts");
