import type { Attraction } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import { formatNumber, formatRange, type Dictionary } from "@/i18n";

/** "Free" · "AED 179–249" · "مجاني" · "١٧٩–٢٤٩ درهم" */
export function priceLabel(
  locale: Locale,
  dict: Dictionary,
  a: Pick<Attraction, "priceAed">,
) {
  if (!a.priceAed) return dict.card.free;
  const [min, max] = a.priceAed;
  const value = min === max ? formatNumber(locale, min) : formatRange(locale, min, max);
  return locale === "ar" ? `${value} ${dict.common.aed}` : `${dict.common.aed} ${value}`;
}

/** An AED range with the currency stated once: "AED 700–950" · "٧٠٠–٩٥٠ درهم" */
export function aedRange(locale: Locale, dict: Dictionary, min: number, max: number) {
  const value = min === max ? formatNumber(locale, min) : formatRange(locale, min, max);
  return locale === "ar" ? `${value} ${dict.common.aed}` : `${dict.common.aed} ${value}`;
}

/** A single duration: "2h" · "٢ س" */
export function hoursLabel(locale: Locale, dict: Dictionary, hours: number) {
  const n = formatNumber(locale, hours);
  return locale === "ar" ? `${n} ${dict.units.hourShort}` : `${n}${dict.units.hourShort}`;
}

/** "1.5–2h" · "Full day" · "١.٥–٢ س" · "يوم كامل" */
export function durationLabel(
  locale: Locale,
  dict: Dictionary,
  a: Pick<Attraction, "durationHours">,
) {
  const [min, max] = a.durationHours;
  if (min >= 8) return dict.units.fullDay;
  const value = min === max ? formatNumber(locale, min) : formatRange(locale, min, max);
  return locale === "ar" ? `${value} ${dict.units.hourShort}` : `${value}${dict.units.hourShort}`;
}
