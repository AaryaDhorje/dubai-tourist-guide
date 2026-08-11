import type { Attraction } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import { ATTRACTIONS } from "./attractions";
import { ATTRACTIONS_AR } from "./attractions.ar";
import { FREE_THINGS, INFO_SECTIONS, MONTHS, type InfoSection } from "./practical";
import { PRACTICAL_AR } from "./practical.ar";

/** The translatable half of an Attraction. Prices, durations and flags are language-neutral. */
export type AttractionTranslation = {
  name: string;
  tagline: string;
  area: string;
  description: string;
  bestTime: string;
  tips: string[];
  priceNote?: string;
  seasonal?: string;
};

export type PracticalTranslation = {
  months: { month: string; note: string }[];
  sections: {
    id: string;
    title: string;
    blurb: string;
    items: { label: string; detail: string }[];
  }[];
  freeThings: string[];
};

/**
 * `mapsQuery` deliberately stays English — Google Maps resolves "Burj Khalifa
 * At the Top Dubai" far more reliably than its Arabic equivalent.
 */
function localize(a: Attraction, locale: Locale): Attraction {
  if (locale === "en") return a;
  const t = ATTRACTIONS_AR[a.id];
  if (!t) return a;
  return {
    ...a,
    name: t.name,
    tagline: t.tagline,
    area: t.area,
    description: t.description,
    bestTime: t.bestTime,
    tips: t.tips,
    priceNote: t.priceNote ?? a.priceNote,
    seasonal: t.seasonal ?? a.seasonal,
  };
}

export function getAttractions(locale: Locale): Attraction[] {
  return ATTRACTIONS.map((a) => localize(a, locale));
}

export function getAttraction(locale: Locale, id: string): Attraction | undefined {
  const found = ATTRACTIONS.find((a) => a.id === id);
  return found ? localize(found, locale) : undefined;
}

export function getAreas(locale: Locale): string[] {
  return Array.from(new Set(getAttractions(locale).map((a) => a.area))).sort();
}

export function getMonths(locale: Locale) {
  if (locale === "en") return MONTHS.map((m) => ({ ...m }));
  const notes = new Map(PRACTICAL_AR.months.map((m) => [m.month, m.note]));
  return MONTHS.map((m) => ({ ...m, note: notes.get(m.month) ?? m.note }));
}

export function getInfoSections(locale: Locale): InfoSection[] {
  if (locale === "en") return INFO_SECTIONS;
  const translated = new Map(PRACTICAL_AR.sections.map((s) => [s.id, s]));
  return INFO_SECTIONS.map((section) => {
    const t = translated.get(section.id);
    if (!t) return section;
    return {
      ...section,
      title: t.title,
      blurb: t.blurb,
      // Fall back per-item so a short translation can never drop content.
      items: section.items.map((item, i) => t.items[i] ?? item),
    };
  });
}

export function getFreeThings(locale: Locale): string[] {
  if (locale === "en") return FREE_THINGS;
  return FREE_THINGS.map((item, i) => PRACTICAL_AR.freeThings[i] ?? item);
}
