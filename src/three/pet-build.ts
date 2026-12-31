import type { BufferGeometry } from "three";
import { rnd } from "./fishkit";
import type { Parts } from "./fishkit";
import { TAU, along, bristle, dye, grit, limb, mix, rough, step01, tint } from "./fish/build";
import type { V3 } from "./fish/build";
import { INNER, bar, melt, mold, onto, rig, solid } from "./man-clay";
import type { Field } from "./man-clay";

/* ------------------------------ THE PETS ---------------------------------
   A cat, a dog, a duck and a penguin, each one skin over its bones with fur or
   feathers on it. World units, paws at y = 0, facing +x with the right side to
   the viewer. They are modelled sitting (the birds standing); pets.ts moves
   them. Heads are modelled about the joint they turn on.                    */

type Hue = (q: V3, n: V3) => V3;
/** What a pet is made of, and where its joints are. */
export interface Build {
  /** Its body with the neck, and its head about the joint it turns on: one skin is laid over both, melted together over a width `blend`. */
  body: Field; hue: Hue; skull0: Field; face: Hue; blend: number;
  /** The box round it, its fur or feathers, and what it wears. `f` is the whole shape. */
  box: [V3, V3]; crease: string; fur(p: Parts, f: Field, hue: Hue): void; worn?(p: Parts): void;
  /** How much of a spot follows the chest, below the neck. */
  chest(x: number, y: number, z: number): number;
  /** Whatever sits on its head and never bends: a nose, whiskers, a bill. */
  head?(): BufferGeometry;
  /** Hinged at the back of the mouth, lying shut. */
  jaw(): BufferGeometry;
  /** One of a pair, for the viewer's side; the other is its mirror. */
  /** Hangs out as the mouth opens. */
  tongue?(): BufferGeometry;
  ear?(): BufferGeometry;
  /** A front leg on its two bones and its paw, and a hind foot lying flat. */
  leg?(): BufferGeometry;
  hind?(): BufferGeometry;
  foot?(): BufferGeometry;
  wing?(): BufferGeometry;
  tail?(): BufferGeometry;
  /** Joints: the back above the hips, the neck's root, and the head from there. */
  spine: V3; neck: V3; skull: V3;
  jawAt: V3; earAt?: V3; wingAt?: V3;
  /** Shoulder, elbow, wrist and paw of a front leg, how thick it is at each, and its colour; or where a bird's foot stands. */
  limb?: [V3, V3, V3, V3]; thick?: [number, number, number, number]; sock?: (q: V3) => V3; stand?: V3;
  /** The tail's root, its length and how many joints. */
  tailAt?: V3; tailLong?: number;
  eye: { at: V3; r: number; out: number; iris: string; rim: string; slit: number; lid: string };
  /** How much larger its head is than life, so its face reads on a phone. */
  big: number;
}
export const TAIL_JOINTS = 6;

/* --------------------------------- tools --------------------------------- */

/** An egg: how far a spot is from it, near enough. */
const egg = (x: number, y: number, z: number, c: V3, r: V3, tilt = 0): number => {
  let a = x - c[0], b = y - c[1]; const d = z - c[2];
  if (tilt) { const n = Math.sin(tilt), k = Math.cos(tilt), t = a * k + b * n; b = b * k - a * n; a = t; }
  const p = Math.hypot(a / r[0], b / r[1], d / r[2]), q = Math.hypot(a / (r[0] * r[0]), b / (r[1] * r[1]), d / (r[2] * r[2]));
  return q < 1e-6 ? -Math.min(...r) : p * (p - 1) / q;
};
const S = (z: number): number => Math.abs(z);
const gauss = (d: number, w: number): number => Math.exp(-((d / w) ** 2));
/** Fur that lies along (dx, dy): long fine streaks. */
const hairs = (q: V3, dx: number, dy: number, seed = 0): number => { const l = q[0] * dx + q[1] * dy, a = q[1] * dx - q[0] * dy; return grit(l * 0.55 + seed, a * 3.1, q[2] * 3.1); };
/** Short hair over a shape: `n` tufts between lo and hi, where `where` allows, lying along `way`. */
function coat(p: Parts, f: Field, seed: number, n: number, lo: V3, hi: V3, long: number, wide: number, way: (q: V3) => V3, hue: (q: V3, n: V3) => V3, where: (q: V3, n: V3) => boolean = () => true): void {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) {
    const s = onto(f, [lo[0] + (hi[0] - lo[0]) * r(), lo[1] + (hi[1] - lo[1]) * r(), lo[2] + (hi[2] - lo[2]) * r()], -0.12);
    if (!where(s.p, s.n) || Math.abs(f(...s.p)) > 0.4) continue;
    const w = way(s.p), k = 0.04 + 0.13 * r(), shade = 0.88 + 0.24 * r(), c = hue(s.p, s.n), from = p.nor.length;
    bristle(p, s.p, [w[0] + s.n[0] * k, w[1] + s.n[1] * k, w[2] + s.n[2] * k], long * (0.7 + 0.6 * r()), wide, [c[0] * shade, c[1] * shade, c[2] * shade], 0.12);
    // Lit like the skin it grows from.
    for (let j = from; j < p.nor.length; j += 3) { p.nor[j] = s.n[0]; p.nor[j + 1] = s.n[1]; p.nor[j + 2] = s.n[2]; }
  }
}
/** One feather: a leaf from `at` along `d`, its face toward `n`, with a quill down it. */
function feather(p: Parts, at: V3, d: V3, n: V3, long: number, wide: number, c: V3, tip: V3 = c, cup = 0.12): void {
  const w: V3 = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], from = p.nor.length;
  p.surf(7, 6, (u, v) => {
    const b = v * 2 - 1, k = wide * Math.sin(Math.min(1, u * 1.9 + 0.16) * Math.PI / 2) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.62) / 0.38) ** 2)), up = -cup * wide * b * b - 0.10 * long * u * u;
    return { p: [0, 1, 2].map((i) => at[i]! + d[i]! * long * u + w[i]! * b * k + n[i]! * up) as V3, c: dye(mix(mix(c, tip, step01(0.35, 0.95, u)), [0.35, 0.36, 0.42], 0.30 * gauss(b, 0.10) + 0.20 * step01(0.72, 1, Math.abs(b)) + 0.14 * step01(0.86, 1, u))) };
  });
  for (let j = from, i = 0; j < p.nor.length; j += 3, i++) { const b = (i % 7) / 3 - 1; for (const k of [0, 1, 2] as const) p.nor[j + k] = n[k] + w[k] * b * 0.35; }
}
/** Where its head turns, from the boards. */
export const nape = (b: Build): V3 => [b.neck[0] + b.skull[0], b.neck[1] + b.skull[1], b.neck[2] + b.skull[2]];
const less = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], dots = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const swing = (a: V3, k: number): V3 => [a[0] * Math.cos(k) - a[1] * Math.sin(k), a[0] * Math.sin(k) + a[1] * Math.cos(k), a[2]];
const LIFT = [0.42, 0.70] as const;
/** Shoulder, elbow and wrist while the skin is made: half lifted, so it is never pulled or folded far whichever way the leg goes. */
export const lifted = (b: Build): [V3, V3, V3] => { const [a, m, c] = b.limb!, e = plus(a, swing(less(m, a), LIFT[0])); return [a, e, plus(e, swing(less(c, m), LIFT[1]))]; };
/** Head, neck, body and the tops of its front legs under one skin, which follows the hips, the chest, the neck, the head, and each leg's upper bone and shin, in that order. */
export function pelt(b: Build): BufferGeometry {
  const J = nape(b), k = b.big, low = J[1] - 7 * k, own = (x: number, y: number, z: number): V3 => [(x - J[0]) / k, (y - J[1]) / k, z / k];
  const skull: Field = (x, y, z) => y < low ? 99 : b.skull0(...own(x, y, z)) * k, torso: Field = (x, y, z) => y < low ? b.body(x, y, z) : melt(b.body(x, y, z), skull(x, y, z), b.blend);
  // Each leg down to the middle of its shin, where the piece with its paw takes over.
  const [A, E, C] = b.limb ? lifted(b) : [J, J, J], [r0, r1, r2] = b.thick ?? [0, 0, 0], end: V3 = [0, 1, 2].map((i) => E[i]! + (C[i]! - E[i]!) * 0.55) as V3, up = Math.hypot(...less(E, A)), shin = Math.hypot(...less(C, E));
  const leg: Field = b.limb ? (x, y, z) => melt(bar(x, y, S(z), A, E, r0, r1), bar(x, y, S(z), E, end, r1, r1 + (r2 - r1) * 0.55 - 0.05), 0.9) : () => 99;
  const whole: Field = b.limb ? (x, y, z) => melt(torso(x, y, z), leg(x, y, z), 1.8) : torso;
  /** How much of a spot is leg, and how much of that is shin. */
  const legged = (q: V3): [number, number] => { if (!b.limb) return [0, 0]; const o: V3 = [q[0], q[1], S(q[2])], s = dots(less(o, A), less(E, A)) / up; return [step01(-1.5, 1.5, torso(...q) - leg(...q)) * step01(-2.2, 2.6, s), step01(-1.5, 1.5, dots(less(o, E), less(C, E)) / shin) * step01(up * 0.6, up, s)]; };
  /** How much of a spot is head: all of its face, and less and less down its neck. */
  const headed = (x: number, y: number, z: number, soft: number): number => y < low ? 0 : step01(-soft, soft, b.body(x, y, z) - skull(x, y, z));
  const hide: Hue = (q, n) => { const h = headed(...q, 1.3); return h <= 0 ? b.hue(q, n) : h >= 1 ? b.face(own(...q), n) : mix(b.hue(q, n), b.face(own(...q), n), h); };
  // A leg wears the colours it has when it stands.
  const hue: Hue = (q, n) => {
    const [l, j] = legged(q); if (l <= 0) return hide(q, n);
    const o: V3 = [q[0], q[1], S(q[2])], u = plus(A, swing(less(o, A), -LIFT[0])), v = plus(b.limb![1], swing(less(o, E), -LIFT[1])), c = b.sock!(mix(u, v, j)); return l >= 1 ? c : mix(hide(q, n), c, l);
  };
  return rig(solid((p) => {
    mold(p, whole, ...b.box, 0.46, (q, n, open) => mix(hue(q, n), tint(b.crease), (1 - open) * 0.6), 1.2); b.fur(p, torso, hide); b.worn?.(p);
    if (b.limb) for (const s of [1, -1]) coat(p, (x, y, z) => leg(x, y, z * s), 37 + s, 420, [A[0] - 2, C[1], s > 0 ? 0.5 : -6], [C[0], A[1] + 1, s > 0 ? 6 : -0.5], 0.95, 0.14, () => [0.30, -0.90, 0], hue, (q) => legged(q)[0] > 0.6);
  }), (x, y, z) => {
    const c = b.chest(x, y, z), n = c * step01(b.neck[1] - 3.5, b.neck[1] + 2.5, y) * step01(b.neck[0] - 10, b.neck[0] - 6, x), h = n * Math.max(headed(x, y, z, 2.2), step01(J[1] - 3, J[1] + k, y));
    const [l, j] = legged([x, y, z]), rest = 1 - l, on = z > 0 ? 4 : 6;
    return heaviest([[0, (1 - c) * rest], [1, (c - n) * rest], [2, (n - h) * rest], [3, h * rest], [on, l * (1 - j)], [on + 1, l * j]]);
  });
}
/** The four bones that hold a spot most, sharing all of it. */
function heaviest(all: [number, number][]): [number, number][] { const four = all.sort((a, b) => b[1] - a[1]).slice(0, 4), sum = four.reduce((t, o) => t + o[1], 0); return four.map(([i, w]) => [i, w / sum]); }
/** A tail along -x from the origin, thick as `r` says, over its joints. */
function tailed(make: (p: Parts) => void, long: number): BufferGeometry {
  return rig(solid(make), (x) => { const k = Math.min(TAIL_JOINTS - 1.001, Math.max(0, -x / long * TAIL_JOINTS - 0.5)), i = Math.floor(k), f = step01(0, 1, k - i); return [[i, 1 - f], [i + 1, f]]; });
}
/** A tail's thickness toward its end, which is round and shut. */
const closed = (t: number): number => t < 0.94 ? 1 : Math.sqrt(Math.max(0, 1 - ((t - 0.94) / 0.06) ** 2));
/** The hairs over a tail's tip, at `x`. */
function tuft(p: Parts, x: number, thick: number, hue: V3): void {
  const k = rnd(17);
  for (let i = 0; i < 90; i++) { const a = k() * TAU, o = Math.sqrt(k()), R = o * thick, s = 0.86 + 0.16 * k(); bristle(p, [x + 1.1 * o * o + 0.15, R * Math.cos(a), R * Math.sin(a)], [-1, 0.45 * o * Math.cos(a), 0.45 * o * Math.sin(a)], 1.5, 0.30, [hue[0] * s, hue[1] * s, hue[2] * s], 0); }
}
const PINK = tint("#e79a94"), DARK = tint("#1c1514");

