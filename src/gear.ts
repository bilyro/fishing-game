import { CONFIG, UPGRADE_COSTS, MAX_LEVEL, SKILL_COSTS, SKILL_MAX_LEVEL, HAUL_RAMP, provideLiveLevelLookups } from "./config";
import { state, isNight } from "./state";
import type { Reel } from "./types";

/* ---- gear effects: every read of a tunable goes through one of these ---- */

export const lvl = (id: string): number => state.upgrades[id] || 0;

export const gear = {
  zoneWidth:  (w: number): number => Math.min(0.62, w * (1 + 0.09 * lvl("hook"))),
  grip:       (g: number): number => g * Math.pow(0.87, lvl("line")),
  pull:       (p: number): number => p * (1 + 0.13 * lvl("reel")),
  biteRadius: (): number => CONFIG.BITE_RADIUS * (1 + 0.16 * lvl("lure")),
  interestDelay: (): number => CONFIG.INTEREST_DELAY * Math.pow(0.90, lvl("lure")),
  reactWindow:   (): number => CONFIG.REACT_WINDOW + 0.18 * lvl("nerve"),
  bitePower:  (b: number): number => Math.min(0.98, b + 0.07 * lvl("bait") + (isNight() ? CONFIG.NIGHT_BITE_BONUS : 0))
};

export const upgradeCost = (id: string): number | null => (lvl(id) >= MAX_LEVEL ? null : UPGRADE_COSTS[lvl(id)]!);

export const skillLevel = (id: string): number => state.skills[id] || 0;
export const skillCost = (id: string): number | null =>
  skillLevel(id) >= SKILL_MAX_LEVEL ? null : SKILL_COSTS[skillLevel(id)]!;

/* Power Haul: momentum from an unbroken run inside the zone, 0 when you slip
   out. Read by both the reeling simulation (update.ts) and the shop-chip
   status readout (render-hud.ts), so it lives here rather than in either. */
export function haulBonus(reel: Reel): number {
  const lv = skillLevel("haul");
  if (!lv) return 1;
  return 1 + Math.min(reel.inZoneT / HAUL_RAMP, 1) * 0.15 * lv;
}

// Wires the two achievement tests ("geared"/"tooled") in config.ts that need
// live shop levels — see config.ts's provideLiveLevelLookups comment for why
// this indirection exists instead of a direct import.
provideLiveLevelLookups(lvl, skillLevel);
