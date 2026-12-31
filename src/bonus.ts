import { CONFIG, SPECIES, TREASURE_CHANCE, TREASURE_PRIZES, TREASURE_REACH, TREASURE_SHOW, TREASURE_SINK, WANTED_BASE, WANTED_POINTS_MULT } from "./config";
import { state, setPhase } from "./state";
import { letGo } from "./input";
import { addCrown } from "./splash";
import { addBubbles, addPopup, addRipple, addSparkle, addSplash } from "./spawn";
import { sfxChestSplash, sfxChestOpen, sfxCoins } from "./audio";
import { buzzChest } from "./haptics";
import { dailyChest } from "./daily";
import { clamp, rand, rng } from "./util";
import type { Location, Species, Wanted } from "./types";

/* ----------------------------- ROUND BONUSES ------------------------------
   Two ways to earn more than the fish are worth: a chest that sometimes sinks
   to the lake bed, and one named fish a round that pays extra. Both are free,
   so there is never anything to lose. What they pay goes into round.bonus,
   beside the score, so records still measure fishing alone.                */

/* ---- the wanted fish ---- */

export const wantedReward = (s: Species): number =>
  Math.round((WANTED_BASE[s.location] + s.points * WANTED_POINTS_MULT) / 10) * 10;

export function pickWanted(loc: Location, last: string | null): Wanted {
  const pool = SPECIES.filter((s) => !s.junk && s.location === loc && s.id !== last), s = pool[Math.floor(rng() * pool.length)]!;
  return { id: s.id, reward: wantedReward(s), done: false };
}

/** The wanted fish, if none is in the lake or on the hook: the next to swim in. */
export function missingWanted(): Species | null {
  const w = state.round.wanted;
  if (!w || w.done || state.hook.fish?.species.id === w.id || state.fish.some((f) => f.species.id === w.id)) return null;
  return SPECIES.find((s) => s.id === w.id) ?? null;
}

/** Pays for the wanted fish the first time it is landed. */
export function claimWanted(id: string): number {
  const w = state.round.wanted;
  if (!w || w.done || w.id !== id) return 0;
  w.done = true; state.round.bonus += w.reward;
  return w.reward;
}

/* ---- the chest ---- */

/** Seconds until this round's chest drops, or null when there is none. */
export const rollChest = (): number | null => rng() < TREASURE_CHANCE ? rand(6, CONFIG.ROUND_SECONDS * 0.55) : null;

export const CHEST_FOOT = CONFIG.VH - 6;
/** Where the chest's foot is while it sinks and once it has settled. */
export const chestY = (t: number): number => CONFIG.WATER_TOP + (CHEST_FOOT - CONFIG.WATER_TOP) * clamp(t / TREASURE_SINK, 0, 1);

export function shuffledPrizes(loc: Location): number[] {
  const p = [...TREASURE_PRIZES[loc]];
  for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [p[i], p[j]] = [p[j]!, p[i]!]; }
  return p;
}

/** Drops the chest when it is due, and opens it once the lure touches it. */
export function tickChest(dt: number): void {
  const r = state.round, h = state.hook;
  if (r.chestIn !== null && (r.chestIn -= dt) <= 0) {
    r.chestIn = null;
    r.chest = { x: rand(480, 1030), t: 0 };            // clear of the arrows and the JIG button
    addCrown(r.chest.x, 1); addSplash(r.chest.x, CONFIG.WATER_TOP, 12, 190); addRipple(r.chest.x, CONFIG.WATER_TOP);
    addPopup(r.chest.x, CONFIG.WATER_TOP - 20, "TREASURE!", "#ffd75e");
    sfxChestSplash();
  }
  const c = r.chest;
  if (!c) return;
  c.t += dt;
  if (c.t < TREASURE_SINK) { if (rng() < dt * 14) addBubbles(c.x, chestY(c.t) - 30, 1); return; }
  if (rng() < dt * 2.5) addSparkle(c.x, CHEST_FOOT - 40, 1);
  if (state.phase !== "waiting" || Math.abs(h.x - c.x) > TREASURE_REACH || h.y < CHEST_FOOT - 58) return;
  r.chest = null;
  state.treasure = { prizes: shuffledPrizes(state.location), pick: null, t: 0 };
  letGo(); sfxChestOpen(); buzzChest(); setPhase("treasure");            // not a fishing phase, so the clock waits
}

export function openChest(i: number): void {
  const t = state.treasure;
  if (!t || t.pick !== null) return;
  t.pick = i; t.t = 0; state.round.bonus += t.prizes[i]!;
  dailyChest();
  sfxChestOpen();
}

/** The clock of the chests' screen. The coins ring out as they jump. */
export function tickTreasure(dt: number): void {
  const t = state.treasure;
  if (!t) return;
  const was = t.t; t.t += dt;
  if (t.pick !== null && was < TREASURE_SHOW.coins && t.t >= TREASURE_SHOW.coins) sfxCoins();
}

/** Back to fishing, once a chest has been picked. */
export function leaveTreasure(): void {
  if (state.phase !== "treasure" || state.treasure?.pick == null) return;
  state.treasure = null; setPhase("waiting");
  state.hook.targetY = CONFIG.DEFAULT_DEPTH;          // back up to where the fish are
}