/* ---------------------------------- cat ---------------------------------- */

const ORANGE = tint("#e48b36"), RUST = tint("#a4501a"), HONEY = tint("#f6bd74"), CREAM = tint("#fdf1dd");
const catBody: Field = (x, y, z) => {
  const a = S(z);
  // Haunches back on the boards, a long back up from them, and the chest held up over straight front legs.
  let d = egg(x, y, z, [-6.9, 7.3, 0], [6.4, 7.2, 6.3]);
  d = melt(d, bar(x, y, z, [-5.6, 9.8, 0], [1.2, 18.2, 0], 5.9, 4.7), 5);
  d = melt(d, egg(x, y, z, [2.9, 16.7, 0], [4.2, 5.6, 4.3]), 3);
  d = melt(d, bar(x, y, z, [1.4, 18.4, 0], [3.8, 25.4, 0], 5.0, 4.7), 3);
  d = melt(d, bar(x, y, a, [2.8, 17.2, 2.4], [2.7, 14.9, 2.6], 2.4, 2.1), 1.8);
  // The folded hind leg: a round thigh, the knee in front of it, and the shin back down to the heel.
  let leg = egg(x, y, a, [-4.7, 6.7, 4.7], [5.3, 5.5, 2.7], 0.5); leg = melt(leg, bar(x, y, a, [-1.3, 6.3, 5.7], [-5.2, 2.0, 5.9], 2.0, 1.35), 1.8);
  leg = melt(leg, bar(x, y, a, [-5.4, 1.5, 5.9], [-1.4, 1.3, 6.0], 1.15, 1.1), 1.0);
  d = melt(d, leg, 0.9);
  return d - 0.16 * (rough(x * 0.7, y * 0.7, z * 0.9) - 0.5);
};
/** Tabby fur at a spot: broken stripes that wrap round from the back. */
function tabby(q: V3, n: V3, s: number, belly: number): V3 {
  const wob = rough(q[0] * 0.24, q[1] * 0.24, q[2] * 0.30 + 3), stripe = step01(0.12, 0.62, Math.sin(s + 3.2 * wob)) * step01(0.95, 0.25, belly);
  let c = mix(ORANGE, HONEY, 0.55 * belly + 0.25 * step01(0.5, 0.8, wob)); c = mix(c, RUST, 0.80 * stripe);
  return mix(c, [c[0] * 0.72, c[1] * 0.66, c[2] * 0.62], 0.55 * step01(0.52, 0.9, hairs(q, 0.4, 0.9)) + 0.12 * step01(0, -1, n[1]));
}
const catHue = (q: V3, n: V3): V3 => {
  const [x, y] = q, a = S(q[2]), thigh = step01(2.8, 4.4, a) * step01(6.6, 5.2, Math.hypot(x + 4.7, y - 6.7)), front = step01(0.05, 0.75, n[0]) * step01(-1, 2, x);
  let c = tabby(q, n, x * 0.55 + y * 0.78 + a * 0.22, Math.max(front, step01(0.4, -0.6, n[1]) * 0.8));
  if (thigh > 0) c = mix(c, tabby(q, n, x * 0.92 - y * 0.30 + 1, 0), thigh);
  const bib = step01(0.30, 0.72, n[0] + 0.25 * (grit(q[0] * 1.5, y * 0.7, q[2] * 1.5) - 0.5)) * step01(4.4, 2.8, a) * step01(10, 13, y);
  return mix(mix(c, CREAM, bib), CREAM, step01(2.9, 1.9, y + 0.7 * (grit(q[0] * 1.4, 0, q[2] * 1.4) - 0.5)) * step01(1.0, 3.0, x));
};
const catSkull: Field = (x, y, z) => {
  const a = S(z);
  let d = egg(x, y, z, [1.9, 3.5, 0], [4.9, 4.5, 4.9]);
  d = melt(d, egg(x, y, a, [3.6, 1.6, 2.6], [2.6, 2.2, 2.2]), 1.6);                       // cheeks
  d = melt(d, bar(x, y, z, [4.6, 4.4, 0], [7.0, 2.7, 0], 1.7, 0.95), 1.3);                  // nose
  d = melt(d, egg(x, y, a, [6.45, 1.35, 0.95], [1.5, 1.15, 1.25]), 0.55);                   // whisker pads
  d = melt(d, egg(x, y, a, [0.7, 6.1, 3.1], [1.7, 1.5, 2.1]), 1.6);                         // where the ears stand
  d += 0.55 * gauss(Math.hypot(x - 5.9, (y - 4.0) * 1.1, a - 2.55), 1.15);                   // sockets
  d += 0.12 * gauss(a, 0.16) * step01(5.8, 6.6, x) * step01(2.2, 1.6, y);                    // the split lip
  return d - 0.10 * (rough(x, y, z) - 0.5);
};
const catFace = (q: V3, n: V3): V3 => {
  const [x, y] = q, a = S(q[2]), top = step01(5.0, 6.2, y);
  let c = mix(ORANGE, HONEY, 0.45 * step01(0.2, 0.9, n[0]));
  // The M on its brow, lines back over its crown, and two across each cheek.
  const M = Math.max(gauss(a - 0.75, 0.30), gauss(a - 1.95 - 0.25 * Math.max(0, 6 - y), 0.34)) * step01(4.6, 5.6, y), cheek = Math.max(gauss(y - 3.1 - 0.16 * (3.5 - x), 0.30), gauss(y - 1.7 - 0.12 * (3.5 - x), 0.28)) * step01(3.4, 4.2, a);
  c = mix(c, RUST, 0.85 * Math.max(M * Math.max(0.35, top), cheek * 0.9) + 0.30 * step01(0.6, 0.85, rough(x * 0.6, y * 0.6, q[2] * 0.6)) * step01(2, -1, x));
  const pale = Math.max(step01(2.6, 1.6, y + 0.35 * a - 0.18 * (x - 5)) * step01(2.8, 4.4, x), gauss(Math.hypot(x - 5.6, y - 4.0, a - 2.5), 2.0) * 0.75);
  c = mix(c, CREAM, Math.min(1, pale)); c = mix(c, [c[0] * 0.74, c[1] * 0.68, c[2] * 0.64], 0.45 * step01(0.55, 0.9, hairs(q, -0.9, 0.3, 4)));
  // Its nose leather, the line below it, and dots where the whiskers grow.
  c = mix(c, tint("#d9777a"), step01(0.62, 0.45, Math.hypot((y - 2.55) * 1.2, a * 0.85)) * step01(7.2, 7.5, x));
  c = mix(c, tint("#8d4d42"), 0.50 * gauss(a, 0.14) * step01(6.6, 7.0, x) * step01(2.1, 1.8, y));
  for (const [Y, Z] of [[1.6, 1.3], [1.2, 1.7], [1.7, 1.9]] as const) c = mix(c, RUST, 0.7 * gauss(Math.hypot(y - Y, a - Z), 0.14) * step01(6, 6.6, x));
  return c;
};
/** Lights everything built since `from` as if it faced `n`, like the skin it grows on. */
const facing = (p: Parts, from: number, n: V3, share = 1): void => { const l = Math.hypot(...n) || 1; for (let j = from; j < p.nor.length; j += 3) { const m = [0, 1, 2].map((k) => p.nor[j + k]! * (1 - share) + n[k]! / l * share), s = Math.hypot(...m) || 1; for (const k of [0, 1, 2]) p.nor[j + k] = m[k]! / s; } };
/** Which way a sheet faces at (u, a), given where its spots are, turned to the side of `like`. */
function faces(at: (u: number, a: number) => V3, u: number, a: number, like: V3): V3 { const v = Math.min(u, 0.88), o = at(v, a), e = at(v + 0.01, a), f = at(v, a + 0.03), x = less(e, o), y = less(f, o), n: V3 = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; return dots(n, like) < 0 ? [-n[0], -n[1], -n[2]] : n; }
/** An ear bends at these heights (a dog's, this far down it), and each bend follows the one before. */
export const EAR_JOINTS: Record<string, V3[]> = { cat: [[0, 0, 0], [0, 1.7, 0.1], [-0.1, 3.4, 0.3]], dog: [[0, 0, 0], [0.2, -0.6, 1.7], [0.7, -3.4, 2.1]] };
/** How far up its ear a spot is, shared out between the ear's joints. */
const earRig = (g: BufferGeometry, up: (x: number, y: number, z: number) => number): BufferGeometry => rig(g, (x, y, z) => { const k = Math.min(1.999, Math.max(0, up(x, y, z))), i = Math.floor(k), f = step01(0, 1, k - i); return [[i, 1 - f], [i + 1, f]]; });
/** A cat's ear is a thin funnel, wide where it leaves the head, open to the front, its outer edge full and its inner edge straighter. `t` is how far up it, `a` goes round the sheet: over its back from the outer edge to the inner, and home again inside. */
function catLug(t: number, a: number, out = 0): V3 {
  const h = Math.max(0, t), tip = Math.sqrt(Math.max(0, 1 - Math.max(0, (h - 0.86) / 0.14) ** 2)), side = Math.cos(a), open = 1.72 - 0.55 * h, turn = side * open;
  const outer = 2.80 * (1 - 0.90 * h ** 1.95) * (0.55 + 0.45 * tip), inner = 2.55 * (1 - 0.88 * h ** 1.12) * (0.55 + 0.45 * tip), wide = (side > 0 ? outer : inner) * (1 - (side > 0 ? 0.80 * step01(0.24, -0.12, t) : 0.35 * step01(0.10, -0.24, t))), deep = 1.95 * (1 - 0.80 * h) * (0.5 + 0.5 * tip) * (1 - 0.2 * step01(0, -0.3, t));
  // The little pocket on its outer edge, and the edge rolling out below it.
  const fold = side > 0 ? gauss(t - 0.20, 0.055) * step01(0.6, 1, side) : 0, thick = (0.30 * (1 - 0.55 * h) * Math.sin(a) + out) * (0.35 + 0.65 * tip), R = 1 + thick / Math.max(0.6, wide);
  return [-Math.cos(turn) * (deep + thick) - 0.35 * h * h + 0.75 * h - 0.35 * fold, -0.9 + 5.35 * (h < 0.86 ? (t < 0 && side > 0 ? t * (1 - 0.6 * side) : t) : 0.86 + 0.14 * Math.sin((h - 0.86) / 0.14 * Math.PI / 2)), Math.sin(turn) / Math.max(0.93, Math.sin(Math.min(P, open))) * wide * R + 0.40 * h - 0.55 * fold];
}
/** Furred behind and along its edges, bare and pink within and dark down in the funnel, with long pale hairs from its inner edge across the opening. */
const catEar = (): BufferGeometry => earRig(solid((p) => {
  const back = (q: V3, t: number): V3 => mix(mix(ORANGE, HONEY, 0.30 * grit(q[0] * 2, q[1] * 1.2, q[2] * 2)), RUST, 0.55 * step01(0.70, 1, t) + 0.30 * step01(0.55, 0.85, hairs(q, 0.1, 1, 4)));
  const bare = (q: V3, t: number, side: number): V3 => { const warm = mix(mix(tint("#ffc4b4"), tint("#f3a08f"), step01(0.7, 0.25, t)), tint("#6d2b2a"), 0.85 * step01(0.34, 0.05, t) * step01(0.95, 0.3, Math.abs(side))); return mix(warm, tint("#c96a5e"), 0.22 * step01(0.55, 0.8, grit(q[1] * 0.6, q[2] * 2.2, 3))); };
  p.surf(40, 56, (u, v) => {
    const t = -0.30 + 1.30 * u, a = v * TAU, q = catLug(t, a), side = Math.cos(a), within = step01(-0.10, -0.45, Math.sin(a));
    return { p: q, c: dye(mix(mix(back(q, t), HONEY, 0.55 * step01(0.93, 1, Math.abs(side))), bare(q, t, side), within * step01(0.985, 0.90, Math.abs(side) + 0.10 * step01(0.75, 1, t)))) };
  });
  // The skin inside is thin, and the light comes through it.
  for (let j = 0; j < p.nor.length; j += 3) if (p.nor[j]! > 0.2 && p.pos[j + 1]! > 0) for (const [k, v] of [[0, 0.5], [1, 0.45], [2, 0.35]] as const) p.nor[j + k] = p.nor[j + k]! * 0.35 + v;
  const r = rnd(5), hair = (t: number, a: number, d: V3, long: number, wide: number, c: V3, out = 0): void => { const from = p.nor.length; bristle(p, catLug(t, a, out), d, long, wide, c, 0.05); facing(p, from, faces(catLug, t, a, [-1, 0.1, Math.cos(a)])); };
  for (let i = 0; i < 620; i++) { const t = -0.12 + 1.06 * r(), a = (0.04 + 0.92 * r()) * Math.PI, q = catLug(t, a), k = 0.86 + 0.24 * r(), c = back(q, t); hair(t, a, [-0.16, 0.95, 0.10 - 0.25 * Math.cos(a)], 0.42 + 0.30 * r(), 0.10, [c[0] * k, c[1] * k, c[2] * k], -0.03); }
  // Down along both edges, and the long hairs.
  for (let i = 0; i < 210; i++) { const t = -0.05 + 1.03 * r(), s = r() < 0.5 ? 0 : Math.PI, a = s + (r() - 0.35) * 0.35; hair(t, a, [0.42, 0.80, (s ? 1 : -1) * 0.30], 0.38 + 0.35 * r(), 0.08, mix(HONEY, CREAM, 0.6 * r())); }
  for (let i = 0; i < 74; i++) { const u = r(), t = 0.02 + 0.46 * u, q = catLug(t, Math.PI + 0.25 + 0.35 * r()), from = p.nor.length; p.tube([q, [q[0] + 0.55, q[1] + 0.75 + 0.3 * r(), q[2] + 0.75 + 0.5 * r()], [q[0] + 0.75 + 0.3 * r(), q[1] + 1.7 + 0.9 * r(), q[2] + 1.35 + 1.2 * r()]], [0.045, 0.010], "#fdeed6", {}, 0, 4); facing(p, from, [0.5, 0.7, 0.5], 0.8); }
  for (let i = 0; i < 26; i++) { const t = 0.02 + 0.24 * r(), q = catLug(t, -0.22 - 0.3 * r()), from = p.nor.length; p.tube([q, [q[0] + 0.45, q[1] + 0.6, q[2] - 0.45], [q[0] + 0.6, q[1] + 1.4 + 0.5 * r(), q[2] - 0.9 - 0.5 * r()]], [0.04, 0.010], "#fdeed6", {}, 0, 4); facing(p, from, [0.5, 0.7, 0.5], 0.8); }
}), (_x, y) => y / 1.7);
const CAT: Build = {
  spine: [-5.8, 7.2, 0], neck: [1.4, 18.6, 0], skull: [1.5, 4.0, 0], big: 1.34, limb: [[3.0, 15.4, 2.9], [2.0, 9.2, 2.9], [3.1, 4.1, 2.5], [4.3, 1.6, 2.2]], thick: [2.3, 1.55, 1.2, 1.1], tailAt: [-12.4, 2.4, 0], tailLong: 24, jawAt: [4.6, 1.1, 0], earAt: [0.75, 6.75, 2.75],
  eye: { at: [4.95, 4.0, 2.42], r: 1.42, out: 0.42, iris: "#9fbf3e", rim: "#5c7a1e", slit: 0.42, lid: "#f3bf85" },
  body: catBody, hue: catHue, skull0: catSkull, face: catFace, blend: 3.4, box: [[-15, -0.6, -9.6], [15.5, 38, 9.6]], crease: "#5a2a12",
  chest: (x, y, z) => step01(6, 15.5, y + 0.25 * x) * (1 - step01(3.6, 5.2, S(z)) * step01(14, 10, y)),
  fur: (p, f, hue) => {
    coat(p, f, 11, 2600, [-15, 1, -9], [6, 24, 9], 1.25, 0.17, (q) => q[1] > 10 ? [-0.30, -0.80, 0] : [-0.55, -0.45, 0], hue, (q) => q[1] > 2.2);
    coat(p, f, 17, 520, [3, 11, -4], [10, 21, 4], 1.7, 0.20, () => [0.06, -0.95, 0], () => CREAM, (q, n) => n[0] > 0.35 && q[1] > 11);
    coat(p, f, 23, 1100, [-4, 19, -8], [8, 36, 8], 0.85, 0.13, (q) => [-0.75, -0.45, q[2] * 0.05], hue, (q) => q[0] < 7.6 || q[1] < 23);
  },
  head: () => solid((p) => { const r = rnd(3); for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const y = 0.95 + (i % 3) * 0.42, k = Math.floor(i / 3) * 0.35, q: V3 = [6.9 - k, y, s * (1.55 + k * 0.8)]; p.tube([q, [q[0] + 0.3 - k, q[1] + 0.35 + (y - 1.3) * 0.5, s * (3.6 + k)], [q[0] - 0.9 - k + 0.6 * r(), q[1] + 0.1 + (y - 1.4) * 1.6, s * (5.7 + k)]], [0.045, 0.012], "#fffaf0", {}, 0, 4); } }),
  jaw: () => solid((p) => {
    p.surf(12, 16, (u, v) => { const a = v * Math.PI - P, k = Math.sin(Math.min(1, u) * P); return { p: [2.35 * Math.cos(a) * k, -0.75 * Math.cos(u * P) * 1.1, 1.65 * Math.sin(a) * k], c: dye(mix(CREAM, HONEY, 0.35 * grit(u * 8, v * 9, 2))) }; });
    p.surf(6, 14, (u, v) => { const a = v * Math.PI - P; return { p: [2.3 * u * Math.cos(a), 0.02 - 0.18 * (1 - u), 1.6 * u * Math.sin(a)], c: dye(mix(tint("#7a2b2e"), PINK, step01(0.9, 0.4, u) * 0.8)) }; });
  }),
  tongue: () => solid((p) => limb(p, [[0.6, 0.1, 0], [1.8, 0.35, 0], [3.0, 0.28, 0.05], [3.9, -0.35, 0.1], [4.1, -1.2, 0.1]], [0, 0, 1], (t) => [0.15, (1.12 - 0.12 * t) * Math.sqrt(1 - Math.max(0, (t - 0.72) / 0.29) ** 2)], (t, a, q) => [mix(tint("#ee8088"), tint("#c4525c"), 0.6 * gauss(q[2], 0.14)), 0], 16, 12)),
  ear: catEar,
  sock: (q) => { const c = tabby(q, [0, 0, 1], q[1] * 1.25 + 2.4, step01(0.5, 1.5, q[0] - 2.4) * 0.5); return mix(c, CREAM, step01(4.9, 3.7, q[1] + 1.1 * (grit(q[0] * 1.3, 0, q[2] * 1.3) - 0.5))); },
  leg: () => paw(CAT, 1.0, PINK),
  hind: () => sole(0.5, 6.2, 1.0, (q, n) => mix(catHue(q, n), CREAM, step01(-3.6, -1.6, q[0] + 1.4 * (grit(q[0], q[1] * 1.3, q[2] * 1.3) - 0.5))), PINK),
  tail: () => tailed((p) => {
    const r = (t: number): number => (1.75 + 0.25 * Math.sin(t * 5)) * (1 - 0.32 * t) * closed(t), hue = (t: number, a: number): V3 => mix(mix(ORANGE, RUST, 0.8 * step01(0.05, 0.6, Math.sin(t * 44 + 0.8 * grit(a * 2, t * 6, 1)))), CREAM, step01(0.86, 0.91, t + 0.03 * Math.sin(a * 5)));
    limb(p, [[1.5, 0, 0], [-8, 0, 0], [-16, 0, 0], [-24, 0, 0]], [0, 0, 1], (t) => [r(t), r(t)], (t, a) => [mix(hue(t, a), RUST, 0.25 * grit(t * 30, a * 5, 3)), 0.14 * grit(t * 40, a * 6, 2) * closed(t)], 60, 18); tuft(p, -24, 1.0, CREAM);
    const k = rnd(9); for (let i = 0; i < 520; i++) { const t = 0.05 + 0.93 * k(), a = k() * TAU, R = r(t) * 0.95; bristle(p, [1.5 - 25.5 * t, R * Math.cos(a), R * Math.sin(a)], [-0.9, 0.35 * Math.cos(a), 0.35 * Math.sin(a)], 1.5, 0.28, mix(hue(t, a), HONEY, 0.25 * k()), 0); }
  }, 24)
};
const P = Math.PI / 2;

