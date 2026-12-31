import { BufferGeometry, Float32BufferAttribute, Group, Matrix4, Mesh, Vector3 } from "three";
import { Parts, curve, rnd } from "./fishkit";
import { TAU, along, bristle, dye, grit, limb, mix, rough, step01, tint } from "./fish/build";
import type { V3 } from "./fish/build";
import { sceneMaterial } from "./materials";
import type { ManPose } from "./man-pose";

/* ------------------------------ FISHERMAN --------------------------------
   An old man on a wooden crate, built from solid pieces and moved by his
   joints. World units, his boots at y = 0, facing +x with his right side to
   the viewer. Arms and legs are two bones each, bent to reach a point; how he
   sits and where he reaches is worked out in man-pose.ts.                   */

/* ------------------------------ working clay ----------------------------- */

type Row = [y: number, cx: number, cz: number, rx: number, rz: number];
type Skin = (q: V3, a: number, t: number) => [V3, number];
const P2 = Math.PI / 2;

/** A body through rounded cross-sections stacked in y. `skin` gives the colour and how much it bulges, by the spot, the angle (0 in front, a quarter turn on the viewer's side) and the height 0 to 1. */
function stack(p: Parts, rows: Row[], skin: Skin, n = 40, m = 48, caps = true, square = 1): void {
  p.surf(n, m, (u, v) => {
    const t = 0.002 + u * 0.996, a = v * TAU, C = along(rows.map((r) => [r[0], r[1], r[2]] as V3), t), S = along(rows.map((r) => [r[3], r[4], 0] as V3), t);
    const end = caps ? Math.sqrt(Math.max(0.0004, 1 - Math.max(0, (0.05 - t) / 0.05) ** 2 - Math.max(0, (t - 0.95) / 0.05) ** 2)) : 1, c = Math.cos(a), s = Math.sin(a), f = (k: number): number => Math.sign(k) * Math.abs(k) ** square;
    const q: V3 = [C[1] + S[0] * f(c) * end, C[0], C[2] + S[1] * f(s) * end], [hue, b] = skin(q, a, t);
    return { p: [q[0] + c * b * end, q[1], q[2] + s * b * end], c: dye(hue) };
  });
}

/** A plank or box with grain along its longest side and worn edges. */
function plank(p: Parts, at: V3, s: V3, hue: V3, seed: number, grain = 1): void {
  const long = s[0] >= s[1] && s[0] >= s[2] ? 0 : s[1] >= s[2] ? 1 : 2, dark = mix(hue, [0.10, 0.06, 0.04], 0.55), pale = mix(hue, [0.86, 0.72, 0.52], 0.45);
  for (const k of [0, 1, 2]) for (const side of [-1, 1]) {
    const i = (k + 1) % 3, j = (k + 2) % 3, n: V3 = [0, 0, 0]; n[k] = side;
    const ni = i === long ? 9 : 3, nj = j === long ? 9 : 3, o = p.pos.length / 3;
    for (let x = 0; x <= ni; x++) for (let y = 0; y <= nj; y++) {
      const e: V3 = [0, 0, 0]; e[k] = side; e[i] = x / ni * 2 - 1; e[j] = y / nj * 2 - 1;
      const q = e.map((v, d) => at[d]! + v * s[d]! / 2) as V3, g = q.map((v, d) => v * (d === long ? 0.10 : 0.95) + seed * 3.7) as V3, ring = rough(g[0], g[1], g[2]);
      const rim = Math.max(Math.abs(e[i]), Math.abs(e[j])) > 0.99 ? 0.35 : 0, c = mix(mix(hue, dark, step01(0.40, 0.75, ring) * 0.85 * grain), pale, rim + step01(0.62, 0.85, grit(q[0] * 0.8, q[1] * 0.8, q[2] * 0.8 + seed)) * 0.25);
      p.pos.push(...q); p.nor.push(...n); p.col.push(...c); p.sway.push(0, 0, 0, 0);
    }
    for (let x = 0; x < ni; x++) for (let y = 0; y < nj; y++) { const a = o + x * (nj + 1) + y, b = a + nj + 1; p.idx.push(...(side > 0 ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b])); }
  }
}

function solid(make: (p: Parts) => void): BufferGeometry {
  const p = new Parts(); make(p);
  const g = new BufferGeometry(), flat = (a: number[], n: number): Float32BufferAttribute => new Float32BufferAttribute(a, n);
  // Turn every face outward, the way its normals point.
  const { pos: P, nor: N, idx } = p;
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i]! * 3, idx[i + 1]! * 3, idx[i + 2]! * 3], u = [0, 1, 2].map((k) => P[b + k]! - P[a + k]!), v = [0, 1, 2].map((k) => P[c + k]! - P[a + k]!);
    const x = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
    if (x[0]! * (N[a]! + N[b]! + N[c]!) + x[1]! * (N[a + 1]! + N[b + 1]! + N[c + 1]!) + x[2]! * (N[a + 2]! + N[b + 2]! + N[c + 2]!) < 0) { const t = idx[i + 1]!; idx[i + 1] = idx[i + 2]!; idx[i + 2] = t; }
  }
  g.setAttribute("position", flat(P, 3)); g.setAttribute("normal", flat(N, 3)); g.setAttribute("color", flat(p.col.map((c) => c ** 2.2), 3)); g.setIndex(idx);
  return g;
}

/* ------------------------------- his looks ------------------------------- */

const SKIN = tint("#e6ad87"), RED = tint("#d67a5e"), SHADE = tint("#a96a4b"), PALE = tint("#f6d0ae"), HAIR = tint("#efebe2"), GREY = tint("#aaa59c"), WHITE = tint("#f7f4ec"), INK = tint("#17130f");
const INNER: V3 = [0.06, 0.05, 0.07];

/** Weathered skin: ruddy patches, pale lumps, fine creases. */
const flesh = (q: V3, ruddy = 0.3, seed = 0): V3 => { const a = rough(q[0] * 0.42 + seed, q[1] * 0.42, q[2] * 0.42), b = grit(q[0] * 2.1, q[1] * 2.1 + seed, q[2] * 2.1); return mix(mix(mix(SKIN, RED, ruddy * step01(0.35, 0.75, a)), PALE, step01(0.58, 0.8, 1 - a) * 0.35), SHADE, step01(0.62, 0.9, b) * 0.28); };

interface Coat { a: string; b: string; trim: string; btn: string; plaid?: [string, string]; soft?: number }
const COATS: Record<string, Coat> = {
  check: { a: "#3f78b4", b: "#1f4574", trim: "#c0432c", btn: "#e6c35a", plaid: ["#24497a", "#8db4dc"] },
  green: { a: "#4c7a45", b: "#294a2c", trim: "#24402a", btn: "#caa25a" },
  orange: { a: "#e07c22", b: "#a14e12", trim: "#f0d9a4", btn: "#f3e3b4" },
  red: { a: "#b92f28", b: "#741a1a", trim: "#efe7d6", btn: "#e9b93c" },
  royal: { a: "#6a3aa4", b: "#3b1c69", trim: "#e2b03a", btn: "#ffd75a" }
};

/** Cloth: folds that catch dirt, a visible weave, and the check if it has one. `u` runs along the cloth and `w` round it, in units. */
function cloth(k: Coat, q: V3, u: number, w: number, seed = 0): { c: V3; fold: number } {
  const fold = rough(q[0] * 0.13 + seed, q[1] * 0.17, q[2] * 0.13), fine = grit(q[0] * 1.6 + seed, q[1] * 1.6, q[2] * 1.6);
  let c = mix(tint(k.a), tint(k.b), step01(0.62, 0.30, fold) * 0.75 + fine * 0.12);
  if (k.plaid) { const band = (x: number, at: number, wide: number): number => { const d = Math.abs((((x / 6.4 + at) % 1) + 1) % 1 - 0.5) * 6.4; return step01(wide + 0.35, wide - 0.1, d); }, D = tint(k.plaid[0]), L = tint(k.plaid[1]); c = mix(c, D, (band(u, 0, 1.0) + band(w, 0, 1.0)) * 0.42); c = mix(c, L, (band(u, 0.5, 0.18) + band(w, 0.5, 0.18)) * 0.62); }
  return { c, fold };
}

/* ---------------------------------- body --------------------------------- */

// Joints, from his boots. The hip carries the back, the neck carries the head.
export const HIP: V3 = [-5, 31, -4], NECK: V3 = [2.5, 39.5, 0], SHOULDER: V3 = [0.5, 34, 13.2];
const UPPER = 21, FORE = 20, THIGH = 23.5, SHIN = 24;
export const REACH = UPPER + FORE;

