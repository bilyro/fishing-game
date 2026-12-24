import { CONFIG, RUNNERS, RUN_ANSWER, RUN_BONUS, RUN_FAR, RUN_MAX_X, RUN_MIN_X, RUN_PACE, RUN_RELIEF, RUN_SECONDS } from "./config";
import { state } from "./state";
import { input } from "./input";
import { addRipple } from "./spawn";
import { sfxBite, sfxRun } from "./audio";
import { clamp, lerp } from "./util";
import type { Reel, Species } from "./types";

/* --------------------------------- RUNS ----------------------------------
   Strong fish bolt across the lake in the middle of a fight. Swipe the other
   way, or press the other arrow, to turn one: that helps a little. Missing it
   only takes longer. Giants have a run of their own, in bosses.ts.          */

/** Decides, as the fight starts, how far reeled in the fish will be when it runs. */
export function planRuns(r: Reel, s: Species): void {
  if (state.guide || r.boss || !RUNNERS.includes(s.id)) return;
  r.runsAt = s.points >= 200 ? [0.18, 0.65] : [0.18];
}

function begin(r: Reel): void {
  const h = state.hook, dir = h.x < (RUN_MIN_X + RUN_MAX_X) / 2 ? 1 : -1;
  r.run = { t: 0, dir, fromX: h.x, toX: clamp(h.x + dir * RUN_FAR, RUN_MIN_X, RUN_MAX_X), turned: false };
  r.flash = 0;
  sfxRun();
}

export function tickRun(r: Reel, dt: number): void {
  if (!r.run) {
    const at = r.runsAt?.[0];
    if (at === undefined || (r.progress < at && r.fightTime < at * 14)) return;
    r.runsAt!.shift(); begin(r);
  }
  const m = r.run!, h = state.hook, was = m.t;
  m.t += dt;
  if (!m.turned) {
    const k = clamp(m.t / 1.8, 0, 1);
    h.x = lerp(m.fromX, m.toX, k * k * (3 - 2 * k));
    if (Math.floor(m.t * 9) !== Math.floor(was * 9)) addRipple(h.x, CONFIG.WATER_TOP, 0.7);
    if (m.t > RUN_ANSWER && (input.swipe || input.dx) === -m.dir) {
      m.turned = true; m.t = Math.max(m.t, RUN_SECONDS - 1.2);        // time to see that it worked
      r.progress = Math.min(0.95, r.progress + RUN_BONUS);
      r.strain = Math.max(0, r.strain - RUN_RELIEF);
      sfxBite();
    }
  }
  if (m.t >= RUN_SECONDS) r.run = null;
}

/** How fast both bars move: slowly while a run goes unanswered. */
export const runPace = (r: Reel): number => (r.run && !r.run.turned ? RUN_PACE : 1);

/** Which way the rod is dragged during a run; null outside one. */
export const runBend = (r: Reel): number | null => (r.run ? (r.run.turned ? -3 : 4) * r.run.dir : null);

/** How a running fish is drawn, or null: its heading and how much larger. */
export function runPose(): { angle: number; grow: number } | null {
  const m = state.reel?.run;
  if (!m) return null;
  const tilt = Math.sin(m.t * 11) * 0.12;
  return { angle: (m.turned ? -m.dir : m.dir) > 0 ? tilt : Math.PI - tilt, grow: 1.35 };
}
