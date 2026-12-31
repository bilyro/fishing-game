import { BufferGeometry, Matrix4, Object3D, Vector3 } from "three";
import { rnd } from "./fishkit";
import { TAU, bristle, dye, grit, limb, mix, rough, step01, tint } from "./fish/build";
import type { V3 } from "./fish/build";
import { COATS, GREY, INNER, PALE, RED, SHADE, SKIN, WHITE, band, bar, cloth, melt, mold, onto, rig, solid } from "./man-clay";
import type { Field } from "./man-clay";

/* ------------------------- HIS ARMS, HANDS AND LEGS ----------------------
   Each is one skin over its bones: sleeves, bare forearms that run on into
   closed hands, a pair of trousers, and boots. They are modelled half bent,
   as he mostly holds them, so the cloth folds where it should.              */

export const HIP: V3 = [-5, 31, -4];
export const UPPER = 21, FORE = 20, THIGH = 23.5, SHIN = 22;
/** From the wrist to the middle of a closed fist. */
export const WRIST = 6.6;

const M = new Matrix4(), A = new Vector3(), B = new Vector3(), C = new Vector3();
/** Lays a bone from `from` toward `to`, its x toward `side`. */
export function lay(m: Object3D, from: Vector3, to: Vector3, side: Vector3): void {
  B.copy(to).sub(from).normalize(); A.copy(side).addScaledVector(B, -side.dot(B)).normalize(); C.crossVectors(A, B);
  m.quaternion.setFromRotationMatrix(M.makeBasis(A, B, C)); m.position.copy(from);
}
/** The middle joint of two bones that reach from `s` to `e`, bent toward `pole`. Brings `e` within reach. */
export function bend(s: Vector3, e: Vector3, one: number, two: number, pole: Vector3): Vector3 {
  const d = e.clone().sub(s), far = Math.min(d.length(), (one + two) * 0.995) || 1; d.normalize(); e.copy(s).addScaledVector(d, far);
  const a = (one * one - two * two + far * far) / (2 * far), h = Math.sqrt(Math.max(0, one * one - a * a)), side = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return s.clone().addScaledVector(d, a).addScaledVector(side, h);
}
const vec = (v: V3): Vector3 => new Vector3(...v), arr = (v: Vector3): V3 => [v.x, v.y, v.z];
/** Where a bone stood when its skin was modelled, undone. */
export const undo = (from: V3, to: V3, side: V3): Matrix4 => { const o = new Object3D(); lay(o, vec(from), vec(to), vec(side)); o.updateMatrix(); return o.matrix.clone().invert(); };

/** Slow lumps, for the shape of cloth: quicker than `rough`. */
const soft = grit;

/* --------------------------------- sleeves ------------------------------- */

// Modelled with the elbow half bent: x ahead, y up, the bend's axis toward the viewer.
const U: V3 = [Math.cos(-0.96), Math.sin(-0.96), 0], F: V3 = [Math.cos(-0.09), Math.sin(-0.09), 0], ELBOW: V3 = [U[0] * UPPER, U[1] * UPPER, 0], HALF: V3 = [Math.cos(-0.525), Math.sin(-0.525), 0];
const on = (l: number): V3 => [ELBOW[0] + F[0] * l, ELBOW[1] + F[1] * l, 0];
export const SLEEVE_BONES = [undo([0, 0, 0], ELBOW, [0, 0, 1]), undo(ELBOW, on(FORE), [0, 0, 1])];