function torso(look: string): BufferGeometry {
  const k = COATS[look]!, shirt = !!k.plaid;
  return solid((p) => {
    const rows: Row[] = shirt ? [[-3, 0.2, 0, 8.6, 10.2], [1.5, 0.5, 0, 11.4, 13.0], [8, 1.9, 0, 12.5, 13.4], [17, 0.8, 0, 11.5, 13.6], [26, -0.8, 0, 10.0, 14.0], [32.5, -0.8, 0, 8.4, 13.2], [37, 0.4, 0, 6.2, 8.6], [41, 1.6, 0, 4.9, 5.2]]
      : [[-9, 0, 0, 13.6, 15.4], [-3, 0.6, 0, 13.2, 15.0], [7, 1.8, 0, 13.1, 14.4], [18, 0.6, 0, 12.4, 14.8], [27, -0.8, 0, 11.2, 15.3], [34, -0.6, 0, 9.2, 14.2], [38.5, 0.6, 0, 6.8, 9.0], [42, 1.4, 0, 5.6, 6.2]];
    stack(p, rows, (q, a) => {
      const { c, fold } = cloth(k, q, q[1], a * 13), front = Math.cos(a), under = step01(24, 34, q[1]) * step01(0.75, 0.98, Math.abs(Math.sin(a)));
      const pinch = Math.sin(q[1] * 0.75 + 3 * fold + Math.abs(a - Math.PI) * 1.4) * step01(14, 2, q[1]) * 0.55;       // cloth bunches over the belt
      let hue = mix(c, INNER, under * 0.35 + step01(4, -5, q[1]) * 0.18 + step01(0.1, -0.7, pinch) * 0.22);
      hue = mix(hue, INNER, step01(33, 40, q[1]) * step01(0.1, 0.9, front) * 0.45);                                      // in the beard's shade
      if (Math.abs(a > Math.PI ? a - TAU : a) < 0.085 && !shirt) hue = mix(hue, tint(k.b), 0.7);
      return [hue, (fold - 0.5) * 1.5 + pinch];
    }, 48, 60);
    const face = (y: number, a: number, out = 0): V3 => { const i = Math.max(0, rows.findIndex((r) => r[0] > y) - 1), r = rows[i]!, s = rows[i + 1]!, t = (y - r[0]) / (s[0] - r[0]), g = (n: 1 | 3 | 4): number => r[n] + (s[n] - r[n]) * t; return [g(1) + (g(3) + out) * Math.cos(a), y, (g(4) + out) * Math.sin(a)]; };
    const button = (y: number, a: number): void => { const c = face(y, a, 0.5); p.ball(c, [0.7, 1.15, 1.15], (e) => dye(tint(k.btn), 0.75 + 0.35 * e), 0, {}, 10); };
    if (shirt) {
      // Red braces over the shoulders, a leather belt, a row of buttons and a soft collar.
      const strap = tint(k.trim);
      for (const s of [-1, 1]) {
        const A = 0.62 * s, line = [face(1, A, 0.7), face(10, A * 1.02, 0.8), face(20, A * 1.05, 0.9), face(29, A * 1.15, 0.9), [1.5, 37.6, s * 8.8], [-5.5, 36.5, s * 9.2], face(28, Math.PI - A, 0.8), face(14, Math.PI - A * 0.6, 0.8), face(1, Math.PI - A * 0.5, 0.7)] as V3[];
        limb(p, line, [0, 0.2, 1], () => [0.55, 1.7], (t, a, q) => [mix(strap, INNER, 0.18 + 0.30 * grit(q[0] * 2, q[1] * 2, q[2] * 2) - 0.12 * Math.cos(a)), 0], 70, 8);
        const c = face(2.2, A, 1.3); p.ball(c, [0.6, 1.9, 1.7], dye(tint(k.btn), 0.9), 0, {}, 10);
      }
      for (const y of [7, 14, 21, 28]) button(y, 0.02);
    } else {
      for (const y of [-3, 6, 15, 24]) { button(y, 0.24); button(y, -0.24); }
      // A turned-down collar, and flapped pockets.
      limb(p, [[-6.5, 38.5, 0], [-5.0, 39.5, 7.0], [2.5, 38.2, 8.2], [8.6, 34.4, 4.6], [9.8, 31.2, 1.6]], [0.2, 1, 0.3], (t) => [2.7 - 1.2 * t, 0.9], (t, a, q) => [mix(mix(tint(k.trim), tint(k.b), 0.15), INNER, 0.30 * grit(q[0], q[1], q[2])), 0], 26, 12);
      limb(p, [[-6.5, 38.5, 0], [-5.0, 39.5, -7.0], [2.5, 38.2, -8.2], [8.6, 34.4, -4.6], [9.8, 31.2, -1.6]], [0.2, 1, -0.3], (t) => [2.7 - 1.2 * t, 0.9], (t, a, q) => [mix(mix(tint(k.trim), tint(k.b), 0.15), INNER, 0.30 * grit(q[0], q[1], q[2])), 0], 26, 12);
      for (const s of [-1, 1]) limb(p, [face(5, 0.62 * s, 0.6), face(4.2, 0.95 * s, 0.8), face(5, 1.3 * s, 0.6)], [0, 1, 0], () => [0.5, 1.8], (t, a, q) => [mix(tint(k.b), INNER, 0.2 * grit(q[0], q[1], q[2])), 0], 14, 8);
    }
    // The open neck: a scarf of shadow, then the shirt under a coat.
    if (!shirt) stack(p, [[36, 2.6, 0, 6.2, 5.6], [41, 2.4, 0, 5.4, 5.2], [43, 2.2, 0, 4.9, 4.8]], (q) => [mix(tint("#e8e0cf"), INNER, 0.25 + 0.3 * grit(q[0], q[1] * 3, q[2])), 0], 8, 26);
    else for (const s of [-1, 1]) limb(p, [[-4.8, 39.4, s * 1], [-2.6, 40.6, s * 5.0], [3.0, 39.4, s * 5.4], [7.6, 35.6, s * 2.6]], [0.1, 1, s * 0.5], (t) => [2.0 - 0.7 * t, 0.7], (t, a, q) => [mix(cloth(k, q, q[1], q[0]).c, INNER, 0.10), 0], 20, 10);
  });
}

function belt(): BufferGeometry {
  return solid((p) => {
    // The seat of his trousers and his belt: they stay down when he leans.
    const T = tint("#7b6242"), D = tint("#3f3122");
    stack(p, [[-8, -1, 0, 11.6, 14.0], [-3, -0.4, 0, 12.4, 14.4], [2.6, 0.2, 0, 12.2, 14.2]], (q) => { const f = rough(q[0] * 0.2, q[1] * 0.3, q[2] * 0.2); return [mix(T, D, step01(0.6, 0.3, f) * 0.7), (f - 0.5) * 0.8]; }, 14, 52);
    stack(p, [[0.2, 0.2, 0, 12.8, 14.8], [3.4, 0.2, 0, 12.9, 14.8]], (q) => [mix(tint("#4a2d1a"), INNER, 0.45 * grit(q[0] * 1.2, q[1] * 2, q[2] * 1.2)), 0], 5, 52);
    p.ball([13.0, 1.8, 0], [0.7, 2.2, 2.5], (e) => dye(tint("#d9b04c"), 0.7 + 0.5 * e), 0, {}, 12); p.ball([13.5, 1.8, 0], [0.5, 1.2, 1.5], "#3a2416", 0, {}, 10);
  });
}

/* ---------------------------------- head --------------------------------- */

const SKULL: V3 = [8.9, 10.6, 8.1], MID: V3 = [2.2, 12.4, 0], EYE: V3 = [7.6, 13.0, 3.3];
// His nose from its root down to his lip, read upwards: how far it stands out, and half its width.
const NOSE: Row4[] = [[7.9, 0, 1.6, 0], [8.35, 0.7, 1.75, 0], [8.8, 2.55, 1.88, 0], [9.5, 3.35, 1.95, 0], [10.3, 3.25, 1.80, 0], [11.2, 2.40, 1.35, 0], [12.4, 1.55, 1.05, 0], [13.6, 0.95, 1.0, 0], [14.8, 0.30, 1.2, 0], [15.8, 0, 1.4, 0]];
type Row4 = [number, number, number, number];
const NOSTRIL = (Y: number, Z: number): number => Math.exp(-(((Y - 8.62) / 0.24) ** 2) - (((Math.abs(Z) - 0.98) / 0.44) ** 2));
/** How deep the creases of his face are at a spot: the fold beside his mouth, lines on his brow and between his eyes, and crow's feet. */
function crease(Y: number, Z: number): number {
  const z = Math.abs(Z), t = Math.min(1, Math.max(0, (9.9 - Y) / 3.2)), fold = Math.exp(-(((z - 3.0 - 2.0 * t) / 0.26) ** 2)) * step01(10.2, 9.6, Y);
  let b = 0; for (let k = 0; k < 3; k++) b += Math.exp(-(((Y - 17.1 - k * 1.15 - 0.22 * Math.sin(Z * 0.8 + k * 2) + 0.018 * Z * Z) / 0.17) ** 2)) * step01(6.2 - k * 0.4, 4.4 - k * 0.4, z);
  const frown = Math.exp(-(((z - 0.62 - 0.10 * (Y - 15)) / 0.16) ** 2)) * step01(14.3, 14.9, Y) * step01(16.6, 15.8, Y);
  let feet = 0; for (let k = -1; k <= 1; k++) feet += Math.exp(-(((Y - 12.9 - k * (0.25 + 0.42 * (z - 5.6))) / 0.13) ** 2)) * step01(5.5, 5.9, z) * step01(7.3, 6.5, z);
  const bag = Math.exp(-(((Y - 11.15 - 0.13 * (z - 3.3) ** 2) / 0.17) ** 2)) * step01(1.5, 2.1, z) * step01(5.4, 4.7, z);
  return 0.9 * fold + 0.65 * b + 0.8 * frown + 0.6 * feet + 0.7 * bag;
}
/** A spot on his head, by its height e (-1 to 1) and angle round it (0 in front): one skin over brow, sockets, cheeks and nose. */
function bone(e: number, a: number, out = 0): { q: V3; Y: number; Z: number; f: number; nose: number } {
  const r = Math.sqrt(Math.max(0, 1 - e * e)), x = r * Math.cos(a), z = r * Math.sin(a), Y = MID[1] + SKULL[1] * e, Z = SKULL[2] * z, f = step01(0.05, 0.40, x), n = Math.abs(Z);
  const g = (y0: number, z0: number, wy: number, wz: number): number => Math.exp(-(((Y - y0) / wy) ** 2) - (((n - z0) / wz) ** 2)) * f;
  const d = 0.85 * g(15.5, 3.2, 1.05, 2.3) + 0.35 * g(15.7, 0, 1.2, 1.3) - 1.30 * g(13.1, 3.3, 1.35, 1.75) + 1.05 * g(10.2, 5.0, 1.55, 1.8) - 0.55 * g(14.5, 7.4, 2.6, 1.1) + 0.30 * g(11.7, 3.3, 0.5, 1.7) - 0.22 * crease(Y, Z) * f;
  const [, h, w] = curve(NOSE, Math.min(15.8, Math.max(7.9, Y))), tip = step01(11.6, 9.8, Y), body = h * Math.exp(-((n / w) ** (2 + 1.3 * tip)));
  const wing = 1.75 * Math.exp(-(((Y - 9.15) / 0.78) ** 2) - (((n - 2.25) / 0.72) ** 2)), groove = 0.55 * Math.exp(-(((Math.hypot((n - 2.4) * 1.05, Y - 9.0) - 1.12) / 0.20) ** 2)) * step01(8.7, 9.3, Y);
  const nose = Math.max(0, Math.hypot(body, wing) - groove * Math.min(1, body + wing) - 0.75 * NOSTRIL(Y, Z)) * f;
  return { q: [MID[0] + (SKULL[0] + d + out) * x + nose, MID[1] + (SKULL[1] + out) * e - 0.05 * nose * step01(11, 9, Y), MID[2] + (SKULL[2] + d * 0.5 + out) * z], Y, Z, f, nose };
}
/** Evenly spaced stops through the given [value, how many steps to it] marks: finer where there is more to see. */
const stops = (from: number, ...to: [number, number][]): number[] => { const o = [from]; for (const [v, n] of to) { const a = o[o.length - 1]!; for (let i = 1; i <= n; i++) o.push(a + (v - a) * i / n); } return o; };

