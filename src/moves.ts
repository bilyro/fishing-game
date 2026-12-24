import {
  CONFIG, JUMP_GRACE, MOVERS, MOVE_AT, MOVE_CALM, MOVE_HOLD, MOVE_REACH, MOVE_SECONDS, MOVE_TAPS, RUN_BONUS, RUN_MAX_X, RUN_MIN_X, RUN_RELIEF, SQUID_HIDE
} from "./config";
import { state } from "./state";
import { input } from "./input";
import { addBubbles, addRipple, addSplash } from "./spawn";
import { sfxBite, sfxSplash } from "./audio";
import { clamp, lerp, smooth } from "./util";
import type { Move, Reel, Species } from "./types";

/* -------------------------------- MOVES ----------------------------------
   What crabs, stingrays, squid and puffers do once in a fight. A crab grips a rock
   (tap to shake it), a stingray lies on the sand (hold to peel it up), a squid
   hides in ink (tap where it comes out), a puffer floats up too round to pull
   (let go). The bars hold still for it. Answering helps a little; missing it
   costs nothing.                                                          */

export function planMove(r: Reel, s: Species): void {
  if (!state.guide && !r.boss && MOVERS[s.id]) r.moveAt = MOVE_AT;
}

function begin(r: Reel): void {
  const h = state.hook, kind = MOVERS[h.fish!.species.id]!, x = clamp(h.x, RUN_MIN_X, RUN_MAX_X);
  const m: Move = { kind, t: 0, fromX: h.x, fromY: h.y, toX: x, toY: h.y, count: 0, ok: false };
  if (kind === "squid") {
    m.fromX = x;
    m.toX = clamp(x + (x < (RUN_MIN_X + RUN_MAX_X) / 2 ? 190 : -190), RUN_MIN_X, RUN_MAX_X); m.toY = clamp(h.y - 40, 360, 560);
    addBubbles(x, h.y, 10); sfxBite();
  }
  r.moveAt = undefined; r.move = m; r.flash = 0;
}

/** Pays for the answer, and leaves `rest` seconds to see that it worked. */
function answered(r: Reel, m: Move, rest: number): void {
  m.ok = true; m.t = Math.max(m.t, MOVE_SECONDS[m.kind] - rest);
  r.progress = Math.min(0.95, r.progress + RUN_BONUS);
  r.strain = Math.max(0, r.strain - RUN_RELIEF);
  sfxBite();
}

/** Moves it on. True while it holds the bars still. */
export function tickMove(r: Reel, dt: number): boolean {
  if (!r.move) {
    if (r.moveAt === undefined || (r.progress < r.moveAt && r.fightTime < r.moveAt * 14)) return false;
    begin(r);
  }
  const m = r.move!, h = state.hook, was = m.t, dur = MOVE_SECONDS[m.kind], bed = CONFIG.VH - 52;
  m.t += dt;
  const passed = (at: number): boolean => was < at && m.t >= at, open = !m.ok && m.t > 0.3;

  if (m.kind === "squid") {
    if (passed(SQUID_HIDE)) { addBubbles(m.toX, m.toY, 8); sfxSplash(); }
    const out = m.t >= SQUID_HIDE;
    h.x = out ? m.toX : m.fromX; h.y = out ? m.toY + Math.sin(m.t * 6) * 5 : m.fromY;
    // Space finds it wherever it is; a finger or the mouse has to be near.
    if (out && !m.ok && input.justPressed && (!input.at || Math.hypot(input.at.x - h.x, input.at.y - h.y) < MOVE_REACH)) answered(r, m, 0.4);
  } else if (m.kind === "puffer") {
    h.x = lerp(m.fromX, m.toX, smooth(m.t / 0.6));
    h.y = lerp(m.fromY, CONFIG.WATER_TOP + 40, smooth(m.t / 0.6)) + Math.sin(m.t * 7) * 6;
    if (passed(0.5)) { addSplash(h.x, CONFIG.WATER_TOP, 34, 260); addRipple(h.x, CONFIG.WATER_TOP, 2.2); sfxSplash(); }
    if (m.t >= MOVE_CALM[0] && was < MOVE_CALM[1] && input.pressed) m.count = 1;
    if (passed(MOVE_CALM[1]) && !m.count) answered(r, m, dur);
  } else {
    h.x = lerp(m.fromX, m.toX, smooth(m.t / 0.4));
    h.y = lerp(m.fromY, bed - (m.kind === "crab" ? 34 : 26), smooth(m.t / 0.4));
    if (m.ok) h.y -= smooth(1 - (dur - m.t) / 0.5) * 90;
    else if (open && m.kind === "crab") {
      if (input.justPressed) { m.count++; addBubbles(h.x, h.y + 40, 5); sfxSplash(); }
      if (m.count >= MOVE_TAPS) answered(r, m, 0.5);
    } else if (open) {
      m.count = input.pressed ? m.count + dt : 0;
      if (m.count >= MOVE_HOLD) answered(r, m, 0.5);
    }
  }
  if (m.t >= dur) { r.move = null; r.settle = true; r.grace = JUMP_GRACE; }
  return true;
}

/** How a creature is drawn during its move, or null: its heading and how much larger. */
export function movePose(): { angle: number; grow: number } | null {
  const m = state.reel?.move;
  if (!m) return null;
  switch (m.kind) {
    case "squid": return { angle: Math.PI, grow: m.t < 0.25 || m.t >= SQUID_HIDE ? 1.4 : 0 };
    case "puffer": return { angle: Math.PI, grow: 1 + 0.9 * smooth(m.t / 0.5) * (1 - smooth((m.t - MOVE_CALM[1]) / 0.4)) };
    case "ray": return { angle: m.ok ? Math.PI + 0.4 : Math.PI, grow: 1.35 };
    case "crab": return { angle: Math.PI, grow: 1.4 };
  }
}
