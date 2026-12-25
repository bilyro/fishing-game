import {
  CONFIG, JUMP_GRACE, RUN_BONUS, RUN_MAX_X, RUN_MIN_X, RUN_PACE, RUN_RELIEF, FEATS, FEAT_BEAT, FEAT_GHOST, FEAT_AT, FEAT_AT_GIANT, FEAT_CALM, FEAT_COST,
  FEAT_COST_MAX, FEAT_HIDE, FEAT_HOLD, FEAT_ONTO, FEAT_REST, FEAT_SECONDS, FEAT_STEPS, FEAT_UNSEEN_MAX
} from "./config";
import { BOSS_TIRED_SECONDS } from "./config";
import { state } from "./state";
import { input } from "./input";
import { addBubbles, addRipple, addSplash } from "./spawn";
import { sfxBite, sfxRun, sfxSplash } from "./audio";
import { buzzGiant } from "./haptics";
import { clamp, lerp, smooth } from "./util";
import type { Reel, Feat, FeatKind, Species } from "./types";

/* -------------------------------- FEATS ---------------------------------
   One thing a creature does once in a fight: most fish and the four giants
   have one of their own, and the small fry share a wriggle. The right answer helps a little; missing it tightens
   the line, never near enough to snap it. The bars hold still, except in the
   dark and while the fish is unseen, when keeping the mark on it IS the answer. */

/** Answered with so many quick taps. */
const TAPPED: readonly FeatKind[] = ["freeze", "wriggle", "chew", "charge"];

/** The beat nearest to now, counting from 1, and how many seconds off it is: below 0 before it. */
export function beatOf(m: Feat): { n: number; off: number } | null {
  const b = FEAT_BEAT[m.kind];
  if (!b) return null;
  const i = Math.max(0, Math.round((m.t - b[0]) / b[1]));
  return { n: i + 1, off: m.t - b[0] - i * b[1] };
}

/** Decides, as the fight starts, how far reeled in it will be by then. */
export function planFeat(r: Reel, s: Species): void {
  if (!state.guide && FEATS[s.id]) r.featAt = r.boss ? FEAT_AT_GIANT : FEAT_AT;
}

/** Seconds since it was answered or missed; below 0 while it is still open. */
export const featOver = (m: Feat): number => (m.doneT === null ? -1 : m.t - m.doneT);

function due(r: Reel): boolean {
  if (r.featAt === undefined || r.run || r.jump || r.move) return false;
  if (r.boss) return r.boss.t <= BOSS_TIRED_SECONDS && r.progress >= r.featAt;      // never in the middle of its run
  return r.progress >= r.featAt || r.fightTime >= r.featAt * 14;
}

function begin(r: Reel): void {
  const h = state.hook, kind = FEATS[h.fish!.species.id]!;
  r.feat = { kind, t: 0, stepT: 0, step: 0, dir: h.x < (RUN_MIN_X + RUN_MAX_X) / 2 ? 1 : -1, count: 0, ok: false, doneT: null, x: h.x, y: h.y, fromX: h.x, fromY: h.y, strain: r.strain };
  r.featAt = undefined; r.flash = 0;
  if (r.boss) buzzGiant();
  sfxRun();
}

function finish(r: Reel, m: Feat, ok: boolean): void {
  m.ok = ok; m.doneT = m.t; m.fromX = state.hook.x; m.fromY = state.hook.y;
  if (ok) {
    r.progress = Math.min(0.95, r.progress + RUN_BONUS);
    r.strain = Math.max(0, r.strain - RUN_RELIEF);
    sfxBite();
  } else {
    r.strain = Math.max(r.strain, Math.min(FEAT_COST_MAX, r.strain + FEAT_COST));
    r.neverStrained = false;
    sfxSplash();
  }
}

/** Counts one right swipe or tap; the last one answers it. */
function stepOn(r: Reel, m: Feat): void {
  m.step++; m.stepT = m.t; m.fromX = state.hook.x; m.dir = -m.dir;
  if (m.step >= FEAT_STEPS[m.kind]!) finish(r, m, true); else sfxSplash();
}