function skull(): BufferGeometry {
  return solid((p) => {
    const es = stops(0.9998, [0.72, 7], [0.42, 9], [-0.42, 50], [-0.75, 7], [-0.9998, 4]), as = stops(-Math.PI, [-1.8, 12], [-0.85, 18], [0.85, 54], [1.8, 18], [Math.PI, 12]), n = es.length - 1, m = as.length - 1;
    p.surf(n, m, (u, v) => {
      const e = es[Math.round(u * n)]!, a = as[Math.round(v * m)]!, { q, Y, Z, f, nose } = bone(e, a), z = Math.abs(Z), front = Math.cos(a) * Math.sqrt(1 - e * e), near = (y0: number, z0: number, wy: number, wz: number): number => Math.exp(-(((Y - y0) / wy) ** 2) - (((z - z0) / wz) ** 2)) * f;
      const vein = step01(0.60, 0.74, grit(q[0] * 2.4, q[1] * 2.4, q[2] * 2.4 + 9)), blush = near(10.3, 4.9, 1.5, 1.8);
      let c = mix(SKIN, PALE, 0.30 * step01(0.45, 0.8, rough(q[0] * 0.3, q[1] * 0.3, q[2] * 0.3 + 4)) + 0.25 * near(16.5, 0, 2.5, 4));
      c = mix(c, RED, 0.62 * blush + 0.50 * step01(1.4, 3.4, nose) * step01(11.8, 9.8, Y) + 0.16 * step01(0.4, 2, nose) + 0.18 * vein * (blush + step01(1.5, 3, nose)));
      c = mix(c, SHADE, 0.16 * near(13.4, 3.3, 1.3, 2.2) + 0.55 * Math.min(1, crease(Y, Z)) * f + 0.35 * near(8.7, 2.9, 0.6, 0.35) + 0.10 * grit(q[0] * 3, q[1] * 3, q[2] * 3));
      c = mix(c, tint("#4a1f18"), Math.min(1, 1.25 * NOSTRIL(Y, Z)) * f);
      // Short grey hair at the back and sides, combed down.
      const line = front + 0.30 * Math.max(0, -e) + 0.06 * (rough(q[0] * 0.5, q[1] * 0.35, q[2] * 0.5) - 0.5), hair = step01(0.32, 0.02, line) * step01(-0.75, -0.6, e), s = grit(a * 30 + e * 3, e * 4, 1);
      return { p: bone(e, a, hair * (0.75 + 0.35 * s)).q, c: dye(mix(c, mix(GREY, WHITE, 0.10 + 0.95 * s), step01(0.15, 0.7, hair))) };
    });
    limb(p, [[-1.6, -2, 0], [-0.4, 4, 0], [1.0, 9, 0]], [0, 0, 1], () => [5.0, 4.9], (t, a, q) => [mix(flesh(q, 0.5), SHADE, 0.35), 0.2 * Math.sin(q[1] * 2.2)], 12, 24);
    const r = rnd(29); for (let i = 0; i < 620; i++) { const e = 0.50 - 0.75 * r(), a = (1.24 + 0.36 * r() - 0.35 * e * e + 0.10 * e) * (i & 1 ? 1 : -1), { q } = bone(e, a, 0.45 + 0.35 * r()); bristle(p, q, [-0.12 - 0.25 * r(), -0.95, Math.sign(a) * 0.10], 1.8 + 1.2 * r(), 0.20, mix(GREY, WHITE, 0.15 + 0.85 * r()), 0.05); }
    // Ears: a rolled rim, the ridge inside it, a deep bowl and a soft lobe, standing a little away from his head.
    for (const s of [-1, 1]) p.surf(26, 34, (u, v) => {
      const b = v * TAU, up = Math.sin(b), fw = Math.cos(b), k = Math.min(1, u / 0.84), over = Math.max(0, (u - 0.84) / 0.16), wide = up > 0 ? 1.95 : 1.95 - 0.75 * up * up, tall = up > 0 ? 2.75 : 3.15;
      const x = k * wide * fw * (1 - 0.18 * over), y = k * tall * up * (1 - 0.10 * over), lobe = step01(-0.45, -0.85, up), back = step01(0.75, 0.1, fw);
      const rim = 0.62 * Math.exp(-(((k - 0.92) / 0.10) ** 2)) * (1 - 0.6 * lobe), ridge = 0.42 * Math.exp(-(((k - 0.60) / 0.12) ** 2)) * back * (1 - lobe), bowl = 0.95 * Math.exp(-((Math.hypot(x - 0.25, y + 0.25) / 0.95) ** 2)), flap = 0.55 * Math.exp(-((Math.hypot(x - 1.35, y + 0.35) / 0.42) ** 2));
      const out = 0.75 + rim + ridge - bowl + flap - 0.38 * x - 1.5 * over ** 1.5, tilt = -0.22;
      return { p: [0.9 + x * Math.cos(tilt) + y * Math.sin(tilt), 11.9 - x * Math.sin(tilt) + y * Math.cos(tilt), s * (8.15 + out)], c: dye(mix(mix(SKIN, RED, 0.35 + 0.35 * step01(0.7, 1, k)), SHADE, Math.min(1, 0.95 * bowl + 0.45 * Math.exp(-(((k - 0.76) / 0.08) ** 2)) * (1 - lobe)))) };
    });
  });
}

