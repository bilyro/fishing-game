import { CONFIG, ACHIEVEMENTS, CHALLENGES } from "./config";
import { state } from "./state";
import { sfxLand } from "./audio";
import { persist } from "./storage";
import { rng } from "./util";
import type { SpeciesRecord } from "./types";

/* ------------------------- ACHIEVEMENTS & CHALLENGES ---------------------
   checkAchievements()/checkSessionChallenges() are called from the same call
   sites (update.ts, after anything that could move a stat), but achievements
   only ever toast while challenges also pay out immediately — see each
   function's comment below. Lives in its own module because it is the one
   place that needs config.ts's static definitions AND state.ts's live state
   AND audio.ts/storage.ts side effects all at once. */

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
    sfxLand();
  }
}

export const achievedCount = (): number => ACHIEVEMENTS.filter(a => state.achieved[a.id]).length;

/* Shuffle-and-take-2, using the same seeded rng() everything else in the lake
   uses. Called once per page load, after boot.ts has stamped state.session. */
export function pickSessionChallenges(): void {
  const pool = CHALLENGES.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i]!; pool[i] = pool[j]!; pool[j] = tmp;
  }
  state.session.challenges = pool.slice(0, 2).map(c => (
    { id: c.id, text: c.text, target: c.target, test: c.test, done: false }
  ));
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
    state.coins += CONFIG.CHALLENGE_REWARD;
    state.stats.challengesCompleted++;
    persist();
    state.unlockQueue.push({
      kind: "challenge",
      a: { name: "Challenge complete", desc: c.text + "  →  +" + CONFIG.CHALLENGE_REWARD + " coins" },
      t: 0
    });
    sfxLand();
  }
}