/** Four round toes on a paw standing at (cx, 0, cz): the middle two in front, clefts between them. */
const TOES: [out: number, side: number, size: number][] = [[1.42, 0.52, 1], [1.42, -0.52, 1], [0.86, 1.36, 0.92], [0.86, -1.36, 0.92]];
const toes = (x: number, y: number, z: number, cx: number, cz: number, k: number): number => {
  if (Math.hypot(x - cx, z - cz) > 6) return Math.hypot(x - cx, z - cz) - 3.5;
  let d = egg(x, y, z, [cx - 0.35 * k, 1.35 * k, cz], [1.75 * k, 1.30 * k, 1.62 * k]), t = 99;
  for (const [o, s, n] of TOES) t = melt(t, egg(x, y, z, [cx + o * k, 0.92 * k * n, cz + s * k], [1.12 * k * n, 0.94 * k * n, 0.62 * k * n], -0.12), 0.07);
  d = melt(d, t, 0.42 * k); return Math.max(d, -y);
};
/** The pads under it, where it is seen from below. */
const pads = (c: V3, q: V3, n: V3, cx: number, cz: number, k: number, pad: V3): V3 => {
  let p = step01(1.0, 0.75, Math.hypot((q[0] - cx + 0.2 * k) / 1.05, (q[2] - cz) / 1.15) / k); for (const [o, s] of TOES) p = Math.max(p, step01(0.62, 0.42, Math.hypot((q[0] - cx - (o + 0.15) * k) / 1.3, q[2] - cz - s * k) / k));
  return mix(c, pad, p * step01(-0.55, -0.8, n[1]));
};
/** Claws just showing at the ends of its toes. */
const claws = (p: Parts, cx: number, cz: number, k: number, hue: string): void => { for (const [o, s, n] of TOES) p.spike([cx + (o + 0.86 * n) * k, 0.86 * k * n, cz + s * k], [0.80, -0.60, s * 0.08], 0.62 * k, 0.21 * k, hue); };