/** Where his beard's surface is: u runs from the cheek down to its tip, a from one ear (-) to the other. */
const chin = (u: number, a: number, puff: number): V3 => {
  const c = Math.cos(a), side = step01(0.3, 1, Math.abs(a) / 1.85), mid = step01(0.55, 0.05, Math.abs(a) / 1.85), top = 7.7 + 3.6 * side - 3.3 * mid, low = -6.2 + 10.6 * side ** 1.5, w = 7.6 * (1 - 0.12 * u - 0.60 * u ** 2.6) + puff;
  return [1.6 + w * c + 1.9 * u * step01(-0.2, 0.8, c), top + (low - top) * Math.sin(u * P2), w * Math.sin(a)];
};
/** A full grey beard: a combed mass, with loose hairs along its edges. */
function beard(): BufferGeometry {
  return solid((p) => {
    const r = rnd(41);
    p.surf(38, 96, (u, v) => {
      const a = (v - 0.5) * 3.7, side = step01(0.3, 1, Math.abs(a) / 1.85);
      const wander = a + 0.10 * Math.sin(u * 5 + a * 3) + 0.16 * (grit(a * 3, u * 3, 4) - 0.5), lock = Math.sin(wander * 13 + 2.2 * grit(a * 2, u * 1.6, 9)), hair = grit(wander * 46, u * 5, 3), edge = Math.sin(Math.min(1, u * 4) * P2);
      const q = chin(u, a, (0.1 + 2.0 * edge * (1 - 0.35 * side) + 0.55 * lock * u + 0.5 * (hair - 0.5) * edge) * (1 - 0.8 * u ** 5));
      return { p: [q[0], q[1] - 0.7 * u * lock, q[2]], c: dye(mix(mix(HAIR, GREY, step01(0.55, 0.2, hair) * 0.65 + step01(0.1, -0.9, lock) * 0.45 * u + 0.12 * u), WHITE, step01(0.5, 0.85, hair) * step01(-0.4, 0.6, lock) * 0.8)) };
    });
    // Loose hairs over its lower half, lying along it, and short ones where it starts on his cheeks.
    const strand = (a: number, u: number, puff: number, long: number, wide: number): void => { const k = 0.55 - 0.5 * u; bristle(p, chin(u, a, puff), [Math.cos(a) * k, -0.9, Math.sin(a) * k + (r() - 0.5) * 0.3], long, wide, mix(GREY, WHITE, 0.25 + 0.75 * r()), 0.03); };
    for (let i = 0; i < 420; i++) { const u = 0.35 + 0.63 * Math.sqrt(r()); strand((r() - 0.5) * 3.0, u, 1.9 * (1 - 0.8 * u ** 5), 1.6 + r() * 1.4, 0.34); }
    for (let i = 0; i < 300; i++) { const a = (0.44 + 1.2 * r()) * (i & 1 ? 1 : -1), q = chin(0, a, 0.55 + 0.4 * r()); bristle(p, [q[0], q[1] + 0.35 + 0.5 * r(), q[2]], [Math.cos(a) * 0.35, -0.9, Math.sin(a) * 0.35], 1.3 + r() * 0.8, 0.26, mix(GREY, WHITE, 0.2 + 0.8 * r()), 0.02); }
  });
}
/** A bushy moustache, combed out from under his nose and down past his mouth. */
function moustache(): BufferGeometry {
  return solid((p) => {
    const r = rnd(19);
    for (const s of [-1, 1]) {
      const way: V3[] = [[10.9, 8.05, s * 0.1], [11.3, 7.65, s * 1.5], [10.6, 6.7, s * 3.7], [8.9, 5.0, s * 5.7], [7.9, 3.6, s * 6.5]], thick = (t: number): [number, number] => [1.30 * (1 - 0.75 * t ** 1.5), 1.05 * (1 - 0.70 * t ** 1.5)];
      limb(p, way, [0.6, 0.8, 0], thick, (t, a) => { const k = 2 * grit(a * 6 + t * 3, t * 3, 5) - 1; return [mix(mix(HAIR, GREY, step01(0.1, -0.6, k) * 0.6), WHITE, step01(0, 0.7, k) * 0.7), 0.22 * k]; }, 20, 28);
      for (let i = 0; i < 230; i++) {
        const t = 0.02 + 0.86 * r(), q = along(way, t), n = along(way, Math.min(1, t + 0.12)), d: V3 = [n[0] - q[0], n[1] - q[1], n[2] - q[2]], l = Math.hypot(...d) || 1, a = -0.5 + 2.6 * r(), w = thick(t)[0] * 0.98;
        bristle(p, [q[0] + w * Math.cos(a - 0.6), q[1] + w * Math.sin(a - 0.6), q[2]], [d[0] / l + 0.10, d[1] / l - 0.35 * r(), d[2] / l], 1.3 + 1.1 * r(), 0.30, mix(GREY, WHITE, 0.25 + 0.75 * r()), 0.10);
      }
    }
  });
}
/** His lips round a dark mouth, with his upper teeth. It is squashed flat when shut. */
function mouthPiece(): BufferGeometry {
  return solid((p) => {
    const grin = (z: number): number => 0.075 * z * z, LIP = mix(tint("#b9654f"), SKIN, 0.30);
    p.surf(8, 26, (u, v) => { const a = v * TAU, z = 2.05 * u * Math.sin(a), y = 1.15 * u * Math.cos(a); return { p: [-0.55 + 0.5 * u - 0.09 * z * z, y + grin(z), z], c: dye(mix(tint("#2a0c0c"), tint("#6d2a26"), step01(-0.2, -1, y))) }; });
    p.surf(40, 10, (u, v) => { const a = u * TAU, b = v * TAU, z = (2.05 + 0.26 * Math.cos(b)) * Math.sin(a), low = Math.cos(a) < 0 ? 1.0 : 0.7, y = (1.2 + 0.42 * low * Math.cos(b)) * Math.cos(a); return { p: [0.05 + 0.42 * low * Math.sin(b) - 0.09 * z * z, y + grin(z), z], c: dye(mix(LIP, SHADE, 0.35 * step01(0.2, -0.9, Math.cos(b)))) }; });
    p.surf(4, 30, (u, v) => { const z = (v - 0.5) * 3.3; return { p: [0.02 - 0.09 * z * z, 1.05 - 0.62 * u - 0.06 * z * z + grin(z), z], c: dye(mix(tint("#f4ecd8"), tint("#9c8a72"), 0.6 * step01(0.86, 1, Math.abs(Math.sin(z * 2.4))))) }; });
  });
}
const EYE_R = 1.92, SQUARE = 0.24;
/** An eye that looks along +x: rings of colour round its pupil, and a glint that sits on top. */
const eyeball = (): BufferGeometry => solid((p) => {
  const BLUE = tint("#5f9cc4"), rings: [number, V3][] = [[0, INK], [0.205, INK], [0.225, tint("#2f5f80")], [0.33, BLUE], [0.43, tint("#7fb6d4")], [0.485, tint("#24465e")], [0.52, tint("#24465e")], [0.55, tint("#f4efe6")], [0.9, tint("#efe6da")], [1.35, tint("#d9a996")], [3.13, tint("#d9a996")]];
  p.surf(rings.length - 1, 32, (u, v) => { const [a, c] = rings[Math.round(u * (rings.length - 1))]!, b = v * TAU, iris = a > 0.21 && a < 0.45; return { p: [EYE_R * Math.cos(a), EYE_R * Math.sin(a) * Math.sin(b), EYE_R * Math.sin(a) * Math.cos(b)], c: dye(c, iris ? 0.88 + 0.24 * (Math.round(v * 32) & 1) : 1) }; });
});
const glint = (): BufferGeometry => solid((p) => p.ball([EYE_R * 0.93, EYE_R * 0.30, EYE_R * 0.24], [0.16, 0.24, 0.24], "#ffffff", 0, {}, 8));
/** An eyelid: a slice of a slightly larger ball, hinged at the corners of his eye. Its rim lies along +x and the rest runs up and back (or down, for the lower one). */
const lid = (sd: number): BufferGeometry => solid((p) => {
  p.surf(16, 26, (u, v) => {
    // Its rim has some thickness, so it catches the light.
    const rim = Math.min(1, u / 0.12), t = sd * Math.max(0, (u - 0.12) / 0.88) * 2.3, z = -Math.cos(Math.PI * (0.03 + 0.94 * v)), r = Math.sqrt(1 - z * z), R = EYE_R * (1.02 + 0.13 * rim) + 0.14 * Math.exp(-(((u - 0.24) / 0.10) ** 2));
    return { p: [R * r * Math.cos(t), R * r * Math.sin(t), R * z], c: dye(mix(mix(SKIN, RED, 0.22), SHADE, rim < 0.9 ? 0.75 : 0.22 * step01(0.3, 0.6, u))) };
  });
});
/** One bushy eyebrow over the ridge of his brow, for the viewer's side; the other is its mirror. */
const BROW: V3 = [10.0, 15.7, 3.3];
const brow = (): BufferGeometry => solid((p) => {
  const r = rnd(7), way: V3[] = [[0.85, 0.10, -2.3], [0.55, 0.42, -0.7], [-0.35, 0.20, 1.0], [-2.0, -0.45, 2.7]];
  limb(p, way, [0.8, 0.5, 0], (t) => [0.62 - 0.30 * t, 0.42 - 0.12 * t], (t, a, q) => [mix(HAIR, GREY, grit(q[0] * 3, q[1] * 3, q[2] * 3)), 0], 18, 10);
  for (let i = 0; i < 170; i++) { const t = r() * 0.97, q = along(way, t), n = along(way, Math.min(1, t + 0.1)), side = 2 * r() - 1; bristle(p, [q[0] + 0.30, q[1] + side * 0.50, q[2]], [(n[0] - q[0]) * 0.5 + 0.28, 0.35 - 0.6 * t + side * 0.25, 0.6 + 0.4 * t], 0.9 + r() * 0.9, 0.26, mix(GREY, WHITE, 0.25 + 0.75 * r()), 0.12); }
});

/* ---------------------------------- hats --------------------------------- */

