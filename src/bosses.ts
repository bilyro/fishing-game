import {
  BOSSES, BOSS_AFTER, BOSS_BEFORE_END, BOSS_CHANCE, BOSS_LATEST, BOSS_PRIZES, BOSS_RUN_LOSS, BOSS_RUN_SECONDS, BOSS_RUN_SPEED,
  BOSS_SPEED_MAX, BOSS_STAY, BOSS_TIRED_SECONDS, BOSS_TIRED_SPEED, BOSS_TIRED_WIDTH, BOSS_DRAW_SIZE, CONFIG, SHAKE_LUNGE_MAG, rollWeight
} from "./config";
import { state } from "./state";
import { spawnFish } from "./spawn";
import { sfxHuge, sfxRun } from "./audio";
import { buzzGiant } from "./haptics";
import { clamp, lerp, rand, rng } from "./util";
import type { Fish, Location, Reel, RoamingFish, Species } from "./types";

/* -------------------------------- BOSSES ---------------------------------
   One giant for each place. Now and then it swims by; bring the lure close
   and it takes it. The fight comes in three rounds with a run between them.
   Winning pays coins and puts it on the trophy board.                      */

export const isBoss = (s: { id: string }): boolean => BOSSES.some((b) => b.id === s.id);
export const bossOf = (loc: Location): Species => BOSSES.find((b) => b.location === loc)!;

/** When in this round the giant swims in, in seconds from the start, or null. */
export function rollBoss(): number | null {
  if (state.guide || rng() >= BOSS_CHANCE) return null;
  return rand(BOSS_AFTER, BOSS_LATEST);
}

/** How much water a giant needs above and below its middle. */
const headroom = (s: Species): number => s.length * BOSS_DRAW_SIZE * 0.2;
export const bossDepth = (s: Species, y: number): number => clamp(y, CONFIG.WATER_TOP + headroom(s) + 8, CONFIG.VH - headroom(s));

/** Puts the giant of this place just off one side of the lake. */
export function summonBoss(): RoamingFish {
  const s = bossOf(state.location), f = spawnFish(true, s);
  const left = rng() < 0.5, out = s.length * 0.45;
  f.golden = false; f.kg = rollWeight(s); f.sizeT = 0.5;      // always drawn the same size
  f.x = left ? -out : CONFIG.VW + out;
  f.y = bossDepth(s, rand(s.depth[0], s.depth[1]));
  f.angle = left ? 0 : Math.PI; f.dir = left ? 1 : -1;
  f.wanderX = CONFIG.VW * (left ? 0.45 : 0.55); f.wanderY = f.y; f.wanderT = 9;
  f.speed = f.cruise = s.speed;
  state.fish.push(f);
  state.phantomIn = Math.max(state.phantomIn, BOSS_STAY);     // no second big shadow beside it
  for (let i = state.fish.length - 1; i >= 0; i--) if (state.fish[i]!.phantom) state.fish.splice(i, 1);
  state.popups.push({ x: 610, y: 470, text: "SOMETHING HUGE IS HERE!", color: "#ffd75e", size: 54, t: 0, life: 2.8 });
  state.round.bossLeft = BOSS_STAY;
  sfxHuge(); buzzGiant();
  return f;
}

/** The clock behind the visit: it arrives, stays a while, then leaves. */
export function tickBoss(dt: number): void {
  const r = state.round;
  if (state.guide) return;
  if (r.bossLeft > 0) { r.bossLeft = Math.max(0, r.bossLeft - dt); return; }
  if (r.bossAt === null || CONFIG.ROUND_SECONDS - r.timeLeft < r.bossAt) return;
  if (r.timeLeft < BOSS_BEFORE_END) { r.bossAt = null; return; }
  // Not while the line is busy: it waits for the lure to be free.
  if (state.phase !== "aiming" && state.phase !== "casting" && state.phase !== "sinking" && state.phase !== "waiting") return;
  r.bossAt = null;
  summonBoss();
}

/** True once a visiting giant has had enough: it swims for the nearer side. */
export const bossLeaving = (): boolean => state.round.bossLeft <= 0;

/** Where a roaming giant heads, and whether it has swum out of the lake. */
export function bossRoam(f: Fish): boolean {
  const s = f.species, out = s.length;
  if (bossLeaving()) { f.wanderX = f.x < CONFIG.VW / 2 ? -out * 2 : CONFIG.VW + out * 2; f.wanderY = f.y; f.wanderT = 1; }
  else if (f.wanderT <= 0 || Math.abs(f.wanderX - f.x) < 60) {
    // Long slow crossings, from one end of the lake to the other.
    f.wanderX = f.x < CONFIG.VW / 2 ? rand(850, 1100) : rand(420, 560);
    f.wanderY = bossDepth(f.species as Species, rand(s.depth[0], s.depth[1]));
    f.wanderT = 14;
  }
  return bossLeaving() && (f.x < -out * 0.7 || f.x > CONFIG.VW + out * 0.7);
}

/* ---- the fight ---- */

/** True while a giant has the bait: the round clock waits. */
export const bossOnLine = (): boolean => !!state.hook.fish && isBoss(state.hook.fish.species);

/** Which of the three rounds is being fought, 1 to 3. */
export const bossRound = (r: Reel): number => (r.boss?.runs ?? 0) + 1;

/** A third reeled in starts a run; after a run it tires for a while. */
export function tickBossFight(r: Reel, dt: number): void {
  const b = r.boss!;
  b.t = Math.max(0, b.t - dt);
  if (b.runs < 2 && r.progress >= (b.runs + 1) / 3) {
    b.runs++; b.t = BOSS_RUN_SECONDS + BOSS_TIRED_SECONDS;
    r.progress = Math.max(0, r.progress - BOSS_RUN_LOSS);
    r.zoneDir = r.zone < 0.5 ? 1 : -1;
    r.flash = 1.4; state.shakeMag = SHAKE_LUNGE_MAG;
    sfxRun(); buzzGiant();
  }
  const running = b.t > BOSS_TIRED_SECONDS, tired = b.t > 0 && !running;
  r.baseSpeed = Math.min(BOSS_SPEED_MAX, b.speed * (running ? BOSS_RUN_SPEED : tired ? BOSS_TIRED_SPEED : 1));
  r.baseWidth = b.width * (tired ? BOSS_TIRED_WIDTH : 1);
  r.zoneSpeed = Math.min(BOSS_SPEED_MAX, r.zoneSpeed);      // its head shakes are capped too
  // The line runs out across the lake while it pulls, and comes back after.
  const h = state.hook, away = running ? Math.sin(Math.PI * (b.t - BOSS_TIRED_SECONDS) / BOSS_RUN_SECONDS) : 0;
  h.x = lerp(h.x, b.x + away * 120, Math.min(1, dt * 3));
}

/** Where the fight is held, so the whole giant stays on screen. */
export const bossFightX = (s: Species, x: number): number => clamp(x, 620, CONFIG.VW - s.length * BOSS_DRAW_SIZE - 130);

/** Pays the prize, at once so that nothing can lose it, and keeps the heaviest for the trophy board. */
export function claimBoss(s: Species, kg: number): { prize: number; record: boolean } {
  const prize = BOSS_PRIZES[s.location], record = kg > (state.trophies[s.id] ?? 0);
  state.coins += prize;
  if (record) state.trophies[s.id] = kg;
  return { prize, record };
}
