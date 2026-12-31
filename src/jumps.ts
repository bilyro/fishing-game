import { CONFIG, JUMPERS, JUMP_AIR, JUMP_CALM, JUMP_GRACE, JUMP_SECONDS, RUN_BONUS, RUN_MAX_X, RUN_MIN_X, RUN_RELIEF } from "./config";
import { state } from "./state";
import { input } from "./input";
import { addRipple, addSplash } from "./spawn";
import { addCrown } from "./splash";
import { sfxBite, sfxSplash } from "./audio";
import { clamp, lerp, rand, rng, smooth } from "./util";
import type { Reel, Species } from "./types";

/* -------------------------------- JUMPS ----------------------------------
   Some fish leap out of the water once in a fight. The bars hold still while
   it is up. Letting go of the line for the leap helps a little; holding on
   costs nothing.                                                          */

/** Decides, as the fight starts, how far reeled in the fish will be when it
    leaps. Goes after planRuns(): a fish that does both runs once, then leaps. */
export function planJump(r: Reel, s: Species): void {
  if (state.guide || r.boss || !JUMPERS.includes(s.id)) return;
  if (r.runsAt) r.runsAt.length = 1;
  r.jumpAt = r.runsAt ? 0.6 : 0.42;
}

const splash = (x: number): void => {
  addCrown(x, 1.25); addSplash(x, CONFIG.WATER_TOP, 18, 230); addRipple(x, CONFIG.WATER_TOP, 2.2); sfxSplash();
};

/** Moves the leap on. True while it holds the bars still. */
export function tickJump(r: Reel, dt: number): boolean {
  const h = state.hook;
  if (!r.jump) {
    if (r.run || r.jumpAt === undefined || (r.progress < r.jumpAt && r.fightTime < r.jumpAt * 14)) return false;
    r.jumpAt = undefined; r.flash = 0;
    r.jump = { t: 0, dir: h.x < (RUN_MIN_X + RUN_MAX_X) / 2 ? 1 : -1, fromX: h.x, fromY: h.y, upX: clamp(h.x, RUN_MIN_X, RUN_MAX_X), held: false, calm: false };
  }
  const m = r.jump, was = m.t, [up, down] = JUMP_AIR, [from, to] = JUMP_CALM, edge = CONFIG.WATER_TOP + 16;
  m.t += dt;
  const passed = (at: number): boolean => was < at && m.t >= at, u = clamp((m.t - up) / (down - up), 0, 1);
  h.x = m.t < up ? lerp(m.fromX, m.upX, smooth(m.t / up)) : m.upX + m.dir * 90 * u;
  h.y = m.t < up ? lerp(m.fromY, edge, smooth(m.t / up))
      : u < 1 ? edge - Math.sin(Math.PI * u) * 150
      : lerp(edge, edge + 54, smooth((m.t - down) / (JUMP_SECONDS - down)));
  if (passed(up) || passed(down)) splash(h.x);
  // Water runs off its back.
  if (h.y < CONFIG.WATER_TOP - 30 && rng() < dt * 45) state.particles.push({ x: h.x - m.dir * rand(10, 120), y: h.y + rand(-4, 14), vx: m.dir * rand(20, 90), vy: rand(-40, 60), life: rand(0.4, 0.8), max: 0.8, r: rand(1.6, 3.4), color: "#cfeeff" });

  if (m.t >= from && was < to && input.pressed) m.held = true;
  if (passed(to) && !m.held) {
    m.calm = true;
    r.progress = Math.min(0.95, r.progress + RUN_BONUS);
    r.strain = Math.max(0, r.strain - RUN_RELIEF);
    sfxBite();
  }
  if (m.t >= JUMP_SECONDS) { r.jump = null; r.settle = true; r.grace = JUMP_GRACE; }
  return true;
}

/** How a leaping fish is drawn, or null: its heading and how much larger. */
export function jumpPose(): { angle: number; grow: number } | null {
  const m = state.reel?.jump;
  if (!m) return null;
  const [up, down] = JUMP_AIR, u = clamp((m.t - up) / (down - up), 0, 1);
  const tilt = m.t < up ? -0.6 : lerp(-1.1, 1.1, u);
  return { angle: m.dir > 0 ? tilt : Math.PI - tilt, grow: 1 + (state.hook.fish?.species.shape === "ray" ? 0.45 : 1.1) * Math.sin(Math.PI * u) };   // a ray is wide enough already
}