const HATS: Record<string, (p: Parts) => void> = {
  straw(p) {
    const A = tint("#d9b061"), B = tint("#8d6427"), L = tint("#f3dc9c"), weave = (ring: number, a: number, r: number): V3 => { const n = Math.round(r * 5), w = Math.sin(a * n + (Math.floor(ring) & 1) * Math.PI); return mix(mix(A, B, step01(0.35, 0.02, ring % 1) * 0.75 + step01(-0.2, -1, w) * 0.45), L, step01(0.3, 1, w) * 0.55); };
    // Coils of plaited straw: the brim, its underside, then the crown.
    for (const under of [0, 1]) p.surf(22, 84, (u, v) => { const a = v * TAU, r = 8.6 + 9.4 * u, wave = 0.7 * Math.sin(a * 2 + 0.6) * u * u + 0.45 * Math.sin(a * 5 + 1) * u ** 3, y = 0.2 - 2.4 * u ** 1.6 + 1.6 * Math.max(0, u - 0.7) * 2 + wave - under * 0.5, c = weave(u * 11, a, r); return { p: [r * 1.03 * Math.cos(a), y + 0.10 * Math.sin(u * 11 * TAU), r * 0.98 * Math.sin(a)], c: dye(under ? mix(c, INNER, 0.55) : c, u > 0.97 ? 0.8 : 1) }; });
    p.surf(28, 72, (u, v) => { const a = v * TAU, h = Math.min(1, u * 1.25), r = u < 0.8 ? 9.3 - 1.1 * h : 8.2 * Math.sqrt(Math.max(0.0004, 1 - ((u - 0.8) / 0.2) ** 2)), dent = 1.5 * Math.exp(-((Math.sin(a) / 0.35) ** 2)) * step01(0.6, 1, u); return { p: [r * 1.04 * Math.cos(a), 0.2 + 7.6 * h + (u > 0.8 ? 1.3 * Math.sin((u - 0.8) / 0.2 * P2) : 0) - dent, r * 0.96 * Math.sin(a)], c: dye(weave(u * 9, a, Math.max(2, r))) }; });
    p.surf(6, 60, (u, v) => { const a = v * TAU; return { p: [9.62 * 1.04 * Math.cos(a), 0.3 + 2.9 * u, 9.62 * 0.96 * Math.sin(a)], c: dye(mix(tint("#2f5a43"), INNER, 0.25 * grit(a * 9, u * 5, 0) + step01(0.8, 1, Math.abs(u * 2 - 1)) * 0.4)) }; });
    // A feather and a tied fly stuck in the band.
    p.surf(22, 10, (u, v) => { const w = (v - 0.5) * 2, k = 1.35 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.95)) ** 0.7; return { p: [1.5 - 6.4 * u + w * k * 0.95, 1.6 + 8.6 * u + w * k * 0.70, 9.75 + 0.6 * u + 0.5 * u * u + 0.25 * Math.abs(w)], c: dye(mix(mix(tint("#c4452f"), tint("#5c1a14"), step01(0.6, 1, u)), WHITE, step01(0.12, 0.02, Math.abs(w)) * 0.7 + 0.18 * Math.sin(u * 60 + Math.abs(w) * 6))) }; });
    p.ball([6.6, 2.0, 7.4], [1.0, 0.6, 0.6], "#ffcf3d", 0, {}, 8); for (let i = 0; i < 9; i++) bristle(p, [6.0, 2.0, 7.7], [-0.7, 0.5 - i * 0.12, 0.5], 1.8, 0.25, tint(i & 1 ? "#3aa0c8" : "#f4f0e6"), 0);
  },
  cap(p) {
    const A = tint("#b8302a"), B = tint("#6f1714"), W = tint("#efe6d4");
    p.surf(30, 84, (u, v) => { const a = v * TAU, s = u * P2, seam = Math.abs(((a / TAU * 6 + 0.25) % 1) - 0.5), r = Math.cos(s), q: V3 = [10.0 * r * Math.cos(a), -0.8 + 9.6 * Math.sin(s) ** 0.85, 9.2 * r * Math.sin(a)], g = grit(q[0] * 2, q[1] * 2, q[2] * 2), stitch = step01(0.04, 0.015, Math.abs(seam - 0.06)) * step01(0, 1, Math.sin(u * 90)); return { p: [q[0], q[1] - 0.25 * step01(0.05, 0, seam), q[2]], c: dye(mix(mix(A, B, step01(0.06, 0, seam) * 0.7 + 0.35 * g + step01(0.12, 0, u) * 0.5), W, stitch * 0.5)) }; });
    p.ball([0, 8.9, 0], [1.1, 0.7, 1.1], dye(B), 0, {}, 10);
    for (const under of [0, 1]) p.surf(18, 40, (u, v) => { const a = (v - 0.5) * 2.5, r = 9.2 + (8.0 * Math.cos(a * 0.62) ** 1.4) * u, z = r * Math.sin(a) * 0.93; return { p: [r * Math.cos(a) + 0.6, -0.4 - 0.024 * z * z * (0.4 + 0.6 * u) - 0.8 * u - under * 0.45, z], c: dye(mix(under ? mix(tint("#3d5a48"), INNER, 0.4) : A, B, 0.3 * grit(r * 2, a * 20, 0) + step01(0.94, 1, u) * 0.6 + step01(0.6, 1, Math.sin(u * 40)) * 0.25)) }; });
    // A stitched fish on its front.
    p.surf(12, 14, (u, v) => { const x = u * 2 - 1, k = Math.sqrt(Math.max(0, 1 - x * x)) * (x > 0.75 ? 1 : 0.62) + (x > 0.7 ? (x - 0.7) * 3.4 : 0), z = x * 3.1, y = 3.6 + (v - 0.5) * 2 * 1.5 * k, s = Math.asin(Math.min(1, ((y + 0.8) / 9.6) ** (1 / 0.85))), r = Math.cos(s); return { p: [Math.sqrt(Math.max(0, 1 - (z / (9.2 * r)) ** 2)) * 10.0 * r + 0.22, y, z], c: dye(mix(W, GREY, 0.3 * step01(0.2, 0.9, Math.sin(v * 25)))) }; });
  },
  wool(p) {
    const A = tint("#23657a"), B = tint("#0f3442"), W = tint("#efe8d8"), knit = (a: number, y: number, n: number): number => 0.5 + 0.5 * Math.sin(a * n) * 1 + 0.25 * Math.sin(y * 5.2 + 1.6 * Math.abs(Math.sin(a * n / 2)));
    p.surf(44, 130, (u, v) => { const a = v * TAU, s = u * P2, k = knit(a, u * 14, 44), r = Math.cos(s) ** 0.85, band = step01(0.36, 0.40, u) * step01(0.56, 0.52, u), dot = band && Math.sin(a * 11) * Math.cos((u - 0.46) * 60) > 0.15; return { p: [(9.7 + 0.35 * k) * r * Math.cos(a) - 1.2 * u, -0.6 + 11.2 * Math.sin(s), (9.0 + 0.35 * k) * r * Math.sin(a)], c: dye(mix(mix(band ? (dot ? A : W) : A, B, (1 - k) * 0.6), WHITE, step01(0.9, 1.2, k) * 0.12)) }; });
    p.surf(16, 130, (u, v) => { const a = v * TAU, b = u * TAU, k = knit(a, 0, 34), r = 10.2 + 1.15 * Math.cos(b) + 0.4 * k; return { p: [r * Math.cos(a), 0.4 + 2.5 * Math.sin(b), r * 0.93 * Math.sin(a)], c: dye(mix(tint("#3d8a9c"), B, (1 - k) * 0.75)) }; });
    const r = rnd(5); for (let i = 0; i < 520; i++) { const y = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - y * y), d: V3 = [s * Math.cos(a), y, s * Math.sin(a)]; bristle(p, [-1.4 + d[0], 11.6 + d[1], d[2]], d, 2.0 + r() * 0.8, 0.55, mix(W, GREY, r() * 0.45), 0.05); }
  },
  captain(p) {
    const W = tint("#f5f2e8"), N = tint("#18243f"), G = tint("#e0ae35"), K = tint("#0c1018");
    p.surf(12, 80, (u, v) => { const a = v * TAU; return { p: [9.75 * Math.cos(a), -0.6 + 4.6 * u, 9.0 * Math.sin(a)], c: dye(mix(N, INNER, 0.35 * grit(a * 20, u * 8, 1) + step01(0.12, 0, u) * 0.3)) }; });
    p.surf(26, 80, (u, v) => { const a = v * TAU, f = Math.cos(a), r = u < 0.35 ? 9.8 + 3.0 * Math.sin(u / 0.35 * P2) : 12.8 * Math.sqrt(Math.max(0.0004, 1 - ((u - 0.35) / 0.65) ** 2.6)), y = u < 0.35 ? 3.6 + 2.6 * u / 0.35 : 6.2 + 1.9 * Math.sin((u - 0.35) / 0.65 * P2), pucker = grit(a * 6, u * 6, 2); return { p: [r * f - 0.4, y + (1.7 * f * Math.min(1, u * 2.5)) + 0.5 * (pucker - 0.5), r * 0.95 * Math.sin(a)], c: dye(mix(W, tint("#a9b0b8"), step01(0.55, 0.25, pucker) * 0.5 + step01(0.3, 0, u) * 0.4)) }; });
    for (const under of [0, 1]) p.surf(16, 40, (u, v) => { const a = (v - 0.5) * 2.3, r = 9.4 + 5.4 * Math.cos(a * 0.68) ** 1.3 * u, z = r * Math.sin(a) * 0.93; return { p: [r * Math.cos(a) + 0.2, -0.6 - 2.4 * u - 0.015 * z * z - under * 0.4, z], c: dye(mix(K, WHITE, under ? 0 : 0.30 * Math.exp(-(((u - 0.45) / 0.14) ** 2)) * step01(0.2, 1, Math.cos(a * 1.2)))) }; });
    limb(p, Array.from({ length: 9 }, (_, i): V3 => { const a = (i / 8 - 0.5) * 2.5; return [10.15 * Math.cos(a), 0.3, 9.45 * Math.sin(a)]; }), [0, 1, 0], () => [0.42, 0.62], (t) => [mix(G, tint("#7d5312"), 0.6 * step01(0.2, -0.8, Math.sin(t * 120))), 0], 80, 8);
    // An anchor in a ring of gold leaves.
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = 0.5 + i * 0.42; p.ball([10.3, 2.4 - 1.9 * Math.cos(a), s * 1.95 * Math.sin(a)], [0.4, 0.42, 0.72], dye(G, 0.85 + 0.25 * (i & 1)), 0, {}, 7); }
    limb(p, [[10.6, 3.6, 0], [10.7, 1.2, 0]], [0, 0, 1], () => [0.3, 0.3], () => [mix(G, WHITE, 0.3), 0], 6, 6); limb(p, [[10.4, 2.0, -1.0], [10.6, 1.1, 0], [10.4, 2.0, 1.0]], [1, 0, 0], () => [0.28, 0.28], () => [mix(G, WHITE, 0.3), 0], 10, 6);
  },
  crown(p) {
    const G = tint("#e2a526"), D = tint("#7a4a0c"), L = tint("#fff0b4"), V = tint("#7d1428"), gold = (q: V3, a: number): V3 => mix(mix(G, D, step01(0.55, 0.3, rough(q[0] * 0.5, q[1] * 0.5, q[2] * 0.5)) * 0.6 + step01(0.2, -1, Math.sin(a * 3 - 0.8)) * 0.35), L, step01(0.5, 1, Math.sin(a * 3 + 0.7)) * 0.65);
    p.surf(22, 60, (u, v) => { const a = v * TAU, r = 8.6 * Math.cos(u * P2) ** 0.7, g = grit(a * 7, u * 5, 1); return { p: [r * Math.cos(a), 1 + 6.6 * Math.sin(u * P2) + 0.7 * (g - 0.5), r * 0.95 * Math.sin(a)], c: dye(mix(V, INNER, step01(0.6, 0.25, g) * 0.6)) }; });
    for (const inside of [0, 1]) p.surf(26, 168, (u, v) => { const a = v * TAU, k = Math.abs((v * 7) % 1 - 0.5) * 2, top = 4.2 + 5.6 * k ** 1.5, y = -0.8 + (top + 0.8) * u, flare = 9.8 + 0.09 * Math.max(0, y) ** 1.35 - inside * 0.55, q: V3 = [flare * Math.cos(a), y, flare * 0.95 * Math.sin(a)]; return { p: q, c: dye(inside ? mix(D, INNER, 0.3) : gold(q, a)) }; });
    for (const y of [-0.6, 2.6]) limb(p, Array.from({ length: 25 }, (_, i): V3 => { const a = i / 24 * TAU; return [10.0 * Math.cos(a), y, 9.5 * Math.sin(a)]; }), [0, 1, 0], () => [0.5, 0.5], (t, a, q) => [mix(gold(q, t * TAU), L, 0.25 * Math.cos(a)), 0], 96, 8);
    for (let i = 0; i < 7; i++) { const a = (i + 0) / 7 * TAU, f = 9.8 + 0.09 * 9.8 ** 1.35; p.ball([f * Math.cos(a), 10.3, f * 0.95 * Math.sin(a)], [1.0, 1.0, 1.0], (e) => dye(mix(tint("#e9e2d2"), WHITE, 0.5 + 0.5 * e)), 0, {}, 10); const b = a + TAU / 14, hue = tint(i % 2 ? "#c81e38" : "#1f7fc4"); p.ball([10.25 * Math.cos(b), 1.0, 9.75 * Math.sin(b)], [1.05, 1.25, 1.05], (e, c) => dye(mix(hue, WHITE, step01(0.55, 0.95, e) * 0.8), 0.7 + 0.5 * Math.max(0, Math.sin(c * 3))), 0, {}, 10); }
  }
};
export const HAT_IDS = Object.keys(HATS), COAT_IDS = Object.keys(COATS);

