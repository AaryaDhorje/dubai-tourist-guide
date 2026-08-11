/**
 * Which "what fits in N days" blurb to show. The text itself lives in the
 * dictionaries so it can be translated; this only picks the bucket.
 */
export type DayHintKey = "d1" | "d2" | "d3" | "d4" | "d5" | "d6_7" | "d8_10" | "d11_14";

export function dayHintKey(days: number): DayHintKey {
  if (days <= 1) return "d1";
  if (days === 2) return "d2";
  if (days === 3) return "d3";
  if (days === 4) return "d4";
  if (days === 5) return "d5";
  if (days <= 7) return "d6_7";
  if (days <= 10) return "d8_10";
  return "d11_14";
}
