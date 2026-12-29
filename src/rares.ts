import type { Look, SpeciesRecord } from "./types";

/* ------------------------------ RARE COLOURS ------------------------------
   Now and then a fish turns up in gold, white, near black or every colour at
   once. It fights as usual and pays more, and the logbook keeps each one.   */

interface RareLook { name: string; title: string; chance: number; mult: number; color: string; halo: string; }
/** `chance` for any fish that swims in; `halo` is the r,g,b of the glow round it. */
export const RARE: Record<Look, RareLook> = {
  golden:   { name: "Golden",   title: "Golden catch!",   chance: 0.035, mult: 2.2, color: "#ffd34d", halo: "255,214,90" },
  albino:   { name: "Albino",   title: "Albino catch!",   chance: 0.012, mult: 1.8, color: "#ffe6ea", halo: "255,236,240" },
  midnight: { name: "Midnight", title: "Midnight catch!", chance: 0.010, mult: 2.6, color: "#b9a2ff", halo: "168,134,255" },
  rainbow:  { name: "Rainbow",  title: "Rainbow catch!",  chance: 0.004, mult: 5,   color: "#ff9be4", halo: "255,150,225" }
};
export const LOOKS = Object.keys(RARE) as Look[];
/** A place whose goals are all done shows this many times more of them. */
export const MASTERED_LUCK = 2;

export const lookMult = (look: Look | null | undefined): number => look ? RARE[look].mult : 1;

/** Which colour one draw from 0 to 1 means, or null for the usual ones. */
export function lookFor(draw: number, goldLuck = 1, luck = 1): Look | null {
  let edge = 0;
  for (const l of LOOKS) if (draw < (edge += RARE[l].chance * luck * (l === "golden" ? goldLuck : 1))) return l;
  return null;
}

/** The colours of this fish landed so far. */
export const looksOf = (rec: SpeciesRecord | undefined): Look[] => LOOKS.filter((l) => rec?.looks?.[l]);
/** The r,g,b of a glow just now: a rainbow one goes round the wheel. */
export function haloOf(look: Look, time: number): string {
  if (look !== "rainbow") return RARE[look].halo;
  return [0, 2.1, 4.2].map((k) => Math.round(178 + 77 * Math.sin(time * 1.6 + k))).join(",");
}