/** A front leg from the middle of its shin down, over its shin, the bend of its wrist, its hand and its toes. The rest of it is in `pelt`. */
function paw(b: Build, k: number, pad: V3, claw?: string): BufferGeometry {
  const [, m, c, z] = b.limb!, [, r1, r2, r3] = b.thick!, hue = b.sock!, top = m[1] + (c[1] - m[1]) * 0.28, heel: V3 = [z[0] - 0.75, z[1] + 0.35, z[2]], lo: V3 = [m[0] - 3, -0.5, z[2] - 4], hi: V3 = [z[0] + 4.4, top + 1, z[2] + 4];
  const whole: Field = (x, y, q) => Math.max(y - top, melt(melt(bar(x, y, q, m, c, r1, r2), bar(x, y, q, c, heel, r2, r3), 0.5), toes(x, y, q, z[0], z[2], k), 0.8) + 0.16 * step01(top - 1.3, top - 0.2, y));   // its end slips under the skin above
  return rig(solid((p) => {
    mold(p, whole, lo, hi, 0.27, (q, n, open) => mix(pads(hue(q), q, n, z[0], z[2], k, pad), tint("#4a2414"), (1 - open) * 0.75), 0.42);
    coat(p, whole, 41, 420, lo, hi, 0.85, 0.13, () => [-0.10, -0.95, 0], (q) => hue(q), (q) => q[1] > 2.4 * k && q[1] < top - 0.3);
    if (claw) claws(p, z[0], z[2], k, claw);
  }), (x, y) => { const w = step01(c[1] + 1.5, c[1] + 0.1, y), h = step01(c[1] + 0.1, c[1] - 1.3, y), e = step01(-1.2, 1.0, (x - z[0]) * 0.75 - (y - z[1]) * 0.65); return [[0, 1 - w], [1, w - h], [2, h * (1 - e)], [3, h * e]]; });
}
/** A long hind foot flat on the boards, back to its heel. */
const sole = (cx: number, cz: number, k: number, hue: Hue, pad: V3, claw?: string): BufferGeometry => solid((p) => {
  const f: Field = (x, y, z) => melt(Math.max(bar(x, y, z, [cx - 6.4, 1.35, cz - 0.3], [cx - 0.8, 1.40 * k, cz], 1.28, 1.42 * k), -y), toes(x, y, z, cx, cz, k), 0.8);
  mold(p, f, [cx - 8.4, -0.5, cz - 3.4], [cx + 4.2, 4.2, cz + 3.2], 0.29, (q, n, open) => mix(pads(hue(q, n), q, n, cx, cz, k, pad), tint("#4a2414"), (1 - open) * 0.75), 0.42);
  coat(p, f, 43, 260, [cx - 8, 1, cz - 3], [cx, 4, cz + 3], 0.8, 0.13, () => [0.85, -0.30, 0], (q, n) => hue(q, n), (q, n) => n[1] > 0);
  if (claw) claws(p, cx, cz, k, claw);
});

/* ---------------------------------- dog ---------------------------------- */

