import type { Species, SpeciesRecord } from "./types";

/* ----------------------------- SIZE MEDALS -------------------------------
   Every fish has a bronze, silver and gold size. They are read from the best
   weight already in the logbook, so nothing new is saved and old saves count. */

const MEDAL_AT = [0, 0.4, 0.75] as const;        // as sizeFactor()
export const MEDAL_NAMES = ["", "Bronze", "Silver", "Gold"] as const;
export const MEDAL_COLORS = ["", "#d9915a", "#dbe6ee", "#ffd34d"] as const;

/** 0 for none, then 1 to 3. Junk has none. */
export function medal(s: Species, rec: SpeciesRecord | undefined): number {
  if (!rec?.count || s.junk) return 0;
  return MEDAL_AT.filter((_, i) => i === 0 || rec.heaviest >= medalKg(s, i + 1)).length;
}

/** The weight that wins a medal, rounded up to what the scale can show. */
export function medalKg(s: Species, m: number): number {
  const kg = s.weight[0] + (s.weight[1] - s.weight[0]) * MEDAL_AT[m - 1]!, unit = kg >= 100 ? 1 : kg >= 10 ? 10 : 100;
  return Math.ceil(kg * unit - 1e-6) / unit;
}