/* ------------------------------ arms and legs ---------------------------- */

// Bones are built along +y from their joint, with +x the outside of the bend.
function upperArm(look: string): BufferGeometry {
  const k = COATS[look]!, w = k.plaid ? 0 : 0.7;
  return solid((p) => limb(p, [[0, -4.4, 0], [0, 3, 0], [0, 11, 0], [0, UPPER + 3, 0]], [0, 0, 1], (t) => [5.9 + w - 1.5 * step01(0.1, 0.9, t), 5.9 + w - 1.5 * step01(0.1, 0.9, t)], (t, a, q) => { const { c, fold } = cloth(k, q, q[1], a * 5.4, 4), cr = Math.sin(q[1] * 1.35 + 2.4 * Math.sin(a + 1) + 4 * fold) * step01(0.55, 0.95, t) * 0.5; return [mix(c, INNER, step01(0, -0.9, cr) * 0.3), (fold - 0.5) * 1.1 + cr]; }, 32, 30));
}
function foreArm(look: string): BufferGeometry {
  const k = COATS[look]!;
  return solid((p) => {
    if (k.plaid) {
      limb(p, [[0, 1, 0], [0.5, 8, 0], [0.2, 14, 0], [0, FORE + 1.5, 0]], [0, 0, 1], (t) => [3.9 - 1.3 * step01(0.2, 0.95, t), 3.7 - 1.2 * step01(0.2, 0.95, t)], (t, a, q) => [mix(flesh(q, 0.35, 5), SHADE, 0.10 + 0.12 * Math.max(0, Math.cos(a * 2 + 1))), 0.12 * Math.sin(a * 3 + q[1] * 0.4)], 26, 26);
      const r = rnd(23); for (let i = 0; i < 90; i++) { const a = r() * TAU, y = 7 + r() * 9, w = 3.6 - 0.09 * y; bristle(p, [w * Math.cos(a) + 0.3, y, w * Math.sin(a)], [Math.cos(a) * 0.3, 0.9, Math.sin(a) * 0.3], 1.0, 0.12, GREY, 0); }
      limb(p, [[0, -3.6, 0], [0, 1, 0], [0.2, 6.4, 0]], [0, 0, 1], (t) => [4.9 - 0.2 * t, 4.8 - 0.2 * t], (t, a, q) => { const { c, fold } = cloth(k, q, q[1], a * 5, 9); return [c, (fold - 0.5) * 0.8]; }, 18, 32);
      for (const [y, w] of [[5.0, 5.0], [6.7, 4.85]] as const) limb(p, Array.from({ length: 13 }, (_, i): V3 => { const a = i / 12 * TAU; return [0.2 + (w - 0.5) * Math.cos(a), y + 0.25 * Math.sin(a * 2), (w - 0.6) * Math.sin(a)]; }), [0, 1, 0], () => [1.15, 0.45], (t, a, q) => [mix(cloth(k, q, q[1] * 1.4, t * 30, 2).c, tint("#a9c6e4"), 0.30), 0.12 * Math.sin(t * 40)], 48, 10);      // the sleeve, rolled up twice
    } else {
      limb(p, [[0, -3.8, 0], [0, 4, 0], [0.2, 11, 0], [0, FORE - 0.6, 0]], [0, 0, 1], (t) => [5.3 - 1.0 * t, 5.2 - 1.0 * t], (t, a, q) => { const { c, fold } = cloth(k, q, q[1], a * 5, 9), cr = Math.sin(q[1] * 1.3 + 2 * Math.sin(a) + 4 * fold) * step01(0.5, 0.1, t) * 0.5; return [mix(c, INNER, step01(0, -0.9, cr) * 0.3), (fold - 0.5) * 1.1 + cr]; }, 34, 34);
      limb(p, [[0, FORE - 5, 0], [0, FORE - 0.2, 0]], [0, 0, 1], () => [4.75, 4.65], (t, a, q) => [mix(tint(k.trim), INNER, 0.15 + 0.3 * grit(q[0], q[1], q[2])), 0], 8, 30);
      limb(p, [[0, FORE - 2, 0], [0, FORE + 1.5, 0]], [0, 0, 1], () => [2.7, 2.6], (t, a, q) => [flesh(q, 0.4), 0], 6, 18);
    }
  });
}
/** A fist closed round a line along x through the middle; the wrist comes in from -y. */
function hand(): BufferGeometry {
  return solid((p) => {
    p.surf(22, 28, (u, v) => { const e = Math.cos(0.02 + u * 3.1), r = Math.sqrt(1 - e * e), q: V3 = [3.9 * r * Math.cos(v * TAU) * (1 + 0.1 * e), -2.6 + 3.7 * e, -1.5 + 2.5 * r * Math.sin(v * TAU)], knuckle = step01(0.3, 0.9, Math.sin(q[0] * 3.1 + 1.5)) * step01(0, 0.7, e); return { p: q, c: dye(mix(flesh(q, 0.45, 2), RED, knuckle * 0.35)) }; });
    limb(p, [[0, -9.6, -0.4], [0, -6.6, -0.6], [0, -3, -1.2]], [0, 0, 1], (t) => [2.5 + 0.7 * t, 2.35 + 0.1 * t], (t, a, q) => [flesh(q, 0.35, 2), 0], 8, 18);
    for (let i = 0; i < 4; i++) { const x = -2.9 + i * 1.92, r = [2.35, 2.5, 2.42, 2.2][i]!, pts = Array.from({ length: 7 }, (_, j): V3 => { const b = 0.25 + j / 6 * 4.2; return [x, r * Math.sin(b), -r * Math.cos(b)]; }); limb(p, pts, [1, 0, 0], (t) => [1.02 - 0.16 * t, 1.0 - 0.14 * t], (t, a, q) => { const joint = Math.exp(-(((t - 0.34) / 0.05) ** 2)) + Math.exp(-(((t - 0.68) / 0.05) ** 2)); return [mix(mix(flesh(q, 0.55, i), SHADE, joint * 0.35 + 0.30 * step01(0.55, 1, Math.abs(Math.sin(a)))), PALE, step01(0.92, 0.97, t) * step01(0.2, 0.9, Math.cos(a)) * 0.6), joint * 0.10]; }, 26, 12); }
    limb(p, [[-3.2, -3.6, 0.2], [-2.2, -2.6, 2.4], [-0.2, -1.5, 3.6], [2.0, -0.7, 3.9]], [1, 0, 0.4], (t) => [1.3 - 0.25 * t, 1.2 - 0.25 * t], (t, a, q) => [mix(mix(flesh(q, 0.5, 8), SHADE, Math.exp(-(((t - 0.55) / 0.06) ** 2)) * 0.4), PALE, step01(0.86, 0.92, t) * step01(0.1, 0.8, Math.cos(a)) * 0.7), 0], 20, 14);
  });
}
const TROUSER = tint("#80663f"), TROUSER_D = tint("#40311f");
const denim = (q: V3, seed: number): { c: V3; f: number } => { const f = rough(q[0] * 0.17 + seed, q[1] * 0.13, q[2] * 0.17), g = grit(q[0] * 1.9, q[1] * 1.9, q[2] * 1.9 + seed); return { c: mix(mix(TROUSER, TROUSER_D, step01(0.62, 0.28, f) * 0.75 + g * 0.18), tint("#b59a6a"), step01(0.6, 0.8, f) * 0.3), f }; };
function thigh(patch: boolean): BufferGeometry {
  return solid((p) => {
    limb(p, [[0, -3, 0], [0, 6, 0], [0, 15, 0], [0, THIGH + 3.5, 0]], [0, 0, 1], (t) => [8.3 - 2.0 * t, 7.9 - 1.6 * t], (t, a, q) => { const { c, f } = denim(q, 1), cr = Math.sin(q[1] * 0.9 + 2.2 * Math.sin(a) + 5 * f) * 0.4; return [mix(c, INNER, step01(0, -0.9, cr * 2.5) * 0.25), (f - 0.5) * 0.7 + cr * 0.55]; }, 30, 30);
    if (patch) { const B = tint("#5e7c9c"); p.surf(8, 8, (u, v) => { const a = -0.62 + v * 1.0, y = 14 + u * 6.5, r = 7.25; return { p: [r * Math.cos(a), y, r * Math.sin(a)], c: dye(mix(mix(B, INNER, 0.35 * grit(y * 2, a * 12, 0)), tint("#e8dcc0"), Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) > 0.45 ? 0.6 : 0)) }; }); }
  });
}
function shin(): BufferGeometry {
  return solid((p) => limb(p, [[0, -3.5, 0], [0, 4, 0], [-0.5, 12, 0], [0, SHIN - 6, 0]], [0, 0, 1], (t) => [6.3 - 0.3 * t, 6.2 - 0.3 * t], (t, a, q) => { const { c, f } = denim(q, 6), cr = Math.sin(q[1] * 1.2 + 1.6 * Math.sin(a + 2) + 4 * f) * (0.25 + 0.45 * step01(0.55, 1, t)); return [mix(c, INNER, step01(0, -0.9, cr) * 0.3 + step01(0.9, 1, t) * 0.25), (f - 0.5) * 0.7 + cr * 0.7]; }, 30, 28));
}
/** A laced leather boot, its ankle at the origin, its sole 9 below. */
function boot(): BufferGeometry {
  return solid((p) => {
    const L = tint("#5b3b24"), D = tint("#22140c"), S = tint("#9a6b42"), hide = (q: V3): V3 => { const a = rough(q[0] * 0.4, q[1] * 0.4, q[2] * 0.4), b = grit(q[0] * 1.7, q[1] * 1.7, q[2] * 1.7); return mix(mix(L, D, step01(0.58, 0.28, a) * 0.8 + 0.2 * b), S, step01(0.60, 0.8, a) * 0.6); };
    limb(p, [[-0.4, -6.5, 0], [-0.2, -2, 0], [0, 3, 0], [0.2, 6.6, 0]], [0, 0, 1], (t) => [5.0 + 0.9 * t, 4.6 + 1.0 * t], (t, a, q) => { const cr = Math.sin(q[1] * 2.1 + Math.sin(a) * 1.4) * step01(0.8, 0.3, t) * 0.25; return [mix(hide(q), D, step01(0, -0.25, cr) * 0.4 + step01(0.92, 0.97, t) * 0.5), cr]; }, 26, 34);
    // The foot: heel, instep and a scuffed round toe.
    p.surf(36, 34, (u, v) => { const x = -6.0 + 19.4 * u, a = v * TAU, end = Math.sqrt(Math.max(0.0006, 1 - Math.max(0, (0.12 - u) / 0.12) ** 2 - Math.max(0, (u - 0.80) / 0.20) ** 2)), w = 4.4 + 0.9 * Math.exp(-(((u - 0.72) / 0.2) ** 2)) - 0.4 * Math.exp(-(((u - 0.38) / 0.14) ** 2)), top = 3.6 + 3.8 * step01(0.72, 0.22, u), c = Math.cos(a), q: V3 = [x, -7.0 + (c > 0 ? c * top : c * 0.6) * (0.35 + 0.65 * end), w * Math.sin(a) * end], cap = Math.exp(-(((u - 0.70) / 0.012) ** 2)); return { p: q, c: dye(mix(mix(hide(q), D, cap * 0.7), S, step01(0.72, 0.95, u) * step01(0.2, 0.8, c) * 0.4)) }; });
    for (const [y0, y1, out, hue] of [[-9.2, -7.4, 0.75, D], [-7.5, -6.9, 0.85, mix(S, D, 0.3)]] as const) p.surf(4, 48, (u, v) => { const a = v * TAU, x = 3.7 + 9.9 * Math.cos(a), k = Math.sin(a), w = 4.3 + out + 0.7 * Math.exp(-(((x - 8) / 4) ** 2)) - 0.5 * Math.exp(-(((x - 1.5) / 3) ** 2)); return { p: [x + out * 0.5 * Math.cos(a), y0 + (y1 - y0) * u, w * Math.sign(k) * Math.abs(k) ** 0.62], c: dye(mix(hue, WHITE, hue === D ? 0 : 0.25 * step01(0.3, 1, Math.sin(a * 60)))) }; });
    p.surf(2, 40, (u, v) => { const a = v * TAU, x = 3.7 + 9.9 * u * Math.cos(a), k = Math.sin(a); return { p: [x, -9.2, 4.9 * u * k], c: dye(D) }; });
    for (let i = 0; i < 5; i++) { const y = -4.0 + i * 1.75, x = 5.4 - i * 0.32 + (i === 0 ? 1.2 : 0); limb(p, [[x - 1.2, y - 0.5, -2.7], [x + 0.55, y, 0], [x - 1.2, y - 0.5, 2.7]], [1, 0.4, 0], () => [0.36, 0.36], (t) => [mix(tint("#d8bd86"), D, 0.35 * step01(0.2, 1, Math.sin(t * 50))), 0], 14, 6); }
  });
}
function crate(): BufferGeometry {
  return solid((p) => {
    const W = tint("#a5713f"), D = tint("#7c4d28");
    for (const z of [-11.4, 11.4]) for (let i = 0; i < 3; i++) plank(p, [0, 3.8 + i * 7.2, z], [27, 6.5, 1.6], mix(W, D, 0.3 * ((i * 7 + (z > 0 ? 1 : 0)) % 3)), i + z);
    for (const x of [-12.8, 12.8]) for (let i = 0; i < 3; i++) plank(p, [x, 3.8 + i * 7.2, 0], [1.6, 6.5, 22], mix(W, D, 0.3 * ((i * 5) % 3)), i + x);
    for (const x of [-11.4, 11.4]) for (const z of [-12.6, 12.6]) { plank(p, [x, 11, z], [4.0, 21.6, 1.4], mix(W, D, 0.6), x + z); for (const y of [3.8, 11, 18.2]) p.ball([x + 0.4, y, z + Math.sign(z) * 0.7], [0.5, 0.5, 0.35], "#6d6a66", 0, {}, 7); }
    for (let i = 0; i < 3; i++) plank(p, [0, 22.7, -8.6 + i * 8.6], [29.5, 1.9, 8.2], mix(W, D, 0.15 + 0.22 * i), i * 3 + 2);
    // A folded sack for a cushion.
    p.surf(20, 40, (u, v) => { const e = Math.cos(0.02 + u * 3.1), a = v * TAU, r = Math.sqrt(1 - e * e), f = (k: number): number => Math.sign(k) * Math.abs(k) ** 0.55, q: V3 = [15.2 * r ** 0.4 * f(Math.cos(a)), 24.4 + 1.5 * e, 13.0 * r ** 0.4 * f(Math.sin(a))], g = grit(q[0] * 1.7, q[1] * 1.7, q[2] * 1.7); return { p: [q[0], q[1] + 0.5 * (rough(q[0] * 0.3, 0, q[2] * 0.3) - 0.5), q[2]], c: dye(mix(tint("#a08d68"), tint("#5b4c34"), g * 0.6 + step01(0.3, -0.6, e) * 0.4)) }; });
  });
}