export function sleeve(look: string): BufferGeometry {
  const k = COATS[look]!, shirt = !!k.plaid, w = shirt ? 0 : 0.6, long = shirt ? 6 : FORE - 2;
  const past = (x: number, y: number): number => (x - ELBOW[0]) * HALF[0] + (y - ELBOW[1]) * HALF[1], inner = (x: number, y: number): number => (x - ELBOW[0]) * -HALF[1] + (y - ELBOW[1]) * HALF[0];
  const cuffs = (x: number, y: number, z: number): number => shirt ? Math.min(band(x, y, z, ELBOW, F, 4.2, 7.0, 5.5, 0.7), band(x, y, z, ELBOW, F, 6.6, 8.7, 5.15, 0.6)) : band(x, y, z, ELBOW, F, FORE - 5.4, FORE - 0.3, 5.0, 0.7);
  const f: Field = (x, y, z) => {
    const body = melt(bar(x, y, z, [0, 0, 0], ELBOW, 6.3 + w, 5.0 + w), bar(x, y, z, ELBOW, on(long), 4.9 + w, shirt ? 4.7 : 4.5), 2.2), cuff = cuffs(x, y, z);
    if (Math.abs(body) > 2.5) return Math.min(body, cuff);
    const l = past(x, y), i = inner(x, y), up = x * U[0] + y * U[1];
    // Creases fan out of the inside of the elbow; long soft folds hang from the shoulder.
    const near = Math.exp(-((l / 7) ** 2)), crease = 0.55 * near * step01(-5, 4, i) * Math.sin(l * 1.75 + 0.5 * Math.sin(z * 0.9)) + 0.30 * near * step01(1, -5, i) * Math.sin(l * 1.5 + z * 0.35);
    const drape = 0.45 * step01(2, 8, up) * (1 - near) * Math.sin(up * 0.75 + z * 0.55 - i * 0.35 + 3 * soft(x * 0.15, y * 0.15, z * 0.15)) + 0.7 * (soft(x * 0.24 + 4, y * 0.24, z * 0.24) - 0.5);
    return melt(body - crease - drape, cuff, 0.35);
  };
  const g = solid((p) => mold(p, f, [-8, -29, -8], [ELBOW[0] + (shirt ? 11 : 22), 8, 8], 0.80, (q, n, open) => {
    const lower = past(q[0], q[1]) > 0, l = lower ? (q[0] - ELBOW[0]) * F[0] + (q[1] - ELBOW[1]) * F[1] : q[0] * U[0] + q[1] * U[1], c0 = lower ? on(l) : [U[0] * l, U[1] * l, 0], up = lower ? -F[1] * (q[0] - c0[0]!) + F[0] * (q[1] - c0[1]!) : -U[1] * (q[0] - c0[0]!) + U[0] * (q[1] - c0[1]!), cuff = lower && l > (shirt ? 4.0 : FORE - 5.6), a = Math.atan2(q[2], up);
    let c = cloth(k, q, lower ? l + UPPER : l, a * 5.6, 4).c;
    if (cuff) c = shirt ? mix(cloth(k, q, l * 1.3 + 2, a * 5.6 + 2, 2).c, tint("#a9c6e4"), 0.28) : mix(tint(k.trim), INNER, 0.12 + 0.25 * grit(q[0], q[1], q[2]));
    // Into the shade of the sleeve, where his arm comes out.
    if (cuff && n[0] * F[0] + n[1] * F[1] > 0.8 && Math.hypot(up, q[2]) < 4.5) c = mix(c, INNER, 0.75);
    return mix(c, INNER, (1 - open) * 0.75);
  }, 1.2));
  return rig(g, (x, y) => { const s = step01(-4.5, 4.5, past(x, y)); return [[0, 1 - s], [1, s]]; });
}

/* ---------------------------------- hands -------------------------------- */

// A right fist closed round a line along x, index finger at +x, its palm facing +z; the forearm comes up from below.
interface Finger { x: number; r: number; k: number; lean: number }
const FINGERS: Finger[] = [{ x: 3.05, r: 1.14, k: 0.97, lean: 0.10 }, { x: 0.98, r: 1.18, k: 1.04, lean: 0.03 }, { x: -1.08, r: 1.12, k: 1.0, lean: -0.04 }, { x: -2.98, r: 0.98, k: 0.91, lean: -0.12 }];
/** Knuckle, middle joint, end joint and tip. */
const joints = ({ x, k, lean }: Finger): [V3, V3, V3, V3] => [[x, 1.25 * k, -3.0 * k], [x + lean, 3.2 * k, 0.45 * k], [x + lean * 0.5, 0.95 * k, 3.05 * k], [x - lean, -1.35 * k, 2.05 * k]];
const THUMB: [V3, V3, V3, V3] = [[2.2, -5.4, -0.3], [4.1, -2.9, 1.8], [3.3, -0.55, 4.25], [0.75, 0.35, 4.95]];
const SHAPES = FINGERS.map((f) => ({ f, j: joints(f) }));
// Cords and veins on the back of an old hand.
const CORDS: [V3, V3, number][] = [...SHAPES.map(({ j }): [V3, V3, number] => [[j[0][0] * 0.55, -4.6, -2.55], [j[0][0], 0.6, -4.0], 0.24]), [[1.9, -4.4, -2.7], [0.1, -1.4, -3.95], 0.20], [[-1.0, -5.4, -2.7], [-2.2, -1.6, -3.7], 0.20], [[0.2, -10.5, -3.0], [1.4, -5.2, -2.9], 0.20]];

