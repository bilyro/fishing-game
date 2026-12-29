import { bossOf } from "./bosses";
import { PLACE_GOAL_COINS, PLACE_GOAL_IDS, PLACE_SCORES, SPECIES } from "./config";
import { medal } from "./medals";
import { looksOf } from "./rares";
import { state } from "./state";
import type { Location, PlaceGoalId, Species } from "./types";

/* ------------------------------ PLACE GOALS -------------------------------
   Six long goals for each place. Each pays once, on its own, and finishing all
   six wins a rod colour and draws more rare fish there. They are read from what
   the logbook already holds, so old saves count.                           */

export interface PlaceGoal { id: PlaceGoalId; text: string; have: number; need: number; done: boolean; }

export const PLACE_CATCHES = 60, PLACE_RARES = 4;
const fishAt = (loc: Location): Species[] => SPECIES.filter((s) => !s.junk && s.location === loc);
const key = (loc: Location, id: PlaceGoalId): string => loc + "-" + id;

export function placeGoals(loc: Location): PlaceGoal[] {
  const st = state.stats, fish = fishAt(loc), recs = fish.map((s) => st.species[s.id]), boss = bossOf(loc);
  const golds = Math.ceil(fish.length / 2), sum = (n: number[]): number => n.reduce((a, b) => a + b, 0);
  const line: Record<PlaceGoalId, [string, number, number]> = {
    find:  ["Find all " + fish.length + " fish", recs.filter((r) => r?.count).length, fish.length],
    many:  ["Land " + PLACE_CATCHES + " fish here", sum(recs.map((r) => r?.count ?? 0)), PLACE_CATCHES],
    gold:  ["Win a gold size with " + golds + " fish", fish.filter((s, i) => medal(s, recs[i]) === 3).length, golds],
    rare:  ["Land " + PLACE_RARES + " rare colors", sum(recs.map((r) => looksOf(r).length)), PLACE_RARES],
    score: ["Score " + PLACE_SCORES[loc] + " in one round", st.bestAt[loc] ?? 0, PLACE_SCORES[loc]],
    giant: ["Land the giant, " + boss.name, state.trophies[boss.id] ? 1 : 0, 1]
  };
  return PLACE_GOAL_IDS.map((id) => {
    const [text, have, need] = line[id], done = !!st.placeGoals[key(loc, id)];
    return { id, text, need, done, have: done ? need : Math.min(have, need) };
  });
}

export const mastered = (loc: Location): boolean => PLACE_GOAL_IDS.every((id) => state.stats.placeGoals[key(loc, id)]);

/** Pays for every goal of this place newly reached. Call before the awards are checked: one hangs on these. */
export function checkPlaceGoals(loc: Location = state.location): void {
  for (const g of placeGoals(loc)) {
    if (g.done || g.have < g.need) continue;
    state.stats.placeGoals[key(loc, g.id)] = true;
    state.coins += PLACE_GOAL_COINS[loc];
    state.unlockQueue.push({ kind: "challenge", a: { name: "Place goal done", desc: g.text + "  →  +" + PLACE_GOAL_COINS[loc] + " coins" }, t: 0 });
  }
}