const BROWN = tint("#a06030"), BARK = tint("#5b3218"), TAN = tint("#cf9656"), MILK = tint("#fbf0dc"), SCARF = tint("#cf2f2c");
const dogBody: Field = (x, y, z) => {
  const a = S(z);
  let d = egg(x, y, z, [-7.4, 7.7, 0], [6.1, 7.2, 5.9]);
  d = melt(d, bar(x, y, z, [-6.0, 10.6, 0], [1.4, 19.8, 0], 5.6, 5.1), 5);
  d = melt(d, egg(x, y, z, [3.1, 18.4, 0], [4.9, 6.2, 4.8], 0.3), 3);
  d = melt(d, bar(x, y, z, [1.6, 20.5, 0], [4.6, 28.6, 0], 5.3, 4.4), 3);
  d = melt(d, bar(x, y, a, [3.0, 19.4, 3.0], [2.7, 14.6, 3.2], 2.6, 2.1), 1.8);
  let leg = egg(x, y, a, [-5.0, 7.3, 4.6], [5.5, 5.2, 2.7], 0.6); leg = melt(leg, bar(x, y, a, [-1.5, 7.2, 5.7], [-6.4, 2.6, 5.9], 1.9, 1.3), 1.8);
  leg = melt(leg, bar(x, y, a, [-6.4, 1.7, 5.9], [-1.6, 1.4, 6.1], 1.2, 1.15), 0.9);
  return melt(d, leg, 0.9) - 0.12 * (rough(x * 0.7, y * 0.7, z * 0.9) - 0.5);
};
const dogHue = (q: V3, n: V3): V3 => {
  const [x, y] = q, a = S(q[2]), back = step01(0.25, -0.75, n[0] * 0.75 - n[1] * 0.35) * step01(6.2, 2.5, a), patch = rough(x * 0.22 + 2, y * 0.22, q[2] * 0.22);
  let c = mix(BROWN, BARK, 0.75 * back + 0.25 * step01(0.55, 0.8, patch)); c = mix(c, TAN, 0.55 * step01(0.2, -0.8, n[1]) + 0.35 * step01(4.6, 5.8, a) * step01(9, 5, y));
  c = mix(c, [c[0] * 0.68, c[1] * 0.64, c[2] * 0.62], 0.5 * step01(0.52, 0.9, hairs(q, 0.4, 0.9, 7)));
  const bib = step01(0.34, 0.70, n[0] + 0.3 * (grit(x * 1.2, y * 0.6, q[2] * 1.2) - 0.5)) * step01(4.2, 2.8, a) * step01(10.5, 13.5, y);
  return mix(mix(c, MILK, bib), MILK, step01(3.0, 2.0, y + 0.8 * (grit(x * 1.4, 0, q[2] * 1.4) - 0.5)) * step01(1.0, 3.0, x));
};
const dogSkull: Field = (x, y, z) => {
  const a = S(z);
  let d = egg(x, y, z, [1.4, 3.7, 0], [4.7, 4.3, 4.4]);
  d = melt(d, egg(x, y, a, [2.6, 1.8, 2.3], [2.8, 2.3, 2.0]), 1.6);
  d = melt(d, bar(x, y, z, [4.6, 2.9, 0], [8.7, 2.2, 0], 2.35, 1.72), 1.4);                 // muzzle
  d = melt(d, bar(x, y, a, [5.2, 1.3, 1.25], [8.4, 1.25, 1.0], 1.2, 1.1), 0.8);            // lips
  d = melt(d, egg(x, y, a, [4.2, 5.9, 1.7], [1.5, 0.8, 1.2]), 0.8);                           // brows
  d += 0.60 * gauss(Math.hypot(x - 5.0, (y - 4.6) * 1.1, a - 2.25), 1.0) + 0.35 * gauss(a, 0.5) * gauss(x - 5.0, 1.0) * step01(3.8, 4.6, y);
  return d - 0.08 * (rough(x, y, z) - 0.5);
};
const dogFace = (q: V3): V3 => {
  const [x, y] = q, a = S(q[2]), blaze = step01(0.95 + 0.3 * Math.max(0, x - 5), 0.45, a - 0.35 * step01(6, 9, x)) * step01(0.5, 2.5, x);
  let c = mix(BROWN, BARK, 0.55 * step01(3.5, 7.2, y) + 0.35 * step01(1.5, -2, x)); c = mix(c, TAN, 0.8 * gauss(Math.hypot(x - 4.4, y - 6.2, a - 1.6), 0.8) + 0.5 * step01(3, 1, y) * step01(5, 1, x));
  const snout = step01(5.4, 6.8, x + 0.4 * (grit(y, a * 2, 1) - 0.5) + step01(2, 0.5, y) * 1.6);
  c = mix(c, MILK, Math.max(blaze, snout)); c = mix(c, [c[0] * 0.70, c[1] * 0.66, c[2] * 0.64], 0.42 * step01(0.55, 0.9, hairs(q, -0.95, 0.2, 9)));
  c = mix(c, DARK, 0.75 * step01(0.50, 0.25, y) * step01(5.2, 6.2, x));                       // the edge of its lips
  for (const [X, Y] of [[8.2, 1.5], [7.4, 1.2], [8.7, 1.05], [7.8, 1.9]] as const) c = mix(c, tint("#6a4a34"), 0.7 * gauss(Math.hypot(x - X, y - Y), 0.15) * step01(1, 1.4, a));
  return c;
};
const DOG: Build = {
  spine: [-6.2, 8, 0], neck: [1.8, 20.6, 0], skull: [2.0, 5.0, 0], big: 1.30, limb: [[3.0, 17.2, 3.1], [1.9, 10.6, 3.2], [3.3, 4.7, 2.9], [4.6, 1.7, 2.6]], thick: [2.5, 1.68, 1.32, 1.22], tailAt: [-13.0, 3.6, 0], tailLong: 17, jawAt: [3.6, 0.75, 0], earAt: [-0.2, 6.3, 3.05],
  eye: { at: [4.35, 4.65, 2.02], r: 1.14, out: 0.36, iris: "#6b3a16", rim: "#2f180a", slit: 1, lid: "#b57a48" },
  body: dogBody, hue: dogHue, skull0: dogSkull, face: dogFace, blend: 3.4, box: [[-15.5, -0.6, -9.6], [19, 40, 9.6]], crease: "#33190c",
  chest: (x, y, z) => step01(7, 17, y + 0.25 * x) * (1 - step01(3.6, 5.2, S(z)) * step01(15, 11, y)),
  fur: (p, f, hue) => {
    coat(p, f, 13, 2300, [-15, 1, -9], [7, 26, 9], 1.05, 0.17, (q) => q[1] > 10 ? [-0.30, -0.80, 0] : [-0.55, -0.45, 0], hue, (q) => q[1] > 2.2);
    coat(p, f, 19, 460, [3, 11, -4], [10, 20, 4], 1.5, 0.20, () => [0.05, -0.95, 0], () => MILK, (q, n) => n[0] > 0.35 && q[1] > 11);
    coat(p, f, 27, 900, [-4, 22, -8], [8, 38, 8], 0.75, 0.13, (q) => [-0.75, -0.45, q[2] * 0.05], hue, (q) => q[0] < 7.5);
  },
  worn: (p) => {
    // A knotted red scarf round its neck, its point down in front, and a brass tag.
    const cloth = (t: number, a: number, q: V3): [V3, number] => [mix(SCARF, tint("#7a1518"), 0.55 * grit(q[0] * 0.9, q[1] * 1.6, q[2] * 0.9) + 0.35 * step01(0, -0.9, Math.sin(t * 50 + a * 1.5))), 0.16 * Math.sin(t * 50 + a * 1.5)];
    const ring: V3[] = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU, s = onto(dogBody, [2.6 + 8 * Math.cos(a), 22.4 - 2.2 * Math.cos(a), 8 * Math.sin(a)], 0.05); ring.push(s.p); }
    limb(p, ring, [0.3, 1, 0], () => [0.62, 1.35], cloth, 60, 10);
    p.surf(16, 18, (u, v) => { const b = v * 2 - 1, z = b * 4.3 * (1 - u ** 1.1), s = onto(dogBody, [11, 20.8 - 6.6 * u, z], 0.42 + 0.35 * Math.sin(b * 5 + u * 4) * u * 0.6 + 0.25); const c = cloth(u * 0.62, (b * 0.5 + 0.5) * TAU, s.p)[0]; return { p: s.p, c: dye(mix(c, MILK, 0.8 * step01(0.90, 0.96, Math.max(u, Math.abs(z) / Math.max(0.3, 4.3 * (1 - u ** 1.1)))))) }; });
    const t = onto(dogBody, [11, 13.4, 0], 0.7).p; p.ball(t, [0.35, 1.05, 1.0], (e) => dye(tint("#e8b838"), 0.75 + 0.45 * e), 0, {}, 14); p.ball([t[0] + 0.1, t[1] + 1.2, 0], [0.25, 0.4, 0.4], "#b98a20", 0, {}, 8);
  },
  head: () => solid((p) => {
    // A wet black nose with its two nostrils.
    p.surf(16, 24, (u, v) => { const e = Math.cos(u * Math.PI), a = v * TAU, r = Math.sin(u * Math.PI), z = 1.22 * r * Math.sin(a) * (1 + 0.18 * e), x = 0.95 * r * Math.cos(a), y = 0.92 * e, hole = gauss(Math.hypot(y + 0.12, S(z) - 0.55), 0.24) * step01(0.2, 0.6, x); return { p: [9.95 + x - 0.35 * hole, 2.95 + y, z], c: dye(mix(tint("#2a2224"), tint("#8d8890"), 0.75 * step01(0.55, 0.95, e) * step01(-0.4, 0.4, x)), 1 - 0.8 * hole) }; });
  }),
  jaw: () => solid((p) => {
    p.surf(14, 16, (u, v) => { const a = v * Math.PI - P, k = Math.sin(u * P); return { p: [4.9 * Math.max(0, Math.cos(a)) ** 0.7 * k, -0.85 * Math.cos(u * P), 1.75 * Math.sin(a) * k], c: dye(mix(mix(MILK, TAN, 0.25 * grit(u * 8, v * 9, 2)), DARK, step01(0.90, 0.98, u))) }; });
    p.surf(6, 16, (u, v) => { const a = v * Math.PI - P; return { p: [4.8 * u * Math.max(0, Math.cos(a)) ** 0.7, 0.02 - 0.25 * (1 - u), 1.68 * u * Math.sin(a)], c: dye(mix(tint("#5f1f22"), DARK, step01(0.85, 1, u))) }; });
  }),
  // A long tongue that lolls over its lower lip.
  tongue: () => solid((p) => {
    limb(p, [[0.8, 0.1, 0], [3.0, 0.35, 0], [5.0, 0.35, 0.1], [6.1, -0.9, 0.25], [6.2, -2.2, 0.35]], [0, 0, 1], (t) => [0.22, 1.12 - 0.25 * t], (t, a, q) => [mix(tint("#e8737c"), tint("#b8434f"), 0.7 * gauss(q[2] - 0.12, 0.16) + 0.2 * grit(q[0] * 3, q[1] * 3, q[2] * 3)), 0], 24, 14);
  }),
  // A soft ear: out from the top of its head, over, and down beside its cheek.
  // Leather soft: it rises a little from the head, folds over and hangs, widest at the fold and round at its end.
  ear: () => earRig(solid((p) => {
    const way: V3[] = [[-0.4, -1.1, -1.0], [-0.30, 0.10, -0.2], [-0.1, 0.55, 0.80], [0.20, -0.25, 1.70], [0.55, -1.9, 2.15], [0.90, -3.7, 2.15], [1.1, -5.6, 1.80]], wide = [1.2, 1.5, 1.85, 2.25, 2.45, 2.2, 1.5], r = rnd(4);
    const at = (u: number, a: number, out = 0): V3 => {
      const q = along(way, u), e = along(way, Math.min(1, u + 0.02)), c = along(way, Math.max(0, u - 0.02)), T: V3 = [e[0] - c[0], e[1] - c[1], e[2] - c[2]], l = Math.hypot(T[1], T[2]) || 1, N: V3 = [0, -T[2] / l, T[1] / l];
      const k = u * 5.999, i = Math.floor(k), f = step01(0, 1, k - i) * 0.5 + (k - i) * 0.5, end = Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.80) / 0.20) ** 2)), b = Math.cos(a), w = (wide[i]! + (wide[i + 1]! - wide[i]!) * f) * end * (1 + 0.05 * Math.sin(u * 19 + (b > 0 ? 0 : 2)) * u) + out, thick = (0.26 * (1 - 0.35 * u) + out) * end;
      // Cupped, with its front edge turned in, and a soft crease running down from the fold.
      const lift = Math.sin(a) * thick + end * ((0.34 - 0.70 * b * b) * (0.45 + 0.55 * u) + 0.30 * step01(0.45, 1, b) * u - 0.20 * gauss(b + 0.25, 0.22) * step01(0.25, 0.5, u) * step01(1, 0.6, u));
      return [q[0] + b * w, q[1] - N[1] * lift + 0.20 * b * w * u - 0.75 * b * b * gauss(u - 0.32, 0.22), q[2] - N[2] * lift];
    };
    const hue = (q: V3, u: number, a: number): V3 => { const c = mix(mix(BARK, BROWN, 0.45 * grit(q[0] * 1.3, q[1] * 1.3, q[2] * 1.3) + 0.55 * step01(0.42, 0.05, u)), DARK, 0.25 * step01(0.5, 1, u)); return Math.sin(a) < -0.25 ? mix(PINK, BARK, 0.45) : mix(c, [c[0] * 0.66, c[1] * 0.62, c[2] * 0.60], 0.5 * step01(0.5, 0.9, hairs(q, 0.15, 1, 12))); };
    p.surf(48, 40, (u, v) => { const a = v * TAU, q = at(u, a); return { p: q, c: dye(hue(q, u, a)) }; });
    const fall = (u: number): V3 => { const e = along(way, Math.min(1, u + 0.04)), c = along(way, Math.max(0, u - 0.04)), l = Math.hypot(e[0] - c[0], e[1] - c[1], e[2] - c[2]) || 1; return [(e[0] - c[0]) / l, (e[1] - c[1]) / l, (e[2] - c[2]) / l]; };
    for (let i = 0; i < 900; i++) { const u = 0.08 + 0.89 * r(), a = (0.03 + 0.94 * r()) * Math.PI, q = at(u, a, -0.03), d = fall(u), k = 0.80 + 0.40 * r(), c = hue(q, u, 1.5), from = p.nor.length; bristle(p, q, [d[0] + 0.15 * Math.cos(a), d[1], d[2] + 0.05], 0.55 + 0.35 * r(), 0.12, [c[0] * k, c[1] * k, c[2] * k], 0.02); facing(p, from, faces(at, u, a, [0, 0.6, 1])); }
    for (let i = 0; i < 240; i++) { const u = 0.30 + 0.69 * r(), s = r() < 0.5 ? 0 : Math.PI, q = at(u, s, -0.12), d = fall(u), from = p.nor.length; bristle(p, q, [d[0] + (s ? -0.30 : 0.30), d[1] - 0.2, d[2]], 0.50 + 0.45 * r(), 0.12, mix(BARK, BROWN, 0.6 * r()), 0); facing(p, from, [0.1, 0.3, 1], 0.8); }
  }), (x, y, z) => z < 1.2 ? z / 2.4 + 0.3 : 0.8 + Math.max(0, 0.4 - y) / 3.4),
  sock: (q) => { let c = mix(BROWN, BARK, 0.35 * step01(0.5, 0.8, rough(q[0] * 0.4, q[1] * 0.3, q[2] * 0.4))); c = mix(c, [c[0] * 0.7, c[1] * 0.66, c[2] * 0.64], 0.45 * step01(0.52, 0.9, hairs(q, 0, 1, 3))); return mix(c, MILK, step01(8.2, 6.4, q[1] + 1.6 * (grit(q[0] * 1.1, 0, q[2] * 1.1) - 0.5))); },
  leg: () => paw(DOG, 1.10, DARK, "#2b211c"),
  hind: () => sole(0.2, 6.3, 1.10, (q, n) => mix(dogHue(q, n), MILK, step01(-4.2, -2.2, q[0] + 1.6 * (grit(q[0], q[1] * 1.1, q[2] * 1.1) - 0.5))), DARK, "#2b211c"),
  tail: () => tailed((p) => {
    const r = (t: number): number => 1.55 * (1 - 0.62 * t) * closed(t), hue = (t: number): V3 => mix(mix(BROWN, BARK, 0.6), MILK, step01(0.80, 0.90, t));
    limb(p, [[1.5, 0, 0], [-5, 0, 0], [-11, 0, 0], [-17, 0, 0]], [0, 0, 1], (t) => [r(t), r(t)], (t, a) => [mix(hue(t), TAN, 0.3 * grit(t * 26, a * 5, 3)), 0.12 * grit(t * 30, a * 6, 2) * closed(t)], 50, 16); tuft(p, -17, 0.55, MILK);
    const k = rnd(9); for (let i = 0; i < 460; i++) { const t = 0.05 + 0.93 * k(), a = k() * TAU, R = r(t) * 0.92, under = Math.max(0, -Math.cos(a)); bristle(p, [1.5 - 18.5 * t, R * Math.cos(a), R * Math.sin(a)], [-0.75, 0.4 * Math.cos(a), 0.4 * Math.sin(a)], 1.1 + 2.0 * under * Math.sin(t * Math.PI), 0.30, mix(hue(t), TAN, 0.5 * k()), 0); }
  }, 17)
};

