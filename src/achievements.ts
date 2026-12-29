import { ACHIEVEMENTS, CHALLENGES, CHALLENGE_REWARDS } from "./config";
import { state } from "./state";
import { persist } from "./storage";
import type { Location, SessionChallenge, SpeciesRecord } from "./types";

/* ------------------------- ACHIEVEMENTS & CHALLENGES ---------------------
   checkAchievements()/checkSessionChallenges() are called from the same call
   sites (update.ts, after anything that could move a stat), but achievements
   only ever toast while challenges also pay out immediately — see each
   function's comment below. Lives in its own module because it is the one
   place that needs config.ts's static definitions AND state.ts's live state
   AND storage.ts side effects all at once. */

export function speciesStat(id: string): SpeciesRecord {
  const st = state.stats.species;
  let rec = st[id];
  if (!rec) { rec = { count: 0, heaviest: 0, kg: 0 }; st[id] = rec; }
  return rec;
}

/* Called after anything that could move a stat. Newly satisfied achievements are
   queued as toasts rather than shown immediately, so a burst still reads one by one. */
export function checkAchievements(): void {
  for (const a of ACHIEVEMENTS) {
    if (state.achieved[a.id]) continue;
    let ok = false;
    try { ok = !!a.test(state.stats); } catch (e) { ok = false; }
    if (!ok) continue;
    state.achieved[a.id] = true;
    state.unlockQueue.push({ a: a, t: 0 });
  }
}

export const achievedCount = (): number => ACHIEVEMENTS.filter(a => state.achieved[a.id]).length;

const picked = new Map<Location, SessionChallenge[]>();
/** Shows the two goals of this place, picked the first time it is fished in a visit. */
export function visitGoals(loc: Location = state.location): void {
  let two = picked.get(loc);
  if (!two) {
    // Not the game's own dice: which goals come up must not change which fish do.
    const pool = CHALLENGES[loc].map((c) => ({ c, k: Math.random() })).sort((a, b) => a.k - b.k);
    picked.set(loc, two = pool.slice(0, 2).map(({ c }) => ({ ...c, done: false, pays: CHALLENGE_REWARDS[loc] })));
  }
  state.session.challenges = two;
}

/* Same shape as checkAchievements(), checked from the same call sites, but
   pays out immediately instead of only toasting. */
export function checkSessionChallenges(): void {
  for (const c of state.session.challenges) {
    if (c.done) continue;
    let ok = false;
    try { ok = !!c.test(state.session); } catch (e) { ok = false; }
    if (!ok) continue;
    c.done = true;
    state.coins += c.pays;
    state.stats.challengesCompleted++;
    persist();
    state.unlockQueue.push({
      kind: "challenge",
      a: { name: "Challenge complete", desc: c.text + "  →  +" + c.pays + " coins" },
      t: 0
    });
  }
}