const fist: Field = (x, y, z) => {
  // The arm: a flat wrist with its bone, then the muscle toward the elbow.
  let d = melt(bar(x, y, z, [0.95, -7.0, -0.8], [0.7, -11, -0.7], 1.95, 2.35), bar(x, y, z, [-0.95, -7.0, -0.9], [-0.7, -11, -0.7], 1.85, 2.35), 1.2);
  d = melt(d, bar(x, y, z, [0.2, -11, -0.7], [0.5, -16.5, -0.5], 2.7, 3.75), 2.0); d = melt(d, bar(x, y, z, [0.5, -16.5, -0.5], [0, -22, -0.4], 3.75, 3.7), 1.5);
  d = melt(d, bar(x, y, z, [-1.95, -8.0, -1.9], [-1.8, -8.6, -1.9], 0.95, 0.95), 0.7);
  if (y < -13) return d;
  // The back of the hand, then the soft pads of the palm.
  for (const { j, f } of SHAPES) d = melt(d, bar(x, y, z, [j[0][0] * 0.42, -6.6, -1.2], [j[0][0], j[0][1], j[0][2] + 0.1], 1.45, f.r + 0.06), 0.9);
  d = melt(d, bar(x, y, z, [-1.7, -5.4, -0.2], [-2.7, -1.9, -0.7], 1.35, 1.35), 1.0);
  for (const [a, b, r] of CORDS) d = melt(d, bar(x, y, z, a, b, r, r), 0.55);
  let th = melt(bar(x, y, z, THUMB[0], THUMB[1], 1.55, 1.28), bar(x, y, z, THUMB[1], THUMB[2], 1.22, 1.08), 0.45);
  d = melt(d, bar(x, y, z, THUMB[0], THUMB[1], 1.55, 1.2), 1.5); d = melt(d, bar(x, y, z, THUMB[1], [2.6, 0.2, -2.6], 0.9, 0.7), 1.6);
  th = melt(th, bar(x, y, z, THUMB[2], THUMB[3], 1.14, 0.92), 0.35);
  let all = d;
  for (const { f, j } of SHAPES) {
    const first = bar(x, y, z, j[0], j[1], f.r * 1.02, f.r * 0.98); d = melt(d, first, 0.6);
    let g = melt(first, bar(x, y, z, j[1], j[2], f.r * 1.03, f.r * 0.95), 0.30); g = melt(g, bar(x, y, z, j[2], j[3], f.r * 0.97, f.r * 0.80), 0.28);
    // Bony joints, and the creases across their backs.
    g -= 0.10 * Math.exp(-(((x - j[1][0]) ** 2 + (y - j[1][1]) ** 2 + (z - j[1][2]) ** 2) / 1.8)); all = melt(all, g, 0.14);
  }
  return melt(melt(all, d, 0.1), th, 0.14);
};