/* ---------------------------------- duck --------------------------------- */

const SNOW = tint("#fbfbf6"), COOL = tint("#c9d6e2"), BILL = tint("#f29a1f"), BURNT = tint("#c76a12");
const duckBody: Field = (x, y, z) => {
  let d = egg(x, y, z, [-1.5, 13.8, 0], [10.2, 6.6, 6.7], 0.10);
  d = melt(d, egg(x, y, z, [5.2, 14.2, 0], [5.4, 6.1, 5.6]), 3.5);
  d = melt(d, bar(x, y, z, [-8.0, 15.4, 0], [-13.4, 18.6, 0], 3.6, 1.0), 3);
  d = melt(d, bar(x, y, z, [5.4, 16.2, 0], [7.4, 21.4, 0], 4.9, 3.5), 3.5); d = melt(d, bar(x, y, z, [7.4, 21.4, 0], [8.4, 26.0, 0], 3.5, 3.2), 1.5);
  return melt(d, bar(x, y, S(z), [0.4, 9.6, 3.0], [0.8, 7.0, 3.1], 2.1, 1.2), 1.6) - 0.14 * (rough(x * 0.8, y * 0.8, z * 0.8) - 0.5);
};
/** Small overlapping feathers: how close a spot is to the rim of one. */
const scales = (u: number, v: number): number => { const row = Math.floor(u), a = v + (row & 1) * 0.5, b = a - Math.floor(a) - 0.5, d = u - row - 0.55 + 1.5 * b * b; return gauss(d, 0.13); };
const duckHue = (q: V3, n: V3): V3 => { const s = scales(-q[0] * 0.62 + 40, Math.atan2(q[2], q[1] - 13.8) * 4.2 + 20); return mix(mix(SNOW, COOL, 0.45 * step01(0.2, -0.9, n[1]) + 0.22 * step01(0.5, 0.8, rough(q[0] * 0.5, q[1] * 0.5, q[2] * 0.5))), tint("#9fb1c4"), 0.42 * s * step01(20, 16, q[1])); };
const duckSkull: Field = (x, y, z) => {
  const a = S(z);
  let d = egg(x, y, z, [1.3, 2.9, 0], [3.7, 3.45, 3.05]); d = melt(d, egg(x, y, a, [2.2, 1.7, 1.2], [2.3, 1.9, 1.7]), 1.2);
  return d + 0.22 * gauss(Math.hypot(x - 2.7, y - 3.7, a - 2.6), 0.8);
};
/** Half a flat bill, wide at its end. `up` 1 for the upper one. */
function bill(p: Parts, up: number): void {
  p.surf(22, 24, (u, v) => {
    const a = v * TAU, c = Math.cos(a), s = Math.sin(a), long = up > 0 ? 6.0 : 5.4, wide = (1.55 + 0.75 * step01(0.35, 0.8, u)) * Math.sqrt(Math.max(0.0001, 1 - Math.max(0, (u - 0.72) / 0.28) ** 2)), end = Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.85) / 0.15) ** 2)), tall = (up > 0 ? 1.55 * (1 - u) ** 1.2 + 0.42 : 0.40) * end;
    const y = up > 0 ? (c > 0 ? c * tall : c * 0.10) : (c > 0 ? c * 0.06 : c * tall), curve = up > 0 ? 0.55 * u * u - 0.55 * u : 0.45 * u * u - 0.5 * u, hole = up > 0 ? gauss(Math.hypot((u - 0.30) * 6, (S(s) - 0.62) * 3), 0.42) * step01(0.2, 0.5, c) : 0;
    const hue = mix(mix(BILL, BURNT, 0.5 * step01(0.3, 0.0, u) + 0.35 * grit(u * 9, a * 2, 1) + 0.3 * step01(0.2, -0.4, c * up)), tint("#5a2c0a"), 0.9 * hole + 0.35 * step01(0.93, 1, u));
    return { p: [long * u, y + curve, wide * s], c: dye(hue) };
  });
}
/** A bird's scaly leg and its foot: three knuckled toes, skin stretched between them, a small toe behind and blunt claws. `fat` is how thick they are. */
const webbed = (tall: number, long: number, fat: number, hue: V3, dark: V3, claw: string): BufferGeometry => solid((p) => {
  const SPREAD = 0.50, h = 0.42 * fat, tip = (k: number): V3 => [long * (k ? 0.93 : 1) * Math.cos(k * SPREAD), h * 0.95, long * (k ? 0.93 : 1) * Math.sin(k * SPREAD)];
  const f: Field = (x, y, z) => {
    const r = Math.hypot(x, z), a = Math.atan2(z, x), up = 0.95 * fat * step01(long * 0.62, 0, r);
    let d = bar(x, y, z, [0, 1.1 * fat, 0], [-0.35, tall, 0], 0.74 * fat, 0.66 * fat); d = melt(d, egg(x, y, z, [-0.05, 1.15 * fat, 0], [1.0 * fat, 0.85 * fat, 0.92 * fat]), 0.7);
    for (const k of [-1, 0, 1]) { const e = tip(k), s = Math.min(1, r / long); d = melt(d, bar(x, y, z, [0.1, 0.95 * fat, k * 0.25], e, 0.62 * fat, 0.36 * fat) - 0.09 * fat * Math.cos(s * 3 * TAU) * step01(0.2, 0.4, s), 0.28); }
    d = melt(d, bar(x, y, z, [-0.4, 0.9 * fat, 0], [-1.6 * fat, 0.36 * fat, 0.35], 0.42 * fat, 0.24 * fat), 0.4);
    const web = Math.max(Math.abs(y - h * 0.80 - up * 0.75) - 0.20, r - long * (0.80 + 0.13 * Math.cos(a / SPREAD * TAU)), (Math.abs(a) - SPREAD) * r);
    return Math.max(melt(d, web, 0.35), -y);
  };
  mold(p, f, [-2.6 * fat, -0.4, -long * 0.62 - 1], [long + 1.2, tall + 1.2, long * 0.62 + 1], 0.29, (q, n, open) => {
    const r = Math.hypot(q[0], q[2]), a = Math.abs(Math.atan2(q[2], q[0])), toe = q[1] > 1.6 * fat ? 1 : Math.max(gauss(a, 0.17), gauss(a - SPREAD, 0.17), step01(2.0, 1.0, r)), rings = q[1] > 1.6 * fat ? Math.sin(q[1] * 5.2 + 0.8 * n[2]) : Math.sin(r * 6.5);
    let c = mix(mix(hue, dark, 0.42), hue, toe); c = mix(c, dark, 0.45 * step01(0.55, 0.95, rings) * toe * step01(-0.2, 0.5, Math.max(n[1], n[0])) + 0.18 * grit(q[0] * 2, q[1] * 2, q[2] * 2)); return mix(c, dark, (1 - open) * 0.7);
  }, 0.5);
  for (const k of [-1, 0, 1]) { const e = tip(k); p.spike([e[0] - 0.05, e[1] + 0.05, e[2]], [Math.cos(k * SPREAD), -0.35, Math.sin(k * SPREAD)], 0.75 * fat, 0.22 * fat, claw); }
});
const DUCK: Build = {
  spine: [0, 13, 0], neck: [6.6, 18.6, 0], skull: [1.5, 6.0, 0], big: 1.24, stand: [0.6, 0, 3.1], jawAt: [4.1, 1.55, 0], wingAt: [3.6, 17.2, 5.6],
  eye: { at: [2.45, 3.75, 2.36], r: 0.92, out: 1.02, iris: "#2b2018", rim: "#120d0a", slit: 1, lid: "#e6eaee" },
  body: duckBody, hue: duckHue, skull0: duckSkull, blend: 2.6, box: [[-15.6, 5.4, -8.4], [15.4, 36, 8.4]], crease: "#7f93ab",
  face: (q, n) => mix(SNOW, COOL, 0.35 * step01(0.1, -0.9, n[1]) + 0.18 * grit(q[0] * 2.2, q[1] * 2.2, q[2] * 2.2)), chest: () => 1,
  fur: (p, f, hue) => {
    coat(p, f, 7, 620, [-13, 8, -8], [11, 20, 8], 1.4, 0.55, (q) => [-0.85, q[0] > 4 ? -0.4 : 0.05, 0], hue, (q) => q[1] < 19);
    coat(p, f, 15, 800, [2, 17, -5], [11, 33, 5], 0.8, 0.24, () => [-0.35, -0.85, 0], hue, (q) => q[0] < 11);
  },
  worn: (p) => {
    // A fan of tail feathers, and the drake's curl above them.
    for (let i = 0; i < 9; i++) { const k = (i - 4) / 4, a = k * 0.75; feather(p, [-11.6, 17.4 - 0.5 * k * k, k * 1.6], [-Math.cos(a) * 0.86, 0.50 - 0.12 * Math.abs(k), Math.sin(a) * 0.86], [0.45, 0.88, 0.25 * k], 5.4 - 0.9 * Math.abs(k), 1.05, SNOW, COOL); }
    for (const s of [-0.5, 0.5]) limb(p, [[-11.8, 18.6, s], [-14.2, 20.6, s], [-14.8, 22.6, s], [-13.2, 23.1, s], [-12.8, 21.9, s]], [0, 0, 1], (t) => [0.12, 0.55 * (1 - 0.6 * t)], () => [mix(SNOW, COOL, 0.35), 0], 18, 8);
  },
  head: () => solid((p) => {
    const from = p.pos.length; bill(p, 1); for (let i = from; i < p.pos.length; i += 3) { p.pos[i]! += 4.0; p.pos[i + 1]! += 1.95; }
  }),
  jaw: () => solid((p) => { bill(p, -1); limb(p, [[0.6, 0.05, 0], [2.6, 0.08, 0], [4.4, 0.1, 0]], [0, 0, 1], (t) => [0.14, 0.85 - 0.2 * t], () => [tint("#e58a86"), 0], 10, 8); }),
  // Laid back along its side: small coverts over a row of secondaries over the long primaries.
  wing: () => solid((p) => {
    const at = (x: number, y: number): V3 => [x, y, 1.35 * Math.sqrt(Math.max(0, 1 - ((x + 6) / 10.5) ** 2 - ((y + 2.2) / 6.4) ** 2)) + 0.15], face = (x: number, y: number): V3 => { const e = 0.3, a = at(x + e, y), b = at(x - e, y), c = at(x, y + e), d = at(x, y - e), u = -(a[2] - b[2]) / (2 * e), w = -(c[2] - d[2]) / (2 * e), l = Math.hypot(u, w, 1); return [u / l, w / l, 1 / l]; };
    p.surf(16, 28, (u, v) => { const a = v * TAU, q = at(-4.2 + 6.6 * u * Math.cos(a), -1.3 + 3.9 * u * Math.sin(a)); return { p: [q[0], q[1], q[2] - 0.15], c: dye(mix(SNOW, COOL, 0.12 + 0.25 * grit(q[0] * 1.5, q[1] * 1.5, 1))) }; });
    p.surf(6, 28, (u, v) => { const a = v * TAU; return { p: [-4.2 + 6.6 * u * Math.cos(a), -1.3 + 3.9 * u * Math.sin(a), 0.1], c: dye(COOL) }; });
    const r = rnd(6), wiggle = (k: number): number => (r() - 0.5) * k;
    for (let i = 0; i < 6; i++) feather(p, [-7.0 + i * 0.35, -0.9 - i * 0.66, 0.95 - i * 0.03], [-0.97, 0.24 - i * 0.055, -0.10], [-0.04, 0.10, 0.99], 9.4 - i * 0.8, 1.05, SNOW, tint("#9fb0c2"));
    for (let i = 0; i < 9; i++) { const x = -8.2 + i * 1.12, y = -2.7 - 0.9 * Math.sin(i / 8 * Math.PI); feather(p, [x, y, at(x, y)[2] + 0.10 + i * 0.02], [-0.90, -0.38 + wiggle(0.08), -0.10], [0, -0.1, 0.99], 5.2 - i * 0.15, 1.15, SNOW, tint("#b7c5d3")); }
    for (let row = 0; row < 4; row++) for (let i = 0; i < 8 - row; i++) { const x = -8.4 + i * 1.55 + row * 0.62 + wiggle(0.3), y = -1.9 + row * 1.12 + wiggle(0.25), n = face(x, y), q = at(x, y); feather(p, [q[0], q[1], q[2] + 0.12 + row * 0.10], [-0.90, -0.34 + wiggle(0.15), 0.36 * n[0]], n, 3.4 - row * 0.42, 1.15 - row * 0.12, SNOW, mix(SNOW, COOL, 0.75)); }
  }),
  foot: () => webbed(9.5, 5.2, 0.92, BILL, BURNT, "#5a3a1c")
};