/** Where a feat drags the lure while it is open, from where it began. */
const ROAMS: Partial<Record<FeatKind, (m: Feat) => [number, number]>> = {
  wriggle: (m) => [Math.sin(m.t * 13) * 16 * smooth(m.t / 0.3), Math.sin(m.t * 17) * 9 * smooth(m.t / 0.3)],
  // Into the rock, and out as far as its eyes on every beat.
  hole: (m) => [holeOut(m) * -46, smooth(m.t / 0.6) * (CONFIG.VH - 88 - m.y)],
  pulse: (m) => [0, -Math.cos((m.t - FEAT_BEAT.pulse![0]) / FEAT_BEAT.pulse![1] * Math.PI * 2) * 16 * smooth(m.t / 0.4)],
  chew: (m) => [Math.sin(m.t * 20) * 5 * smooth(m.t / 0.3), 0],
  snap: (m) => { const b = beatOf(m)!; return [-46 * Math.exp(-((b.off / 0.13) ** 2)) * smooth(m.t / 0.4), 0]; },
  roll: (m) => [0, Math.sin(m.t * 7) * 12 * smooth(m.t / 0.4)],
  circle: (m) => { const a = m.t * 3.4, k = smooth(m.t / 0.5); return [-Math.sin(a) * 95 * k, (1 - Math.cos(a)) * 38 * k]; },
  sleep: (m) => [0, smooth(m.t / 1.6) * Math.max(0, Math.min(150, CONFIG.VH - 130 - m.y)) - m.step * 34 * smooth((m.t - m.stepT) / 0.3)],
  charge: (m) => [-190 * smooth(m.t / 1.4), 0]
};
/** How far it has its head out of the rock, 0 to 1. */
export const holeOut = (m: Feat): number => { const b = beatOf(m)!; return m.t < 0.65 ? 1 - smooth((m.t - 0.35) / 0.3) : 1 - smooth((Math.abs(b.off) - 0.22) / 0.16); };

/** Moves it on. True while it holds the bars still. */
export function tickFeat(r: Reel, dt: number): boolean {
  if (!r.feat) {
    if (!due(r)) return false;
    begin(r);
  }
  const m = r.feat!, h = state.hook, was = m.t, since = m.t - m.stepT, open = m.doneT === null && m.t > 0.2;
  m.t += dt;
  const passed = (at: number): boolean => was < at && m.t >= at, side = input.swipe || input.dx, late = m.t >= FEAT_SECONDS[m.kind];
  const live = m.kind === "dark" || m.kind === "fade";
  if (live) {
    if (m.kind === "fade") r.lungeIn = Math.max(r.lungeIn, 1);       // an unseen fish keeps still
    const [from, to] = FEAT_HIDE[m.kind as "dark" | "fade"];
    if (m.doneT === null && m.t > from && Math.abs(r.marker - r.zone) <= r.zoneWidth / 2) m.count += dt;
    if (m.doneT === null) r.strain = Math.min(r.strain, Math.max(m.strain, FEAT_UNSEEN_MAX));    // the line cannot snap while the fish is unseen
    if (passed(to)) finish(r, m, m.count >= (to - from) * FEAT_ONTO);
  } else if (m.doneT === null) switch (m.kind) {
    case "spark": case "sting": case "wave": {
      const [from, to] = FEAT_CALM[m.kind];
      if (m.t >= from && input.pressed) m.count = 1;
      if (m.kind === "wave" && passed(0.3)) addRipple(1100, CONFIG.WATER_TOP, 2.2);
      if (m.t >= to) finish(r, m, !m.count);
      break;
    }
    case "shake":
      if (open && since > 0.2 && side === -m.dir) stepOn(r, m);
      else if (since > FEAT_SECONDS.shake) finish(r, m, false);
      break;
    case "dive":
      if (open && (input.swipeY || input.dy) === -1) finish(r, m, true); else if (late) finish(r, m, false);
      break;
    case "mud": case "roll":                                            // either way first, then the other
      if (open && side && (m.step === 0 || side === m.dir)) { m.dir = side; stepOn(r, m); }
      else if (late) finish(r, m, false);
      break;
    case "ghost": {                                        // the lit one is it; the wrong one is a miss, but not the end of the last swipe
      const at = input.at, near = input.justPressed && !!at && Math.hypot(at.x - m.x - m.dir * FEAT_GHOST, at.y - m.y) < FEAT_GHOST * 0.8;
      if (open && since > 0.3 && (side === m.dir || near)) stepOn(r, m);
      else if ((open && since > (m.step ? 0.7 : 0.3) && input.swipe === -m.dir) || since > FEAT_SECONDS.ghost) finish(r, m, false);
      break;
    }
    case "sleep":
      if (open && since > 0.2 && (input.swipeY || input.dy) === -1) stepOn(r, m); else if (late) finish(r, m, false);
      break;
    case "pulse": case "snap": case "hole": {              // a tap off the beat uses that beat up
      const b = beatOf(m)!;
      if (open && input.justPressed && b.n > m.count) { m.count = b.n; if (Math.abs(b.off) <= FEAT_BEAT[m.kind]![2]) { stepOn(r, m); break; } }
      if (late) finish(r, m, false);
      break;
    }
    case "gulp": case "circle":
      m.count = open && input.pressed ? m.count + dt : 0;
      if (m.count >= FEAT_HOLD) finish(r, m, true); else if (late) finish(r, m, false);
      break;
    default:
      if (TAPPED.includes(m.kind) && open && input.justPressed) stepOn(r, m); else if (late) finish(r, m, false);
  }

  // Where it takes the lure meanwhile, and back again.
  const over = featOver(m), back = over < 0 ? 0 : smooth(over / FEAT_REST);
  if (m.kind === "shake") {
    h.x = over < 0 ? lerp(m.fromX, clamp(m.x + m.dir * 85, RUN_MIN_X, RUN_MAX_X), smooth((m.t - m.stepT) / 0.4)) : lerp(m.fromX, m.x, back);
  } else if (m.kind === "dive") {
    const down = smooth(m.t / 0.9) * (1 - back), room = Math.max(0, Math.min(210, CONFIG.VH - 130 - m.y));
    h.y = m.y + down * room; h.x = m.x - down * 26;
    if (Math.floor(m.t * 8) !== Math.floor(was * 8) && over < 0) addBubbles(h.x + 60, h.y - 60, 2);
  } else if (m.kind === "gulp") h.x = m.x + (over < 0 && !state.settings.reduceShake ? Math.sin(m.t * 34) * 3 : 0);
  else if (m.kind === "wave") h.y = m.y + Math.sin(m.t * 5) * 14 * (1 - back);
  else if (ROAMS[m.kind]) {
    const [dx, dy] = ROAMS[m.kind]!(m);
    h.x = over < 0 ? clamp(m.x + dx, RUN_MIN_X - 120, RUN_MAX_X) : lerp(m.fromX, m.x, back);
    h.y = over < 0 ? m.y + dy : lerp(m.fromY, m.y, back);
    if (over < 0 && Math.floor(m.t * 7) !== Math.floor(was * 7)) addBubbles(h.x + 40, h.y, m.kind === "sleep" ? 1 : 2);
  }
  if (m.kind === "wave" && passed(FEAT_CALM.wave[1])) { addSplash(500, CONFIG.WATER_TOP, 20, 200); sfxSplash(); }

  if (over >= FEAT_REST) { r.feat = null; r.settle = true; r.grace = JUMP_GRACE; }
  return !live;
}

