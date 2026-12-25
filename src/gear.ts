import {
  CONFIG, UPGRADES, SKILLS, UPGRADE_COSTS, MAX_LEVEL, SKILL_COSTS, SKILL_MAX_LEVEL, HAUL_RAMP, HAUL_PCT_PER_LEVEL, BAITS, provideLiveLevelLookups,
  HOOK_PCT_PER_LEVEL, LINE_GRIP_DECAY_PER_LEVEL, REEL_PCT_PER_LEVEL, LURE_RADIUS_PCT_PER_LEVEL, LURE_DELAY_DECAY_PER_LEVEL,
  NERVE_SEC_PER_LEVEL, BAIT_PCT_PER_LEVEL,
  LOCATIONS, PLACE_COSTS
} from "./config";
import { state, isLocationUnlocked, isNight, isStorm } from "./state";
import type { Reel, Bait } from "./types";

/* ---- gear effects: every read of a tunable goes through one of these ---- */

export const lvl = (id: string): number => state.upgrades[id] || 0;

export const gear = {
  zoneWidth:  (w: number): number => Math.min(0.62, w * (1 + HOOK_PCT_PER_LEVEL * lvl("hook"))),
  grip:       (g: number): number => g * Math.pow(LINE_GRIP_DECAY_PER_LEVEL, lvl("line")),
  pull:       (p: number): number => p * (1 + REEL_PCT_PER_LEVEL * lvl("reel")),
  biteRadius: (): number => CONFIG.BITE_RADIUS * (1 + LURE_RADIUS_PCT_PER_LEVEL * lvl("lure"))
                * (state.hook.stillT > CONFIG.STILL_SECONDS ? CONFIG.STILL_NOTICE : 1),
  interestDelay: (): number => CONFIG.INTEREST_DELAY * Math.pow(LURE_DELAY_DECAY_PER_LEVEL, lvl("lure")),
  reactWindow:   (): number => CONFIG.REACT_WINDOW + NERVE_SEC_PER_LEVEL * lvl("nerve"),
  bitePower:  (b: number): number => Math.min(0.98, b + BAIT_PCT_PER_LEVEL * lvl("bait")
                + (isNight() ? CONFIG.NIGHT_BITE_BONUS : 0)
                + (isStorm() ? CONFIG.STORM_BITE_BONUS : 0))
};

export const upgradeCost = (id: string): number | null => (lvl(id) >= MAX_LEVEL ? null : UPGRADE_COSTS[lvl(id)]!);

export const skillLevel = (id: string): number => state.skills[id] || 0;
export const skillCost = (id: string): number | null =>
  skillLevel(id) >= SKILL_MAX_LEVEL ? null : SKILL_COSTS[skillLevel(id)]!;

/* The Tackle Box's current pick (see Bait, types.ts) — falls back to the
   neutral BAITS[0] if state.baitId ever holds an id that isn't in the list
   (should not happen; only the chip click in boot.ts ever sets it, always
   from BAITS itself). Read by pickSpecies()/spawnFish() in spawn.ts. */
export const currentBait = (): Bait => BAITS.find(b => b.id === state.baitId) ?? BAITS[0]!;

/* Power Haul: momentum from an unbroken run inside the zone, 0 when you slip
   out. Read by both the reeling simulation (update.ts) and the shop-chip
   status readout (render-hud.ts), so it lives here rather than in either. */
export function haulBonus(reel: Reel): number {
  const lv = skillLevel("haul");
  if (!lv) return 1;
  return 1 + Math.min(reel.inZoneT / HAUL_RAMP, 1) * HAUL_PCT_PER_LEVEL * lv;
}

// Wires the two achievement tests ("geared"/"tooled") in config.ts that need
// live shop levels — see config.ts's provideLiveLevelLookups comment for why
// this indirection exists instead of a direct import.
provideLiveLevelLookups(lvl, skillLevel);

/** True while a fish has the bait in its mouth, from the bite until it has been shown off. */
export const baitTaken = (): boolean => !!state.hook.fish || (state.phase === "resolving" && !!state.banner?.landed);

/** From this price on, the shop asks before it takes your coins. */
export const ASK_FROM = 1000;

/** Whether you can pay for gear, a skill or a place. Clothes and pets are left out, so the title does not nag. */
export const canUpgrade = (): boolean =>
  [...UPGRADES.map((u) => upgradeCost(u.id)), ...SKILLS.map((s) => skillCost(s.id)),
   ...LOCATIONS.map((l) => isLocationUnlocked(l) ? null : PLACE_COSTS[l])].some((c) => c !== null && c <= state.coins);