/** A bare right forearm and closed hand. */
export function arm(): BufferGeometry {
  const spot = (q: V3, a: V3, r: number): number => Math.exp(-(((q[0] - a[0]) ** 2 + (q[1] - a[1]) ** 2 + (q[2] - a[2]) ** 2) / (r * r)));
  const g = solid((p) => {
    mold(p, fist, [-5.5, -20.6, -5.8], [6.2, 5.4, 6.8], 0.50, (q, n, open) => {
      let red = 0.10, line = 0;
      for (const { j } of SHAPES) { red += 0.55 * spot(q, j[0], 1.7) + 0.55 * spot(q, j[1], 1.25) + 0.40 * spot(q, j[2], 1.1) + 0.35 * spot(q, j[3], 1.2); line += spot(q, j[1], 1.45) * step01(0.2, 0.8, Math.sin((q[1] - q[2]) * 5.5)) * 0.35; }
      red += 0.45 * spot(q, THUMB[2], 1.3) + 0.4 * spot(q, THUMB[3], 1.2) + 0.25 * step01(-0.2, 0.8, n[2]) * step01(-7, -5, q[1]);
      const freckle = step01(0.70, 0.80, rough(q[0] * 0.95 + 7, q[1] * 0.95, q[2] * 0.95)) * step01(0.2, -0.5, n[2]) * 0.35, tone = rough(q[0] * 0.35, q[1] * 0.35, q[2] * 0.35 + 3);
      let c = mix(mix(SKIN, PALE, 0.35 * step01(0.5, 0.8, tone)), RED, Math.min(0.62, red)); c = mix(c, SHADE, Math.min(0.8, line + freckle + 0.10 * grit(q[0] * 2.5, q[1] * 2.5, q[2] * 2.5)));
      return mix(c, tint("#6b2f1f"), (1 - open) * 0.75);
    }, 0.9);
    // Nails: small curved plates near the tips.
    const nail = (from: V3, to: V3, wide: number, face: V3): void => { const d: V3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]], l = Math.hypot(...d), e = d.map((v) => v / l) as V3, w: V3 = [e[1] * face[2] - e[2] * face[1], e[2] * face[0] - e[0] * face[2], e[0] * face[1] - e[1] * face[0]];
      p.surf(8, 8, (u, v) => { const b = (v - 0.5) * 2, a = 0.45 + 0.85 * u, k = wide * Math.sqrt(Math.max(0.05, 1 - (Math.max(0, 0.35 - u) / 0.45) ** 2 - (Math.max(0, u - 0.8) / 0.4) ** 2)), q = from.map((o, i) => o + d[i]! * a + w[i]! * b * k + face[i]! * 0.9) as V3, rim = Math.max(Math.abs(b), Math.abs(u * 2 - 1)); return { p: onto(fist, q, rim > 0.99 ? -0.05 : 0.09).p, c: dye(mix(mix(tint("#eebba2"), WHITE, step01(0.82, 0.94, u) * 0.35), tint("#a4604a"), step01(0.80, 1, rim) * 0.55)) }; }); };
    for (const { f, j } of SHAPES) nail(j[2], j[3], f.r * 0.60, [0, -0.40, 0.92]);
    nail(THUMB[2], THUMB[3], 0.66, [0.17, 0.35, 0.92]);
    // Grey hairs along his arm.
    const r = rnd(23); for (let i = 0; i < 110; i++) { const a = Math.PI * (0.95 + 1.1 * r()), q = onto(fist, [4 * Math.cos(a), -8.5 - 9 * r(), 4 * Math.sin(a) - 0.7]); bristle(p, q.p, [q.n[0] * 0.35 + 0.3 * (r() - 0.5), 0.75, q.n[2] * 0.35], 1.1 + 0.5 * r(), 0.09, mix(mix(GREY, WHITE, 0.6 * r()), SKIN, 0.35), 0); }
  });
  return rig(g, (x, y) => { const k = step01(-WRIST - 2.4, -WRIST + 1.8, y); return [[0, 1 - k], [1, k]]; });
}
export const ARM_BONES = [undo([0, -WRIST - FORE, 0], [0, -WRIST, 0], [1, 0, 0]), new Matrix4()];

/* -------------------------------- trousers ------------------------------- */

/** Hip, knee and ankle for a foot put down at f. */
export function legJoints(s: number, f: readonly number[]): { hip: Vector3; knee: Vector3; ankle: Vector3 } {
  const hip = new Vector3(HIP[0] + 1.5, HIP[1] + 0.5, HIP[2] + s * 6.4), ankle = new Vector3(f[0]!, 9.2 + f[1]!, HIP[2] + s * 8.6 + f[2]!);
  return { hip, ankle, knee: bend(hip, ankle, THIGH, SHIN, new Vector3(0.75, 1, 0.12 * s)) };
}
export const FEET: [number, number][] = [[17, 0], [14, 0]];
const LEGS = [1, -1].map((s, i) => { const { hip, knee, ankle } = legJoints(s, [FEET[i]![0], 0, 0]), a = arr(hip), b = arr(knee), c = arr(ankle), to = (p: V3, q: V3): V3 => { const d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d); return [d[0] / l, d[1] / l, d[2] / l]; }, t = to(a, b), u = to(b, c), h = Math.hypot(t[0] + u[0], t[1] + u[1], t[2] + u[2]);
  return { s, a, b, c, t, u, root: [a[0], a[1] + 0.4, a[2] - s * 0.6] as V3, cap: [b[0] - 0.6, b[1] + 0.3, b[2]] as V3, half: [(t[0] + u[0]) / h, (t[1] + u[1]) / h, (t[2] + u[2]) / h] as V3, hem: [b[0] + u[0] * 17, b[1] + u[1] * 17, b[2] + u[2] * 17] as V3 }; });
