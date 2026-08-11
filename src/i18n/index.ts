import { ar } from "./ar";
import { en, type Dictionary } from "./en";
import { DEFAULT_LOCALE, type Locale } from "./config";

const DICTIONARIES: Record<Locale, Dictionary> = { en, ar };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export type { Dictionary };

/** Fill `{placeholders}` in a dictionary string. */
export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    key in vars ? String(vars[key]) : `{${key}}`,
  );
}

/**
 * `ar-AE` alone yields Western digits. The translated prose uses Arabic-Indic
 * numerals, so the UI has to match or every card mixes both systems. Switch the
 * `-u-nu-arab` extension off here if you'd rather standardise on Western digits.
 */
export function formatNumber(locale: Locale, value: number) {
  return new Intl.NumberFormat(locale === "ar" ? "ar-AE-u-nu-arab" : "en-AE").format(value);
}

/**
 * Wrap text in a bidirectional isolate so it keeps its own reading order inside
 * an RTL paragraph. Without this, "1–1.5" renders as "1.5–1" in Arabic: the two
 * numbers are separate LTR runs, so RTL layout puts the first one on the right.
 */
export function isolate(text: string) {
  return `⁦${text}⁩`;
}

/** A numeric range that survives RTL layout, e.g. "١–١٤" in the right order. */
export function formatRange(locale: Locale, from: number, to: number) {
  const range = `${formatNumber(locale, from)}–${formatNumber(locale, to)}`;
  return locale === "ar" ? isolate(range) : range;
}

/**
 * Arabic counts don't work like English ones: 1 takes the singular, 2 has a
 * dedicated dual form, 3–10 take the plural, and 11+ revert to an accusative
 * singular. Getting this wrong is the most obvious sign of a machine-translated
 * page, so it's worth handling properly.
 */
function arabicCount(
  n: number,
  forms: { one: string; two: string; few: string; many: string },
) {
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;
  const numeral = formatNumber("ar", n);
  if (n >= 3 && n <= 10) return `${numeral} ${forms.few}`;
  return `${numeral} ${forms.many}`;
}

export function formatDays(locale: Locale, n: number) {
  if (locale === "ar") {
    return arabicCount(n, {
      one: "يوم واحد",
      two: "يومان",
      few: "أيام",
      many: "يومًا",
    });
  }
  return `${n} ${n === 1 ? "day" : "days"}`;
}

export function formatPeople(locale: Locale, n: number) {
  if (locale === "ar") {
    return arabicCount(n, {
      one: "شخص واحد",
      two: "شخصان",
      few: "أشخاص",
      many: "شخصًا",
    });
  }
  return `${n} ${n === 1 ? "person" : "people"}`;
}

export function formatPlaces(locale: Locale, n: number) {
  if (locale === "ar") {
    return arabicCount(n, {
      one: "مكان واحد",
      two: "مكانان",
      few: "أماكن",
      many: "مكانًا",
    });
  }
  return `${n} ${n === 1 ? "place" : "places"}`;
}

/** AED amounts, with Arabic numerals and currency name when in Arabic. */
export function formatAed(locale: Locale, value: number) {
  const n = formatNumber(locale, Math.round(value));
  return locale === "ar" ? `${n} درهم` : `AED ${n}`;
}
