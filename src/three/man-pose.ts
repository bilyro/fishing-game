import type { Phase } from "../types";
import { clamp } from "../util";

/* ------------------------------- HIS POSE --------------------------------
   How the fisherman holds himself from moment to moment. `wish` says how he
   would like to sit right now; the Poser eases him there, so he never jumps
   from one pose to the next. Only for show: the rules never read any of it.
   Units and axes are three/man.ts's.                                        */

export type V3 = [number, number, number];
/** A fist: its middle, the line it is closed round, and which way its knuckles point. */
export interface Fist { at: V3; axis: V3; up: V3 }
export interface ManPose {
  /** Radians: back (+) or forward, and toward the viewer (-). */
  lean: number; twist: number;
  /** His head, on top of that: up (+), toward the viewer (-), and tipped to a side. */
  nod: number; turn: number; roll: number;
  gazeX: number; gazeY: number;
  /** 0 to 1 each. */
  shut: number; effort: number; wonder: number; mouth: number; shrug: number;
  breath: number;
  rodHand: Fist; reelHand: Fist;
  /** Each boot, his right first: along, up, sideways, and its toes raised. */
  feet: [number, number, number, number][];
}

/** What he can see and feel. */
export interface Moment {
  time: number; phase: Phase;
  /** Of a fight: 0 to 1 how close the line is to breaking, how heavy the fish is, and whether he is winding. */
  strain: number; heft: number; winding: boolean;
  /** Which way it runs: 1 out over the lake, -1 toward him, 0 when it does not. */
  run: number; leaping: boolean;
  /** How far a cast is drawn back, and how far through its flight it is, 0 to 1. */
  power: number; cast: number; jig: boolean;
  /** How far back the rod is right now, 0 to 1: rod.ts swings it. */
  swing?: number;
  /** After a fight: a fish "won" or "lost", an "odd" thing pulled up, or null; and the seconds since. */
  end: "won" | "lost" | "odd" | null; since: number;
  /** Where he looks, from his boots. */
  look: { x: number; y: number };
}

/** Where his rod hand rests, from his boots. */
export const HAND = { x: 18.5, y: 54.5, z: 3 };

type Key = "lean" | "twist" | "nod" | "turn" | "roll" | "effort" | "wonder" | "mouth" | "shrug" | "hx" | "hy" | "hz" | "both" | "arch" | "free" | "fx" | "fy" | "fz" | "brace" | "lift";
/** Numbers to ease. hx, hy, hz move the rod hand from its rest; both 0 to 1 takes his right hand off the reel to the foot of the rod; arch bows the rod; free 0 to 1 takes his right hand off the reel and to (fx, fy, fz); brace pushes his boots out; lift raises a toe. */
type Wish = Record<Key, number>;
const KEYS: Key[] = ["lean", "twist", "nod", "turn", "roll", "effort", "wonder", "mouth", "shrug", "hx", "hy", "hz", "both", "arch", "free", "fx", "fy", "fz", "brace", "lift"];
const CALM: Wish = { lean: -0.03, twist: -0.28, nod: 0.03, turn: -0.42, roll: 0, effort: 0, wonder: 0, mouth: 0, shrug: 0, hx: 0, hy: 0, hz: 0, both: 0, arch: 0, free: 0, fx: 14, fy: 44, fz: 12, brace: 0, lift: 0 };
const bump = (t: number, at: number, wide: number): number => Math.exp(-(((t - at) / wide) ** 2));

const HEAVE = 1.9;                     // seconds to pull once and wind the slack in