type Leg = typeof LEGS[number];
export const THIGH_SIDE = (s: number): V3 => [0.3, 1, 0.15 * s], SHIN_SIDE: V3 = [1, 0.2, 0];
/** His seat, then each leg's thigh and shin. */
export const LEG_BONES = [new Matrix4(), ...LEGS.flatMap((l) => [undo(l.a, l.b, THIGH_SIDE(l.s)), undo(l.b, l.c, SHIN_SIDE)])];
const dotAt = (x: number, y: number, z: number, o: V3, d: V3): number => (x - o[0]) * d[0] + (y - o[1]) * d[1] + (z - o[2]) * d[2];

const oneLeg = (l: Leg, x: number, y: number, z: number): number => {
  let d = melt(bar(x, y, z, l.root, l.b, 7.7, 6.2), bar(x, y, z, l.b, l.hem, 6.1, 5.5), 2.6);
  d = melt(d, bar(x, y, z, l.cap, l.b, 6.3, 6.2), 1.5);                                                                        // the kneecap
  const hem = band(x, y, z, l.b, l.u, 14.6, 18.0, 6.6, 0.8); if (Math.abs(d) > 3) return Math.min(d, hem);
  const past = dotAt(x, y, z, l.b, l.half), out = (x - l.b[0]) * -l.half[1] + (y - l.b[1]) * l.half[0], down = dotAt(x, y, z, l.b, l.u), run = dotAt(x, y, z, l.a, l.t), side = z - l.b[2], n = 3 * soft(x * 0.14 + l.s, y * 0.14, z * 0.14);
  // Cloth bunches behind the knee, pulls across the thigh from the hip, and stacks up over the boot.
  const back = 0.95 * Math.exp(-((past / 7.5) ** 2)) * step01(3, -5, out) * Math.sin(past * 1.35 + 0.35 * side + n * 0.6);
  const pull = 0.55 * step01(20, 11, run) * step01(-3, 4, run) * Math.sin(run * 0.95 + side * 0.42 * l.s + n), stackd = 0.75 * step01(5, 13, down) * Math.sin(down * 1.25 + 0.9 * Math.sin(side * 0.45 + n) + n * 0.7), loose = 1.1 * (soft(x * 0.21 + 2, y * 0.21, z * 0.21 + l.s) - 0.5);
  d -= back + pull + stackd + loose;
  return melt(d, hem, 0.6);                                                               // the hem, turned up
};
const trouserField: Field = (x, y, z) => {
  const dx = x - HIP[0], dy = y - HIP[1], dz = z - HIP[2], out = (Math.hypot(dx / 12.3, dz / 14.4) - 1) * 12.3 + 3, end = Math.abs(dy + 2.8) - 5.8 + 3, seat = Math.hypot(Math.max(0, out), Math.max(0, end)) + Math.min(0, Math.max(out, end)) - 3 - 0.8 * (soft(x * 0.25, y * 0.25, z * 0.25) - 0.5);
  return melt(melt(oneLeg(LEGS[0]!, x, y, z), oneLeg(LEGS[1]!, x, y, z), 0.8), seat, 4.5);
};
const CLOTH = tint("#87693f"), CLOTH_D = tint("#4a3822"), CLOTH_L = tint("#b89a68"), THREAD = tint("#b89c6a");