/** How fast both bars move: slowly while the fish cannot be seen. */
export const featPace = (r: Reel): number => (r.feat && r.feat.doneT === null && r.feat.kind === "fade" ? RUN_PACE : 1);
/** An unseen fish stays where it was, so the spot can be remembered. */
export const featStill = (r: Reel): boolean => r.feat?.kind === "fade" && r.feat.doneT === null;
/** How much of the fish and its zone can be seen, 1 to 0. */
export function featSeen(): number {
  const m = state.reel?.feat;
  if (m?.kind === "ghost") return m.doneT === null ? 1 - smooth(m.t / 0.25) : smooth(featOver(m) / 0.35);      // its two ghosts are drawn instead
  if (m?.kind === "hole") return m.doneT === null ? holeOut(m) : 1;
  if (m?.kind !== "fade") return 1;
  return clamp(m.doneT === null ? 1 - (m.t - 0.15) / (FEAT_HIDE.fade[0] - 0.15) : featOver(m) / 0.35, 0, 1);
}

/** How it is drawn meanwhile, or null: its heading and how much larger. A giant keeps its own. */
export function featPose(): { angle: number; grow: number } | null {
  const m = state.reel?.feat;
  if (!m || state.reel!.boss) return null;
  const over = featOver(m), rest = over < 0 ? 1 : 1 - smooth(over / FEAT_REST), swell = (g: number): number => 1 + (g - 1) * smooth(m.t / 0.3) * rest;
  switch (m.kind) {
    case "spark": return { angle: Math.PI + (over < 0 ? Math.sin(m.t * 22) * 0.1 : 0), grow: swell(1.5) };
    case "shake": { const tilt = Math.sin(m.t * 24) * 0.1 * rest; return { angle: over < 0 && m.dir > 0 ? tilt : Math.PI - tilt, grow: swell(1.25) }; }
    case "dive": return { angle: Math.PI - (over < 0 ? 1.05 * smooth(m.t / 0.4) : lerp(1.05, -0.3, smooth(over / 0.4)) * rest), grow: swell(1.1) };
    case "dark": return { angle: Math.PI, grow: swell(1.35) };
    case "wriggle": return { angle: Math.PI + (over < 0 ? Math.sin(m.t * 26) * 0.35 : 0), grow: swell(1.8) };
    case "chew": return { angle: Math.PI + Math.sin(m.t * 20) * 0.07 * rest, grow: swell(1.35) };
    case "roll": return { angle: Math.PI + Math.sin(m.t * 7) * 0.55 * rest, grow: swell(1.25) };
    case "circle": { const a = m.t * 3.4; return { angle: over < 0 ? Math.atan2(Math.sin(a) * 0.4, -Math.cos(a)) : Math.PI, grow: swell(1.2) }; }
    case "sleep": return { angle: Math.PI - 0.22 * smooth(m.t / 0.8) * rest, grow: swell(1.1) };
    case "snap": return { angle: Math.PI, grow: swell(1.3) };
    case "charge": return { angle: over < 0 ? Math.PI + Math.sin(m.t * 24) * 0.05 : Math.PI, grow: swell(1.3) };
    default: return { angle: Math.PI, grow: swell(1.6) };
  }
}