/* --------------------------------- the man ------------------------------- */

const V = (v: V3): Vector3 => new Vector3(...v), M = new Matrix4(), A = new Vector3(), B = new Vector3(), C = new Vector3();
/** Lays a bone from `from` toward `to`, its outer side toward `side`. */
function lay(m: Mesh, from: Vector3, to: Vector3, side: Vector3): void {
  B.copy(to).sub(from).normalize(); A.copy(side).addScaledVector(B, -side.dot(B)).normalize(); C.crossVectors(A, B);
  m.quaternion.setFromRotationMatrix(M.makeBasis(A, B, C)); m.position.copy(from);
}
/** The middle joint of two bones that reach from `s` to `e`, bent toward `pole`. Brings `e` within reach. */
export function bend(s: Vector3, e: Vector3, one: number, two: number, pole: Vector3): Vector3 {
  const d = e.clone().sub(s), far = Math.min(d.length(), (one + two) * 0.995) || 1; d.normalize(); e.copy(s).addScaledVector(d, far);
  const a = (one * one - two * two + far * far) / (2 * far), h = Math.sqrt(Math.max(0, one * one - a * a)), side = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return s.clone().addScaledVector(d, a).addScaledVector(side, h);
}

const HEAD = 1.24;                     // a little large, so his face reads on a phone
const WRIST = 6.6;                     // from the wrist to the middle of a closed fist
type Limb = { upper: Mesh; lower: Mesh; end: Mesh };

