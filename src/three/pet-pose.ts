import type { PetPose } from "../pets";
import { clamp } from "../util";

/* ------------------------------ HOW A PET SITS ---------------------------
   What it would like to do now, as a handful of numbers, and springs that
   bring it there, so it never snaps from one thing to the next.            */

type Key = "lean" | "twist" | "neck" | "nod" | "turn" | "roll" | "ears" | "shut" | "mouth" | "tail" | "curl" | "wag" | "paw" | "wipe" | "lap" | "wing" | "lie" | "joy" | "sway" | "wide";
/** lean tips the chest forward (below 0) or back; nod, turn and roll are the head's, turn 0 along the dock and below 0 toward the viewer; ears -1 laid back to 1 pricked; tail 0 on the boards to 1 up; curl how far round it lies; paw 0 to 1 lifts one to its mouth, and wipe takes that on up to its ear; lap puts its tongue out; wing 0 to 1 spreads them; lie 0 to 1 settles it down; joy how high it hops. */
export type PetWish = Record<Key, number>;
const KEYS: Key[] = ["lean", "twist", "neck", "nod", "turn", "roll", "ears", "shut", "mouth", "tail", "curl", "wag", "paw", "wipe", "lap", "wing", "lie", "joy", "sway", "wide"];
const CALM: PetWish = { lean: 0, twist: 0, neck: 0, nod: 0, turn: -0.65, roll: 0, ears: 0.3, shut: 0, mouth: 0, tail: 0, curl: 1, wag: 0, paw: 0, wipe: 0, lap: 0, wing: 0, lie: 0, joy: 0, sway: 0, wide: 0 };

export interface PetMoment {
  kind: string; pose: PetPose; time: number;
  /** Which way the lure is: along the dock, and up. */
  look: { x: number; y: number };
  /** The lure is in the air, or something is on it. */
  busy: boolean;
}
const bump = (t: number, at: number, wide: number): number => Math.exp(-(((t - at) / wide) ** 2));
const step = (x: number, a: number, b: number): number => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** 1 between two times, easing in and out. */
const span = (t: number, a: number, b: number, soft = 0.35): number => step(t, a, a + soft) * (1 - step(t, b - soft, b));
const ROUND = 19;                       // seconds before a quiet pet does it all again

export function petWish(m: PetMoment): PetWish {
  const w: PetWish = { ...CALM }, t = m.time, bird = m.kind === "duck" || m.kind === "penguin", down = clamp(Math.atan2(m.look.y, Math.max(60, m.look.x)), -0.55, 0.75);
  if (m.pose === "idle") {
    // It watches the water, then you, then the old man, and tends to itself.
    const g = t % ROUND, you = span(g, 4.2, 7.2) * (m.busy ? 0 : 1), up = span(g, 8.2, 9.8) * (m.busy ? 0 : 1), self = span(g, 11.2, 15.4) * (m.busy ? 0 : 1);
    w.nod = down * (m.busy ? 0.8 : 0.45); w.turn = m.busy ? -0.35 : -0.65; w.ears = m.busy ? 0.9 : 0.3;
    w.turn -= 0.45 * you; w.nod += (0.05 - w.nod) * you + 0.30 * up; w.roll = 0.10 * Math.sin(t * 0.7) * you;
    w.ears += 0.7 * bump(g, 3.1, 0.12) + 0.7 * bump(g, 10.2, 0.12);
    w.wag = m.kind === "dog" ? 0.10 + 0.55 * you : 0.10; w.sway = m.kind === "penguin" ? 0.05 * Math.sin(t * 1.3) : 0;
    if (m.kind === "cat") { if (!m.busy) wash(w, g - 10.8); }
    else if (m.kind === "dog") { w.mouth = 0.85 * Math.max(self, you * 0.9); w.ears -= 0.3 * self; }
    else if (m.kind === "duck") { w.neck = 0.55 * self; w.turn += self * (-1.35 + 0.12 * Math.sin(t * 9)); w.nod += self * (-0.85 + 0.12 * Math.sin(t * 17)); w.shut = 0.5 * self; w.wing = 0.10 * self; w.mouth = 0.3 * self * (0.5 + 0.5 * Math.sin(t * 17)); w.wag += bump(g, 16.4, 0.35) * 2; }
    else { w.wing = 0.75 * self * (0.55 + 0.45 * Math.sin(t * 11)); w.lean = 0.05 * self; w.nod += 0.15 * self; w.sway += 0.08 * self * Math.sin(t * 5.5); }
  } else if (m.pose === "tilt") {
    // An old boot? It cocks its head.
    w.roll = 0.42 * (Math.sin(t * 1.5) > -0.2 ? 1 : -0.7); w.nod = 0.05; w.turn = -0.35; w.ears = 1; w.wide = 0.5; w.lean = -0.05;
  } else if (m.pose === "alert") {
    w.lean = -0.10; w.neck = bird ? -0.16 : -0.08; w.nod = down * 0.9 + 0.03 * Math.sin(t * 9); w.turn = -0.12; w.ears = 1; w.wide = 1; w.tail = 0.18; w.curl = 0.45; w.wag = m.kind === "cat" ? 0.7 : 0.35;
    w.wing = m.kind === "penguin" ? 0.28 : m.kind === "duck" ? 0.08 : 0; w.sway = bird ? 0.05 * Math.sin(t * 6) : 0.012 * Math.sin(t * 13);
  } else if (m.pose === "happy") {
    w.joy = 1; w.lean = 0.07; w.nod = 0.20 + 0.06 * Math.sin(t * 10); w.turn = -0.60; w.ears = m.kind === "dog" ? 0.4 : 0.9; w.wide = 0.5; w.mouth = m.kind === "cat" ? 0.35 : 0.85; w.tail = 0.85; w.curl = 0.1; w.wag = 1.6;
    w.wing = m.kind === "penguin" ? 0.75 + 0.3 * Math.sin(t * 15) : 0.65 + 0.4 * Math.sin(t * 24); w.sway = bird ? 0.09 * Math.sin(t * 9) : 0;
    if (m.kind === "penguin") { w.nod = 0.62; w.neck = -0.05; }                                                        // it calls to the sky
  } else if (m.pose === "sad") {
    w.lean = -0.10; w.neck = -0.28; w.nod = -0.55 + 0.03 * Math.sin(t * 1.4); w.turn = -0.50; w.roll = -0.06; w.ears = -1; w.shut = 0.42; w.curl = 1.1;
  } else {
    w.lie = 1; w.shut = 1; w.nod = m.kind === "penguin" ? -0.75 : -0.10; w.turn = m.kind === "penguin" ? -0.75 : -0.45; w.roll = bird ? 0 : -0.10; w.ears = -0.25 + 0.6 * bump(t % 7.7, 4, 0.12); w.curl = 1.15; w.neck = m.kind === "duck" ? 0.52 : m.kind === "penguin" ? -0.25 : 0;
  }
  if (m.kind === "dog") w.lap = Math.min(1, w.mouth * 1.4);
  w.shut = Math.max(w.shut, bump(t % 4.6, 1.3, 0.065), bump(t % 12.7, 7.4, 0.065), bump(t % 12.7, 7.7, 0.065));
  return w;
}