/* -------------------------------- penguin -------------------------------- */

const COAL = tint("#1d2734"), SLATE = tint("#3b4c61"), CORAL = tint("#f07f2a"), EMBER = tint("#b04a10");
const penBody: Field = (x, y, z) => {
  let d = egg(x, y, z, [0.2, 11.6, 0], [7.9, 10.6, 7.9]); d = melt(d, egg(x, y, z, [0.7, 18.4, 0], [6.5, 9.0, 6.8]), 4);
  d = melt(d, bar(x, y, z, [0.6, 22.5, 0], [1.2, 29.4, 0], 6.2, 4.9), 3.5);
  d = melt(d, bar(x, y, z, [-5.4, 5.4, 0], [-9.6, 1.3, 0], 2.6, 0.8), 2.4);                   // tail
  d = melt(d, bar(x, y, S(z), [0.8, 4.0, 3.4], [1.6, 1.6, 3.8], 3.0, 1.9), 2);
  return Math.max(d, 0.9 - y) - 0.10 * (rough(x * 0.9, y * 0.9, z * 0.9) - 0.5);
};
const penHue = (q: V3, n: V3): V3 => {
  const [x, y, z] = q, a = Math.atan2(S(z), x + 0.6), edge = 1.18 + 0.10 * Math.sin(y * 0.35) + 0.30 * step01(8, 2, y) - 0.62 * step01(21.5, 26.5, y) + 0.05 * (grit(y * 2.2, a * 3, 1) - 0.5), white = step01(edge + 0.05, edge - 0.05, a) * step01(27.0, 25.4, y + 0.5 * (grit(x * 2, y, z * 2) - 0.5));
  const back = mix(COAL, SLATE, 0.55 * step01(0.45, 0.85, hairs(q, 0.1, 1, 2)) + 0.25 * step01(0.2, 0.9, n[1])), front = mix(mix(SNOW, tint("#e9e2d2"), 0.35 * step01(0.5, 0.8, rough(x * 0.3, y * 0.3, z * 0.3))), COOL, 0.45 * step01(0.1, -0.8, n[1]) + 0.16 * step01(0.55, 0.9, hairs(q, 0, 1, 5)));
  return mix(back, front, white);
};
const penSkull: Field = (x, y, z) => {
  const a = S(z);
  let d = egg(x, y, z, [1.0, 3.6, 0], [4.7, 4.4, 4.2]); d = melt(d, bar(x, y, z, [3.6, 2.9, 0], [6.0, 2.4, 0], 2.1, 1.1), 1.8); 
  return d + 0.22 * gauss(Math.hypot(x - 3.4, y - 4.1, a - 3.2), 0.9);
};
const PENGUIN: Build = {
  spine: [0, 9, 0], neck: [0.6, 22.6, 0], skull: [0.4, 5.2, 0], big: 1.14, stand: [2.0, 0, 3.7], jawAt: [4.9, 2.0, 0], wingAt: [0.5, 22.6, 6.5],
  eye: { at: [3.10, 4.15, 3.30], r: 1.05, out: 0.92, iris: "#5a2f1a", rim: "#1b0f0a", slit: 1, lid: "#2a3442" },
  body: penBody, hue: penHue, skull0: penSkull, blend: 3.6, box: [[-11, 0.2, -9.4], [12, 38.5, 9.4]], crease: "#0f1a2a",
  // Black, with a white band over its crown from eye to eye.
  face: (q, n) => { const [x, y] = q, a = S(q[2]), band = step01(1.05, 0.65, Math.hypot((x - 1.7 - 0.10 * (y - 5)) * (a > 2.4 ? 0.70 : 1.05), Math.max(0, 5.0 - y) * 1.1 + 0.10 * (grit(x * 2, y * 2, a * 2) - 0.5))) * step01(3.7, 4.4, y); return mix(mix(COAL, SLATE, 0.5 * step01(0.45, 0.85, hairs(q, -0.9, 0.2, 6)) + 0.25 * step01(0.3, 0.9, n[1])), SNOW, band); }, chest: (_x, y) => step01(5, 16, y),
  fur: (p, f, hue) => {
    coat(p, f, 21, 700, [-9, 3, -9], [8, 27, 9], 0.9, 0.30, (q) => [-0.1, -0.95, q[2] * 0.01], hue, (q) => q[1] > 3);
    coat(p, f, 33, 500, [-5, 24, -7], [7, 37, 7], 0.6, 0.22, () => [-0.45, -0.80, 0], hue);
  },
  worn: (p) => {
    for (let i = 0; i < 7; i++) { const k = (i - 3) / 3; feather(p, [-6.6, 3.7, k * 1.3], [-0.80, -0.52, k * 0.30], [-0.5, 0.82, 0.1 * k], 5.6 - Math.abs(k), 0.75, COAL, SLATE); }
  },
  head: () => solid((p) => {
    limb(p, [[4.6, 3.1, 0], [7.2, 2.75, 0], [9.6, 2.15, 0], [10.9, 1.25, 0]], [0, 0, 1], (t) => [1.25 * (1 - 0.80 * t), 1.15 * (1 - 0.82 * t)], (t, a) => [mix(mix(CORAL, EMBER, 0.35 * grit(t * 9, a * 2, 1)), COAL, 0.9 * step01(0.35, 0.75, Math.cos(a)) * step01(0.95, 0.5, t)), 0], 20, 16);
  }),
  jaw: () => solid((p) => limb(p, [[-0.6, -0.25, 0], [2.0, -0.30, 0], [4.6, -0.35, 0]], [0, 0, 1], (t) => [0.62 * (1 - 0.6 * t), 0.95 * (1 - 0.72 * t)], (t, a) => [mix(CORAL, EMBER, 0.4 * grit(t * 9, a * 2, 3)), 0], 16, 14)),
  wing: () => solid((p) => {
    const f: Field = (x, y, z) => { const t = Math.min(1, Math.max(0, -y / 15.5)), wide = 2.5 + 0.7 * Math.sin(t * 2.6) - 1.5 * step01(0.6, 1, t); return egg(x, y, z, [-1.0 * t * t, Math.max(-15.5, Math.min(0, y)), 0.15], [wide, wide, 0.72 - 0.25 * t]) + (y > 0 ? 0.6 * y : 0) + (y < -15.5 ? -15.5 - y : 0) * 0.6; };
    mold(p, f, [-5.4, -18.4, -2], [4.8, 2.6, 2.4], 0.42, (q, n) => mix(mix(COAL, SLATE, 0.6 * step01(0.45, 0.85, hairs(q, 0.1, 1, 8)) + 0.2 * grit(q[0] * 2, q[1] * 2, 3)), SNOW, n[2] < -0.3 ? 0.85 : 0.9 * step01(-1.75, -2.25, q[0] + 1.0 * (q[1] / 15.5) ** 2 - 0.4 * Math.sin(-q[1] / 15.5 * 2.6)) * step01(-14, -11, q[1])), 0.6);
  }),
  foot: () => webbed(3.0, 5.4, 1.32, CORAL, EMBER, "#231a16")
};