export function trousers(): BufferGeometry {
  const legOf = (z: number): Leg => LEGS[z > HIP[2] ? 0 : 1]!;
  const g = solid((p) => {
    mold(p, trouserField, [-19.5, 9.5, -23.5], [29, 41.5, 15.5], 1.15, (q, n, open) => {
      const l = legOf(q[2]), down = dotAt(...q, l.b, l.u), a = rough(q[0] * 0.17, q[1] * 0.17, q[2] * 0.17), w = grit(q[0] * 1.9, q[1] * 1.9, q[2] * 1.9), knee = Math.exp(-(((q[0] - l.b[0]) ** 2 + (q[1] - l.b[1]) ** 2 + (q[2] - l.b[2]) ** 2) / 75)) * step01(0, 0.7, n[0] + n[1]);
      let c = mix(mix(CLOTH, CLOTH_D, step01(0.60, 0.30, a) * 0.45 + 0.16 * w), CLOTH_L, 0.50 * knee + 0.25 * step01(0.6, 0.9, n[1]) + 0.15 * step01(0.6, 0.8, a));
      if (down > 14.4 && q[1] < 20) c = mix(c, CLOTH_L, 0.22);
      if (down > 17.2 && n[1] < -0.6) c = mix(c, INNER, 0.6);
      return mix(c, INNER, (1 - open) * 0.72);
    }, 1.6);
    // The outer seams, sewn down, and a slanted pocket.
    for (const l of LEGS) {
      const beside = (q: V3): V3 => { let z = q[2]; for (let i = 0; i < 14; i++) z -= l.s * 0.8 * trouserField(q[0], q[1], z); return [q[0], q[1], z + l.s * 0.05]; }, seam = (pts: V3[], r: number, hue: V3, n: number): void => limb(p, pts.map(beside), [0, 0, 1], () => [r, r], (t) => [mix(hue, INNER, hue === THREAD ? 0.6 * step01(0.1, 0.3, Math.sin(t * n)) : 0), 0], n > 1 ? 64 : 26, 4);
      const line = (o: number): V3[] => [...[0.10, 0.24, 0.38, 0.52, 0.66, 0.80].map((t): V3 => [l.a[0] + (l.b[0] - l.a[0]) * t, l.a[1] + (l.b[1] - l.a[1]) * t - 0.6 + o, l.b[2] + l.s * 9]), ...[0.18, 0.30, 0.42, 0.54, 0.66, 0.78].map((t): V3 => [l.b[0] + (l.hem[0] - l.b[0]) * t - 0.6 + o, l.b[1] + (l.hem[1] - l.b[1]) * t, l.b[2] + l.s * 9])];
      seam(line(0), 0.20, CLOTH_D, 1); seam(line(0.75), 0.11, THREAD, 150);
      const mouth: V3[] = [[l.a[0] + 1.5, l.a[1] + 6.6, l.a[2] + l.s * 3.4], [l.a[0] + 4.2, l.a[1] + 5.0, l.a[2] + l.s * 6.0], [l.a[0] + 6.6, l.a[1] + 2.2, l.a[2] + l.s * 7.6]]; seam(mouth, 0.34, CLOTH_D, 1); seam(mouth.map((q) => [q[0] + 0.9, q[1] + 0.3, q[2]] as V3), 0.11, THREAD, 40);
    }
    // A blue patch on his right thigh, with big stitches.
    const l = LEGS[0]!, B0 = tint("#5e7c9c"), at = (u: number, v: number, o: number): V3 => onto(trouserField, [l.a[0] + 11.6 + 7.0 * u, l.a[1] + 9 - 3.6 * v * v, l.a[2] + 0.4 + 7.4 * v], o).p;
    p.surf(12, 12, (u, v) => { const rim = Math.max(Math.abs(u * 2 - 1), Math.abs(v * 2 - 1)), q = at(u, v, rim > 0.99 ? -0.1 : 0.28); return { p: q, c: dye(mix(mix(B0, INNER, 0.30 * grit(q[0] * 2.2, q[1] * 2.2, q[2] * 2.2)), tint("#8fabc6"), step01(0.55, 0.9, rough(q[0] * 0.4, 0, q[2] * 0.4)) * 0.5)) }; });
    for (let e = 0; e < 4; e++) for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4, [a, b]: [[number, number], [number, number]] = e === 0 ? [[t, 0.07], [t, -0.05]] : e === 1 ? [[t, 0.93], [t, 1.05]] : e === 2 ? [[0.07, t], [-0.05, t]] : [[0.93, t], [1.05, t]]; limb(p, [at(...a, 0.32), at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.42), at(...b, 0.12)], [0.3, 1, 0.2], () => [0.24, 0.24], () => [tint("#d9cba6"), 0], 5, 5); }
  });
  return rig(g, (x, y, z) => {
    const l = legOf(z), i = l.s > 0 ? 1 : 3, k = step01(-1, 10, dotAt(x, y, z, l.a, l.t)) * (0.35 + 0.65 * Math.max(step01(0.5, 3.5, Math.abs(z - HIP[2])), step01(8, 14, dotAt(x, y, z, l.a, l.t)))), w = step01(-5, 5, dotAt(x, y, z, l.b, l.half)) * step01(8, 14, dotAt(x, y, z, l.a, l.t) + Math.max(0, dotAt(x, y, z, l.b, l.u)));
    return [[0, (1 - k) * (1 - w)], [i, k * (1 - w)], [i + 1, w]];
  });
}