export class Man {
  readonly group = new Group();
  /** Where his rod hand really is, after his arm has done its best. */
  readonly grip = new Vector3();
  /** And his other hand. */
  readonly wind = new Vector3();
  private mat = sceneMaterial({ smooth: true });
  private made = new Map<string, BufferGeometry>();
  private back = new Group();
  private head = new Group();
  private torso = this.piece("torso_check", () => torso("check"));
  private hatMat = sceneMaterial({ smooth: true });
  private hat = this.piece("hat_straw", () => solid(HATS.straw!));
  private eyes: Mesh[] = []; private lids: Mesh[] = []; private unders: Mesh[] = []; private brows: Mesh[] = [];
  private lips = this.piece("mouth", mouthPiece);
  private tash = this.piece("moustache", moustache);
  private arms: Limb[]; private legs: Limb[];
  private seat = new Group();

  constructor() {
    const limbOf = (u: Mesh, l: Mesh, e: Mesh): Limb => { this.group.add(u, l, e); return { upper: u, lower: l, end: e }; };
    this.arms = [1, -1].map(() => limbOf(this.piece("upper_check", () => upperArm("check")), this.piece("fore_check", () => foreArm("check")), this.piece("hand", hand)));
    this.legs = [1, -1].map((s) => limbOf(this.piece("thigh" + s, () => thigh(s > 0)), this.piece("shin", shin), this.piece("boot", boot)));
    this.hat.material = this.hatMat; this.back.add(this.torso, this.head);
    this.head.position.set(...NECK); this.head.scale.setScalar(HEAD);
    this.head.add(this.piece("skull", skull), this.piece("beard", beard), this.tash, this.lips, this.hat);
    this.hat.position.set(0.8, 19.2, 0); this.hat.rotation.z = 0.20;
    this.lips.position.set(10.35, 5.35, 0);
    for (const s of [1, -1]) {
      const e = this.piece("eye", eyeball), l = this.piece("lid", () => lid(1)), under = this.piece("under", () => lid(-1)), b = this.piece("brow", brow), g = new Group();
      // The corners of his eyes follow the curve of his face; the eyes themselves look ahead.
      g.position.set(EYE[0], EYE[1], s * EYE[2]); g.rotation.set(s * 0.10, -s * SQUARE, 0); g.add(e, l, under, this.piece("glint", glint)); b.position.set(BROW[0], BROW[1], s * BROW[2]); b.scale.z = s; this.head.add(g, b);
      this.eyes.push(e); this.lids.push(l); this.unders.push(under); this.brows.push(b);
    }
    this.back.position.set(...HIP);
    const hips = this.piece("belt", belt); hips.position.set(...HIP); hips.rotation.y = -0.30;
    this.seat.add(this.piece("crate", crate)); this.seat.position.set(-5, 0, -4); this.seat.rotation.y = -0.18;
    this.group.add(this.back, hips, this.seat);
  }

  private piece(id: string, make: () => BufferGeometry): Mesh { const m = new Mesh(this.shape(id, make), this.mat); m.frustumCulled = false; return m; }
  private shape(id: string, make: () => BufferGeometry): BufferGeometry { let g = this.made.get(id); if (!g) this.made.set(id, g = make()); return g; }

  private worn = "straw_check";
  /** Puts on a hat and a coat. */
  dress(hat: string, coat: string): void {
    if (this.worn === hat + "_" + coat) return;
    this.worn = hat + "_" + coat;
    this.hat.geometry = this.shape("hat_" + hat, () => solid(HATS[hat]!));
    this.torso.geometry = this.shape("torso_" + coat, () => torso(coat));
    for (const a of this.arms) { a.upper.geometry = this.shape("upper_" + coat, () => upperArm(coat)); a.lower.geometry = this.shape("fore_" + coat, () => foreArm(coat)); }
  }
  /** Shows only his hat, with whatever of it his head hides left out, or everything but it: for the shop's pictures. */
  only(part: "hat" | "rest"): void { this.hat.visible = part === "hat"; this.mat.colorWrite = part === "rest"; }

  pose(o: ManPose): void {
    const { back, head } = this;
    back.rotation.set(0, o.twist, o.lean, "ZYX"); back.scale.set(1 + o.breath * 0.012, 1 + o.breath * 0.006, 1 + o.breath * 0.010);
    head.rotation.set(o.roll, o.turn, o.nod, "YZX");
    const open = 1 - o.shut; this.lids.forEach((l) => { l.rotation.z = (0.40 + 0.28 * o.wonder + 0.5 * o.gazeY) * open - 0.34 * o.shut; });
    this.unders.forEach((l) => { l.rotation.z = -0.34 - (0.26 - 0.16 * o.effort - 0.10 * o.mouth * o.wonder) * open; });
    this.eyes.forEach((e, i) => { e.rotation.set(0, o.gazeX + (i ? -1 : 1) * SQUARE * 0.86, o.gazeY, "YZX"); });
    this.brows.forEach((b, i) => { b.position.y = BROW[1] + 1.15 * o.wonder - 0.7 * o.effort; b.rotation.x = (i ? -1 : 1) * (0.10 * o.wonder - 0.26 * o.effort); });
    this.lips.scale.set(1, 0.05 + 0.90 * o.mouth, 0.9 + 0.22 * o.effort + 0.35 * o.mouth * o.wonder); this.lips.position.y = 5.35 - 0.55 * o.mouth;
    this.tash.position.y = 0.35 * o.effort; this.tash.rotation.x = 0;
    back.updateMatrix();
    // His arms: from the shoulders, wherever he leans, to where his hands are wanted.
    this.arms.forEach((a, i) => {
      const s = i ? -1 : 1, from = V([SHOULDER[0], SHOULDER[1] + o.shrug * 2.2, SHOULDER[2] * s]).applyMatrix4(back.matrix), goal = i ? o.rodHand : o.reelHand, axis = V(goal.axis).normalize(), at = V(goal.at);
      const toward = at.clone().sub(from).normalize(), up = V(goal.up), wristDir = up.addScaledVector(axis, -up.dot(axis)).normalize().clone().multiplyScalar(0.62).add(toward).normalize(), wrist = at.clone().addScaledVector(wristDir, -WRIST);
      const elbow = bend(from, wrist, UPPER, FORE, V([-0.45, -1, 0.42 * s])), hold = wrist.clone().addScaledVector(wristDir, WRIST);
      const out = V([0, 0, s]).applyQuaternion(back.quaternion);
      lay(a.upper, from, elbow, out); lay(a.lower, elbow, wrist, out);
      // The fist closes round its line.
      B.copy(up); C.crossVectors(axis, B); a.end.quaternion.setFromRotationMatrix(M.makeBasis(axis, B, C)); a.end.position.copy(hold); a.end.scale.set(1.12, 1.12, 1.12 * s);
      (i ? this.grip : this.wind).copy(hold);
    });
    this.legs.forEach((l, i) => {
      const s = i ? -1 : 1, from = V([HIP[0] + 1.5, HIP[1] + 0.5, HIP[2] + s * 6.4]), f = o.feet[i]!, ankle = V([f[0], 9.2 + f[1], HIP[2] + s * 8.6 + f[2]]);
      const knee = bend(from, ankle, THIGH, SHIN - 2, V([0.75, 1, 0.12 * s]));
      lay(l.upper, from, knee, V([0.3, 1, 0.15 * s])); lay(l.lower, knee, ankle, V([1, 0.2, 0]));
      l.end.position.copy(ankle); l.end.rotation.set(0, -0.22 * s - 0.12, f[3]);
    });
  }
}