/** The cat washes its face, `t` seconds in: it licks a paw, draws it over its ear and down its cheek twice, licks again and wipes once more. */
function wash(w: PetWish, t: number): void {
  const at = span(t, 0, 6.6, 0.5); if (!at) return;
  const lick = span(t, 0.55, 2.50, 0.15) + span(t, 4.25, 5.23, 0.15), lap = lick * (0.5 - 0.5 * Math.cos((t - (t < 3.4 ? 0.55 : 4.25)) * 13));   // four licks, then two
  // Up quickly beside its face, then slowly down over it.
  let wipe = 0; for (const a of [2.5, 3.4, 5.2]) { const u = (t - a) / 0.9; if (u > 0 && u < 1) wipe = u < 0.35 ? step(u, 0, 0.35) : 1 - step(u, 0.38, 1); }
  const rub = span(t, 2.45, 4.25, 0.25) + span(t, 5.15, 6.1, 0.25), to = (k: Key, v: number): void => { w[k] += (v - w[k]) * at; };
  to("paw", span(t, 0.1, 6.2, 0.45)); to("wipe", wipe); to("lap", lap); to("mouth", 0.45 * lick * (0.45 + 0.55 * lap));
  to("lean", 0.02 - 0.05 * rub); to("neck", -0.20 - 0.10 * rub); to("nod", -0.50 + 0.20 * lap * lick - 0.22 * rub * (0.4 + 0.6 * wipe)); to("turn", -0.42 - 0.10 * rub); to("roll", 0.20 * rub * wipe - 0.04);
  to("shut", Math.max(0.55 * lick, rub * (0.55 + 0.45 * step(wipe, 0.05, 0.4)))); to("ears", 0.2 - 0.9 * rub * step(wipe, 0.45, 0.9));
}

const QUICK: Partial<Record<Key, number>> = { shut: 45, wing: 32, mouth: 22, paw: 11, wipe: 24, lap: 34, ears: 22, turn: 7, nod: 13, lie: 4.5, joy: 13, sway: 16, lean: 10, wag: 6, tail: 7, curl: 6 };

/** Eases a pet from one wish to the next. */
export class PetMood {
  at: PetWish = { ...CALM };
  private vel = Object.fromEntries(KEYS.map((k) => [k, 0])) as PetWish;
  private last = -1;
  /** How far on its wagging and its hopping are, in radians and in hops. */
  beat = 0; hops = 0;

  update(m: PetMoment): PetWish {
    const gone = m.time - this.last, cut = this.last < 0 || gone < 0 || gone > 0.5, dt = cut ? 0 : gone, w = petWish(m); this.last = m.time;
    if (cut) { this.at = { ...w }; for (const k of KEYS) this.vel[k] = 0; }
    for (let left = dt; left > 1e-6; left -= 1 / 120) { const s = Math.min(left, 1 / 120); for (const k of KEYS) { const f = QUICK[k] ?? 9; this.vel[k] += (f * f * (w[k] - this.at[k]) - 2 * f * this.vel[k]) * s; this.at[k] += this.vel[k] * s; } }
    this.beat += dt * (m.kind === "cat" ? 2.4 + 5 * Math.min(1, this.at.wag) : 5 + 11 * Math.min(1.4, this.at.wag));
    this.hops = this.at.joy > 0.02 ? this.hops + dt * HOPS : 0;
    return this.at;
  }
}
const HOPS = 1.75;                      // hops in a second
/** One hop, `u` hops in: how high it is, 0 to 1, and how far it is squashed (above 0) or drawn out. */
export function hop(u: number): { up: number; squash: number } {
  const t = u - Math.floor(u), a = clamp((t - 0.26) / 0.56, 0, 1), up = 4 * a * (1 - a);
  return { up, squash: bump(t, 0.16, 0.08) + 0.75 * bump(t, 0.90, 0.06) - 0.45 * bump(t, 0.34, 0.07) };
}
