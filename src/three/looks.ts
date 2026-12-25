import { BOSS_IDS, SPECIES } from "../config";
import type { AnySpecies } from "../types";
import { DESIGNS } from "./designs";

/* --------------------------------- LOOKS ---------------------------------
   Which design shows a creature. A hidden one shows its family at most. A giant
   is no secret: it has a shape of its own.                                  */

const SHADOW = "shadow";
const GIANTS: readonly string[] = BOSS_IDS;
const PUFFED = 0.45;                 // past this a pufferfish is drawn blown up

const hasLook = (id: string): boolean => id in DESIGNS;

const LONG: readonly string[] = ["eel", "moray"], DEEP: readonly string[] = ["clown", "bluegill", "damsel", "puffer", "lionfish", "napoleon"];
const FAMILY: Partial<Record<AnySpecies["shape"], string>> = { crab: "sh_crawler", ray: "sh_ray", squid: "sh_arms", shark: "sh_hunter", marlin: "sh_hunter" };
const familyOf = (s: AnySpecies): string | undefined => LONG.includes(s.id) ? "sh_long" : DEEP.includes(s.id) ? "sh_deep" : FAMILY[s.shape];

/** Every shape a hidden creature can wear. */
export const SHADOWS: readonly string[] = [SHADOW, "sh_long", "sh_deep", "sh_crawler", "sh_ray", "sh_arms", "sh_hunter"];

// A family shows only where two kinds or more share it: alone, it would name the fish.
const shared = new Map<string, string>();
for (const s of SPECIES) {
  const f = familyOf(s);
  if (f && !s.junk && SPECIES.some((o) => o !== s && o.location === s.location && familyOf(o) === f)) shared.set(s.id, f);
}

/** Which design shows a creature: its own, or a shadow while hidden. */
export function pictureFor(s: AnySpecies, shown: boolean, puff = 0): string {
  if (!shown && shared.has(s.id)) return shared.get(s.id)!;
  if (!hasLook(s.id) || (!shown && !GIANTS.includes(s.id))) return SHADOW;
  return puff > PUFFED && hasLook(s.id + "_big") ? s.id + "_big" : s.id;
}

/** How much a frightened creature swells, on top of changing its look. */
export function puffScale(s: AnySpecies, puff: number): number {
  if (s.shape !== "puffer") return 1;
  return hasLook(s.id + "_big") ? (puff > PUFFED ? 0.82 + 0.18 * puff : 1 + 0.2 * puff) : 1 + 0.14 * puff;
}