/** How he would like to sit at this moment. `beat` runs 0 to 1 through each heave. */
export function wish(m: Moment, beat: number): Wish {
  const w: Wish = { ...CALM }, t = m.time;
  w.lean += Math.sin(t * 0.84) * 0.022; w.hy += Math.sin(t * 0.84 + 0.6) * 0.5;
  const aim = Math.atan2(m.look.y - 80, Math.max(20, m.look.x)); w.nod = clamp(aim * 0.42, -0.34, 0.3);
  if (m.phase === "ready" || m.phase === "shop" || m.phase === "over") {
    // Nothing in the water: he looks round, now at you and now at the sky.
    const g = t % 11; w.turn -= 0.55 * bump(g, 4.5, 1.1); w.nod += 0.10 * bump(g, 4.5, 1.1) + 0.24 * bump(g, 8.6, 0.9); w.roll = 0.05 * Math.sin(t * 0.5);
  } else if (m.phase === "aiming") {
    // Both hands take the rod back over his far shoulder; he leans after it and eyes the spot.
    const b = m.swing ?? m.power;
    raise(w, b); w.lean += 0.04 + 0.26 * b; w.twist += 0.34 * b; w.nod += 0.10 * b; w.turn += 0.12 * b; w.shrug = 0.6 * b; w.effort = 0.35 * b; w.brace = 0.5 * b; w.lift = 0.5 * step(b, 0.6, 1);
  } else if (m.phase === "casting") {
    // He throws himself after it, arms out, then watches it fly and takes the reel again.
    const b = m.swing ?? 0, out = step(m.cast, 0.06, 0.2) * (1 - step(m.cast, 0.5, 0.95));
    raise(w, b); w.both = Math.max(w.both, 1 - step(m.cast, 0.45, 0.8)); w.lean += 0.26 * b - 0.36 * out; w.twist += 0.34 * b - 0.14 * out; w.hx += 9 * out; w.hy += 5 * out; w.hz = Math.min(w.hz, 0); w.effort = 0.8 * step(m.cast, 0, 0.08) * (1 - step(m.cast, 0.2, 0.4)); w.mouth = 0.7 * out;
    w.nod += 0.16 * out; w.wonder = 0.6 * step(m.cast, 0.3, 0.5); w.brace = 0.7 * out; w.lift = 0.4 * b; w.shrug = 0.5 * b;
  } else if (m.phase === "biting") {
    // The float ducks: he sits up and gets ready.
    w.lean -= 0.12; w.wonder = 1; w.mouth = 0.5; w.shrug = 0.6; w.hy = 2.5 + Math.sin(t * 30) * 0.5; w.hx = 2; w.brace = 0.3;
  } else if (m.phase === "reeling") {
    // Pull back slowly, then lean in again while winding fast. The heavier it is, the further he goes.
    const force = clamp(0.28 + 0.80 * m.heft + 0.30 * m.strain, 0, 1.25), pull = 0.5 - 0.5 * Math.cos(Math.min(beat / 0.6, 1) * Math.PI) - (beat > 0.6 ? 0.5 - 0.5 * Math.cos((beat - 0.6) / 0.4 * Math.PI) : 0);
    const back = force * (0.30 + 0.70 * pull), shake = step(m.strain, 0.55, 1) * 1.0;
    w.lean = -0.05 - 0.12 * force * (1 - pull) + 0.50 * back; w.hx = -13 * back + 3 * force * (1 - pull); w.hy = 13 * back - 2 * force * (1 - pull); w.arch = 15 * back; w.effort = clamp(0.15 + 0.5 * m.heft * back + step(m.strain, 0.35, 0.9), 0, 1); w.shrug = 0.7 * back;
    w.brace = clamp(force * 0.9, 0, 1); w.mouth = 0.55 * step(m.strain, 0.5, 0.95); w.twist += 0.34 * back; w.nod -= 0.12 * back;
    w.hx += Math.sin(t * 47) * 0.35 * shake; w.hy += Math.sin(t * 53 + 1) * 0.45 * shake; w.roll = Math.sin(t * 41) * 0.018 * shake;
    if (m.run > 0) { w.lean -= 0.24; w.hx += 9; w.hy -= 2; w.brace = 1; w.wonder = 0.5; w.mouth = 0.7; }        // dragged toward the water
    if (m.run < 0) { w.lean += 0.14; w.hx -= 5; w.hy += 4; w.brace = 1; }                                          // takes up the slack
    if (m.leaping) { w.wonder = 1; w.mouth = 0.9; w.effort *= 0.3; w.nod += 0.12; }
  } else if (m.phase === "treasure") { w.lean -= 0.10; w.wonder = 1; w.mouth = 0.6; }
  // Snatched up at a strike, a jig or a snap, or held up with a catch on it: his hands go with the rod.
  const up = m.phase === "aiming" || m.phase === "casting" ? 0 : clamp(m.swing ?? 0, 0, 1);
  w.hx -= 7.5 * up; w.hy += 20.5 * up; if (m.phase === "reeling") { w.lean += 0.7 * up; w.effort = Math.max(w.effort, Math.min(1, up * 3)); w.brace = Math.max(w.brace, Math.min(1, up * 3)); }
  if (m.jig && m.phase === "waiting") { w.hy += 4; w.hx -= 2; w.lean += 0.03; }
  if (m.end === "won") {
    // Fist in the air and a laugh for you, longer for a big one.
    const long = 1.5 + 1.2 * m.heft, joy = step(m.since, 0.05, 0.3) * (1 - step(m.since, long, long + 0.7)), pump = Math.abs(Math.sin(m.since * 6.5)) * (1 - step(m.since, long * 0.6, long));
    if (m.since < 0) { const pull = 0.35 + 0.65 * m.heft; w.lean += 0.10 + 0.40 * pull; w.effort = 0.3 + 0.7 * pull; w.brace = pull; w.shrug = 0.7 * pull; w.twist += 0.25 * pull; w.lift = 0.3 * pull; w.hx -= 6 * pull; w.hy += 5 * pull; w.nod -= 0.1; return w; }      // heaving it out
    w.free = joy; w.fx = -25; w.fy = 96 + 8 * pump; w.fz = 20; w.lean += 0.10 * joy + 0.03 * pump; w.twist += 0.15 * joy; w.turn -= 0.55 * joy; w.nod = w.nod * (1 - joy) + 0.14 * joy; w.wonder = 0.9 * joy; w.mouth = 1.0 * joy; w.effort = 0.35 * m.heft * up * 3; w.shrug = 0.5 * pump; w.lift = 0.5 * pump; w.hy += 3 * joy; w.brace = 0.6 * m.heft;
  } else if (m.end === "lost") {
    // The line goes slack: he rocks back, then sinks and shakes his head.
    const rock = bump(m.since, 0.12, 0.16), sag = step(m.since, 0.4, 0.9) * (1 - step(m.since, 2.6, 3.4)), no = Math.sin((m.since - 0.7) * 7) * bump(m.since, 1.5, 0.6);
    w.lean += 0.34 * rock - 0.20 * sag; w.nod += 0.2 * rock - 0.30 * sag; w.turn += 0.32 * no; w.shrug = 0.9 * rock - 0.9 * sag; w.wonder = rock + 0.45 * sag; w.mouth = 0.8 * rock; w.hy += 8 * rock - 5 * sag; w.hx -= 5 * rock;
    w.free = 0.9 * sag; w.fx = 16; w.fy = 41; w.fz = 13; w.lift = rock; w.brace = 0;
  }
  if (m.end === "odd") { const k = 1 - step(m.since, 1.8, 2.5); w.nod += 0.10 * k; w.roll = 0.16 * k; w.wonder = 0.8 * k; w.turn -= 0.3 * k * step(m.since, 0.7, 1.1); w.shrug = 1.2 * bump(m.since, 1.2, 0.35); }
  return w;
}
/** His hands with the rod drawn back by b: up beside his far ear, the right one at the rod's foot. */
function raise(w: Wish, b: number): void { w.hx += -7.5 * b; w.hy += 20.5 * b; w.hz = -10 * step(b, 0.02, 0.3); w.both = step(b, 0.05, 0.35); }
function step(x: number, a: number, b: number): number { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

const QUICK: Partial<Record<Key, number>> = { hx: 17, hy: 17, lean: 9, mouth: 16, wonder: 14, effort: 10, free: 11, nod: 9, turn: 8, roll: 20, lift: 14 };
/** Where the reel's handle turns, from his boots. */
export interface ReelSpot { x: number; y: number; z: number; r: number }

export class Poser {
  private at: Wish = { ...CALM };
  private vel = Object.fromEntries(KEYS.map((k) => [k, 0])) as Wish;
  private last = -1;
  private beat = 0;
  private speed = 0;
  /** How far round the reel's handle is, in radians: it only turns when line goes in or out. */
  handle = -0.6;
  now: Wish = this.at;

  /** Moves everything on to this moment. */
  update(m: Moment): Wish {
    const gone = m.time - this.last, cut = this.last < 0 || gone < 0 || gone > 0.5, dt = cut ? 0 : gone; this.last = m.time;
    const fight = m.phase === "reeling";
    this.beat = fight ? (this.beat + dt / (HEAVE + 0.5 * m.heft)) % 1 : 0;
    const w = wish(m, this.beat), spin = !fight ? 0 : m.run > 0 ? -26 : m.winding ? 4 + 13 * step(this.beat, 0.52, 0.68) * (1 - step(this.beat, 0.93, 1)) + 5 * (1 - m.heft) : 0;
    this.speed += (spin - this.speed) * (1 - Math.exp(-dt * 12)); this.handle -= this.speed * dt;
    if (cut) { this.at = { ...w }; for (const k of KEYS) this.vel[k] = 0; }        // after a gap he is simply there
    // Springs that settle without swinging past, in small steps so a slow frame looks the same.
    const haste = m.phase === "casting" ? 2.1 : m.phase === "aiming" ? 1.3 : 1;
    for (let left = dt; left > 1e-6; left -= 1 / 120) { const s = Math.min(left, 1 / 120); for (const k of KEYS) { const f = (QUICK[k] ?? 7) * haste; this.vel[k] += (f * f * (w[k] - this.at[k]) - 2 * f * this.vel[k]) * s; this.at[k] += this.vel[k] * s; } }
    return this.now = this.at;
  }

  /** Where his rod hand is wanted, from his boots. */
  hand(): V3 { return [HAND.x + this.at.hx, HAND.y + this.at.hy, HAND.z + this.at.hz]; }

  /** The whole pose: his hands go to the rod's line and to the reel's handle, wherever those are. */
  pose(m: Moment, rod: { dx: number; dy: number }, reel: ReelSpot): ManPose {
    const a = this.at, t = m.time, c = Math.cos(this.handle), s = Math.sin(this.handle), f = clamp(a.free, 0, 1), mix = (p: number, q: number): number => p + (q - p) * f;
    const blink = Math.max(bump(t % 4.3, 0.1, 0.07), bump(t % 11.9, 5.2, 0.07), clamp(a.effort * 0.55 - 0.05 - a.wonder * 0.3, 0, 0.42));
    // Swinging his hand off the reel, he brings it round in front of him, not through his chest.
    const arc = Math.sin(f * Math.PI) * 9, g = clamp(a.both, 0, 1), hold = this.hand(), grab = (p: number, q: number): number => p + (q - p) * g;
    const dip = Math.sin(g * Math.PI);           // between the reel and the foot of the rod it passes under and in front
    return {
      lean: a.lean, twist: a.twist, nod: a.nod - a.lean * 0.75, turn: a.turn - a.twist * 0.35, roll: a.roll, gazeX: 0, gazeY: clamp(a.nod * 0.6, -0.25, 0.25), shut: blink, effort: clamp(a.effort, 0, 1), wonder: clamp(a.wonder, 0, 1), mouth: clamp(a.mouth, 0, 1), shrug: a.shrug,
      breath: Math.sin(t * (1.7 + 3 * a.effort)),
      rodHand: { at: this.hand(), axis: [rod.dx, rod.dy, 0], up: [-rod.dy * 0.4, rod.dx, 0.45] },
      reelHand: { at: [mix(grab(reel.x + reel.r * c, hold[0] - rod.dx * 14), a.fx) + arc, mix(grab(reel.y + reel.r * s, hold[1] - rod.dy * 14), a.fy) - dip * 8, mix(grab(reel.z, hold[2]), a.fz) + arc * 1.4 + dip * 4], axis: [mix(grab(-0.15, rod.dx), 0.7), mix(grab(-0.1, rod.dy), 0.1), mix(grab(-1, 0), -0.7)], up: [mix(grab(0.9, rod.dy), (a.fx + 8) / 40), mix(grab(0.45, -rod.dx), (a.fy - 65) / 40), grab(0, -0.6)] },
      feet: [[17 + 5 * a.brace, 0, 0, 0.16 * a.brace + 0.35 * a.lift], [14 + 3 * a.brace, 0, 0, 0.08 * a.brace]]
    };
  }
}

/** How he sits when nothing is happening: for his pictures. */
export const REST: ManPose = new Poser().pose({ time: 2, phase: "ready", strain: 0, heft: 0, winding: false, run: 0, leaping: false, power: 0, cast: 0, jig: false, end: null, since: 0, look: { x: 90, y: 20 } }, { dx: 0.88, dy: 0.47 }, { x: 34, y: 52, z: 8, r: 0 });