/* ---------------------------------- boots -------------------------------- */

const upperBoot: Field = (x, y, z) => {
  const a = melt(bar(x, y, z, [0.3, 5.8, 0], [-0.3, -2.4, 0], 5.35, 4.4), bar(x, y, z, [-1.7, -4.9, 0], [-1.4, -5.6, 0], 4.15, 4.2), 2.0);
  let d = melt(a, bar(x, y, z, [0.6, -3.0, 0], [7.0, -5.6, 0], 4.0, 3.2), 2.4);
  const ex = (x - 8.3) / 5.4, ey = (y + 6.1) / (y > -6.1 ? 3.5 : 3), ez = z / 4.75, r = Math.hypot(ex, ey, ez); d = melt(d, (r - 1) * 3.6, 1.8);
  // Creases where his toes bend, wrinkles round the ankle, the edge of the toecap and of the heel piece.
  const crease = 0.24 * Math.exp(-(((x - 4.6) / 1.9) ** 2)) * step01(-7, -4, y) * Math.sin(x * 3.0 + 0.5 * Math.cos(z * 0.6)) + 0.26 * Math.exp(-(((y + 0.8) / 2.4) ** 2)) * Math.sin(y * 2.3 + 0.8 * Math.sin(z * 0.5 + x * 0.2)), cap = 0.22 * step01(7.1, 7.5, x - 0.05 * z * z * -1), heel = 0.20 * step01(-0.6, -1.0, x + 0.25 * (y + 7)) * step01(-1.2, -1.8, y);
  d -= crease + cap + heel + 0.4 * (soft(x * 0.5, y * 0.5, z * 0.5) - 0.5);
  d = melt(d, band(x, y, z, [0.35, 0, 0], [0, 1, 0], 4.7, 6.9, 5.95, 0.95), 0.5);                                              // a padded collar
  return Math.max(d, -7.9 - y, y - 7.0);
};
/** A laced leather boot, its ankle at the origin, its sole 9.2 below. */
export function boot(): BufferGeometry {
  return solid((p) => {
    const L = tint("#6a4327"), D = tint("#26160d"), S = tint("#a87a4c"), R = tint("#2b2320");
    mold(p, upperBoot, [-8.5, -8.6, -7], [15, 8, 7], 0.80, (q, n, open) => {
      const a = rough(q[0] * 0.35, q[1] * 0.35, q[2] * 0.35 + 5), b = grit(q[0] * 1.8, q[1] * 1.8, q[2] * 1.8), scuff = step01(9.5, 12.5, q[0]) * step01(-7.5, -5, q[1]) * 0.55 + step01(0.62, 0.8, a) * 0.35, tongue = step01(0.55, 0.8, n[0]) * step01(2.6, 1.8, Math.abs(q[2])) * step01(-4.8, -4.0, q[1]) * step01(6.4, 5.8, q[0]);
      let c = mix(mix(mix(L, D, step01(0.58, 0.28, a) * 0.55 + 0.2 * b), S, scuff), D, tongue * 0.45 + step01(-6.4, -7.6, q[1]) * 0.45); if (n[1] > 0.8 && q[1] > 6) c = mix(c, INNER, 0.7);
      return mix(c, INNER, (1 - open) * 0.7);
    }, 1.0);
    // The sole: a welt with its stitches, a tread, and a heel.
    const edge = (a: number, out: number): V3 => { const x = 3.45 + (10.1 + out * 0.6) * Math.cos(a), k = Math.sin(a), w = 4.35 + out + 0.75 * Math.exp(-(((x - 8.3) / 4) ** 2)) - 0.75 * Math.exp(-(((x - 1.8) / 2.8) ** 2)); return [x, 0, w * Math.sign(k) * Math.abs(k) ** 0.66]; };
    const slab = (y0: number, y1: number, out: number, hue: V3, from: number, to: number, thread = false): void => { p.surf(8, 48, (u, v) => { const a = v * TAU, e = edge(a, out), k = [0, 0.55, 0.97, 1, 1, 1, 0.97, 0.55, 0][Math.round(u * 8)]!, y = [y0, y0, y0, y0 + 0.12, (y0 + y1) / 2, y1 - 0.12, y1, y1, y1][Math.round(u * 8)]!, x = Math.max(from, Math.min(to, 3.45 + (e[0] - 3.45) * k)), dash = thread && k === 0.97 && y === y1 && Math.round(v * 48) % 2 > 0; return { p: [x, y, e[2] * k], c: dye(mix(dash ? mix(hue, THREAD, 0.45) : hue, INNER, 0.25 * grit(x * 1.4, y * 3, e[2]))) }; }); };
    slab(-7.95, -7.25, 0.95, mix(S, L, 0.35), -20, 20, true); slab(-8.75, -7.9, 0.72, R, -20, 20); slab(-9.25, -8.6, 0.62, R, -20, 0.2); slab(-9.25, -8.6, 0.62, R, 4.6, 20);
    // Laces: crossed over the tongue through brass eyelets, then a bow.
    const lace = tint("#c2a672"), way = [[6.2, -3.7], [5.6, -2.3], [5.2, -0.6], [5.1, 1.2], [5.4, 3.0]] as const, hole = (i: number, s: number, o: number): V3 => onto(upperBoot, [way[i]![0], way[i]![1], s * 2.3], o).p, over = (i: number, j: number): V3 => onto(upperBoot, [(way[i]![0] + way[j]![0]) / 2 + 2, (way[i]![1] + way[j]![1]) / 2 + 0.6, 0], 0.42).p;
    const cord = (pts: V3[], r = 0.20): void => limb(p, pts, [0.3, 0.2, 1], () => [r, r], (t) => [mix(lace, D, 0.4 * step01(0.2, 1, Math.sin(t * 46))), 0], 10, 5);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { p.ball(hole(i, s, 0.05), [0.45, 0.45, 0.45], (e) => dye(tint("#c99a3e"), 0.75 + 0.35 * e), 0, {}, 7); if (i < 4) cord([hole(i, s, 0.25), over(i, i + 1), hole(i + 1, -s, 0.25)]); }
    const knot = onto(upperBoot, [7, 3.2, 0], 0.5).p; cord([hole(4, -1, 0.25), knot, hole(4, 1, 0.25)]); p.ball(knot, [0.42, 0.42, 0.48], dye(lace, 0.85), 0, {}, 8);
    for (const s of [-1, 1]) { cord([knot, [knot[0] + 0.8, knot[1] + 0.3, s * 1.2], [knot[0] + 0.4, knot[1] - 0.9, s * 2.4], [knot[0] + 0.5, knot[1] - 1.0, s * 1.2], knot], 0.17); cord([knot, [knot[0] + 0.9, knot[1] - 1.1, s * 0.7], [knot[0] + 0.9, knot[1] - 2.8, s * 1.3]], 0.17); }
    limb(p, [[-5.6, 4.2, 0], [-6.9, 6.8, 0], [-6.3, 8.0, 0], [-5.3, 6.4, 0]], [0, 0, 1], () => [0.25, 1.0], (t, a, q) => [mix(L, D, 0.3 + 0.3 * grit(q[0] * 2, q[1] * 2, q[2] * 2)), 0], 16, 8);       // a loop to pull it on by
  });
}