export const PET_BUILDS: Record<string, Build> = { cat: CAT, dog: DOG, duck: DUCK, penguin: PENGUIN };

/** An eye that looks along +x, its lid, and the glint on it, for a ball of size 1. */
export const petEye = (iris: string, rim: string, slit: number): BufferGeometry => solid((p) => {
  const I = tint(iris), D = tint(rim), W = slit < 1 ? 0.95 : 0.62;                        // how far round the colour goes
  p.surf(44, 56, (u, v) => { const a = u * Math.PI, b = v * TAU, y = Math.sin(a) * Math.sin(b), z = Math.sin(a) * Math.cos(b), in1 = Math.hypot(z / (slit < 1 ? 0.22 : 0.36), y / (slit < 1 ? 0.60 : 0.36)); return { p: [Math.cos(a), y, z], c: dye(a > Math.PI / 2 ? D : mix(mix(mix(I, [1, 1, 0.8], 0.35 * step01(0.2, -0.8, y)), D, step01(W * 0.72, W, a)), DARK, Math.max(step01(1.12, 0.94, in1), step01(W, W + 0.12, a)))) }; });
});
export const petGlint = (): BufferGeometry => solid((p) => { p.ball([0.86, 0.42, 0.30], [0.14, 0.24, 0.24], "#ffffff", 0, {}, 10); p.ball([0.90, -0.30, -0.32], [0.08, 0.12, 0.12], "#dfe9f2", 0, {}, 8); });
/** Half a shell over the eye, its rim along z. */
export const petLid = (hue: string): BufferGeometry => solid((p) => { const c = tint(hue); p.surf(12, 20, (u, v) => { const a = u * 2.0, b = (v - 0.5) * Math.PI; return { p: [1.09 * Math.cos(a) * Math.cos(b), 1.09 * Math.sin(a) * Math.cos(b), 1.09 * Math.sin(b)], c: dye(mix(c, INNER, 0.80 * step01(0.09, 0.0, u) + 0.06 * grit(u * 9, v * 14, 2))) }; }); });
