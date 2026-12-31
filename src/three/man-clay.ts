import { BufferGeometry, Float32BufferAttribute, Uint16BufferAttribute } from "three";
import { Parts } from "./fishkit";
import { TAU, along, dye, grit, mix, rough, step01, tint } from "./fish/build";
import type { V3 } from "./fish/build";

/* ------------------------- CLAY FOR THE FISHERMAN ------------------------
   What he is built with: stacked cross-sections, planks, and `mold`, which
   puts one smooth skin over simple shapes melted together. Then his colours. */

/* ------------------------------ working clay ----------------------------- */

export type Row = [y: number, cx: number, cz: number, rx: number, rz: number];
export type Skin = (q: V3, a: number, t: number) => [V3, number];
export const P2 = Math.PI / 2;

/** A body through rounded cross-sections stacked in y. `skin` gives the colour and how much it bulges, by the spot, the angle (0 in front, a quarter turn on the viewer's side) and the height 0 to 1. */
export function stack(p: Parts, rows: Row[], skin: Skin, n = 40, m = 48, caps = true, square = 1): void {
  p.surf(n, m, (u, v) => {
    const t = 0.002 + u * 0.996, a = v * TAU, C = along(rows.map((r) => [r[0], r[1], r[2]] as V3), t), S = along(rows.map((r) => [r[3], r[4], 0] as V3), t);
    const end = caps ? Math.sqrt(Math.max(0.0004, 1 - Math.max(0, (0.05 - t) / 0.05) ** 2 - Math.max(0, (t - 0.95) / 0.05) ** 2)) : 1, c = Math.cos(a), s = Math.sin(a), f = (k: number): number => Math.sign(k) * Math.abs(k) ** square;
    const q: V3 = [C[1] + S[0] * f(c) * end, C[0], C[2] + S[1] * f(s) * end], [hue, b] = skin(q, a, t);
    return { p: [q[0] + c * b * end, q[1], q[2] + s * b * end], c: dye(hue) };
  });
}

/** A plank or box with grain along its longest side and worn edges. */
export function plank(p: Parts, at: V3, s: V3, hue: V3, seed: number, grain = 1): void {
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

export function solid(make: (p: Parts) => void): BufferGeometry {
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

/* ------------------------------ one smooth skin -------------------------- */

/** How far a spot is from a shape: below zero inside it. */
export type Field = (x: number, y: number, z: number) => number;
/** A rounded bar from a to b, `ra` thick at one end and `rb` at the other. */
export const bar = (x: number, y: number, z: number, a: V3, b: V3, ra: number, rb: number): number => {
  const u = b[0] - a[0], v = b[1] - a[1], w = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.min(1, Math.max(0, (px * u + py * v + pz * w) / (u * u + v * v + w * w)));
  const dx = px - u * t, dy = py - v * t, dz = pz - w * t;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - ra - (rb - ra) * t;
};
/** A round band about the line from a toward d (length 1), between `from` and `to` along it. */
export const band = (x: number, y: number, z: number, a: V3, d: V3, from: number, to: number, r: number, soft: number): number => {
  const px = x - a[0], py = y - a[1], pz = z - a[2], l = px * d[0] + py * d[1] + pz * d[2], out = Math.sqrt(Math.max(0, px * px + py * py + pz * pz - l * l)) - r + soft, end = Math.abs(l - (from + to) / 2) - (to - from) / 2 + soft;
  const o = Math.max(0, out), e = Math.max(0, end);
  return Math.sqrt(o * o + e * e) + Math.min(0, Math.max(out, end)) - soft;
};
/** Two shapes melted together over a width k. */
export const melt = (a: number, b: number, k: number): number => { const h = Math.max(0, k - Math.abs(a - b)); return Math.min(a, b) - h * h / (4 * k); };

/** Which way is straight out of a shape, from four looks round a spot. */
const slope = (f: Field, x: number, y: number, z: number, e = 0.05): V3 => { const p = f(x + e, y - e, z - e), q = f(x - e, y - e, z + e), r = f(x - e, y + e, z - e), s = f(x + e, y + e, z + e), a = p - q - r + s, b = r + s - p - q, c = q + s - p - r, l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
/** The nearest spot on a shape's surface, `out` above it, and the way it faces. */
export function onto(f: Field, q: V3, out = 0): { p: V3; n: V3 } {
  let p = q; for (let i = 0; i < 5; i++) { const n = slope(f, ...p), d = f(...p); p = [p[0] - n[0] * d, p[1] - n[1] * d, p[2] - n[2] * d]; }
  const n = slope(f, ...p); return { p: [p[0] + n[0] * out, p[1] + n[1] * out, p[2] + n[2] * out], n };
}
/** Skins a shape inside a box with even little faces about `cell` wide. `paint` colours a spot by where it is, the way it faces, and how open it is: 1 out in the light, 0 deep in a crease. */
export function mold(p: Parts, f: Field, lo: V3, hi: V3, cell: number, paint: (q: V3, n: V3, open: number) => V3, deep = 1): void {
  const [nx, ny, nz] = [0, 1, 2].map((k) => Math.ceil((hi[k]! - lo[k]!) / cell / 4) * 4 + 1) as V3, at = (i: number, j: number, k: number): number => (i * ny + j) * nz + k, v = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1);
  // Blocks far from the surface are filled in without looking closer.
  for (let i = 0; i < nx; i += 4) for (let j = 0; j < ny; j += 4) for (let k = 0; k < nz; k += 4) {
    const mid = f(lo[0] + (i + 1.5) * cell, lo[1] + (j + 1.5) * cell, lo[2] + (k + 1.5) * cell), far = Math.abs(mid) > cell * 4.2;
    for (let a = i; a < Math.min(nx, i + 4); a++) for (let b = j; b < Math.min(ny, j + 4); b++) for (let c = k; c < Math.min(nz, k + 4); c++) v[at(a, b, c)] = far ? mid : f(lo[0] + a * cell, lo[1] + b * cell, lo[2] + c * cell);
  }
  const start = p.pos.length / 3, row = ny * nz; let n = 0;
  for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) {
    const o = at(i, j, k), s = v[o]! < 0;
    if (s === v[o + 1]! < 0 && s === v[o + nz]! < 0 && s === v[o + nz + 1]! < 0 && s === v[o + row]! < 0 && s === v[o + row + 1]! < 0 && s === v[o + row + nz]! < 0 && s === v[o + row + nz + 1]! < 0) continue;
    let x = 0, y = 0, z = 0, m = 0;
    const edge = (a: number, b: number, c: number, d: number, e: number, g: number): void => { const s = v[at(i + a, j + b, k + c)]!, t = v[at(i + d, j + e, k + g)]!; if (s < 0 === t < 0) return; const u = s / (s - t); x += a + (d - a) * u; y += b + (e - b) * u; z += c + (g - c) * u; m++; };
    for (const a of [0, 1]) for (const b of [0, 1]) { edge(0, a, b, 1, a, b); edge(a, 0, b, a, 1, b); edge(a, b, 0, a, b, 1); }
    const q: V3 = [lo[0] + (i + x / m) * cell, lo[1] + (j + y / m) * cell, lo[2] + (k + z / m) * cell], N = slope(f, ...q, cell * 0.35);
    const open = Math.min(1, Math.max(0, f(q[0] + N[0] * deep, q[1] + N[1] * deep, q[2] + N[2] * deep) / deep));
    id[at(i, j, k)] = start + n++; p.pos.push(...q); p.nor.push(...N); p.col.push(...paint(q, N, open)); p.sway.push(0, 0, 0, 0);
  }
  for (let i = 1; i < nx - 1; i++) for (let j = 1; j < ny - 1; j++) for (let k = 1; k < nz - 1; k++) {
    const s = v[at(i, j, k)]! < 0, quad = (a: number, b: number, c: number, d: number): void => { p.idx.push(id[a]!, id[b]!, id[c]!, id[a]!, id[c]!, id[d]!); };
    if (s !== v[at(i + 1, j, k)]! < 0) quad(at(i, j, k), at(i, j - 1, k), at(i, j - 1, k - 1), at(i, j, k - 1));
    if (s !== v[at(i, j + 1, k)]! < 0) quad(at(i, j, k), at(i - 1, j, k), at(i - 1, j, k - 1), at(i, j, k - 1));
    if (s !== v[at(i, j, k + 1)]! < 0) quad(at(i, j, k), at(i - 1, j, k), at(i - 1, j - 1, k), at(i, j - 1, k));
  }
}
/** The same piece for his other side. */
export function flip(g: BufferGeometry): BufferGeometry {
  const o = g.clone(), i = o.index!.array;
  for (const k of ["position", "normal"]) { const a = o.getAttribute(k).array; for (let j = 2; j < a.length; j += 3) a[j]! *= -1; }
  for (let j = 0; j < i.length; j += 3) { const t = i[j]!; i[j] = i[j + 1]!; i[j + 1] = t; }
  return o;
}
/** Says which bones move each spot, and how much. */
export function rig(g: BufferGeometry, pull: (x: number, y: number, z: number) => [bone: number, share: number][]): BufferGeometry {
  const P = g.getAttribute("position"), I = new Uint16Array(P.count * 4), W = new Float32Array(P.count * 4);
  for (let i = 0; i < P.count; i++) pull(P.getX(i), P.getY(i), P.getZ(i)).forEach(([b, w], k) => { I[i * 4 + k] = b; W[i * 4 + k] = w; });
  g.setAttribute("skinIndex", new Uint16BufferAttribute(I, 4)); g.setAttribute("skinWeight", new Float32BufferAttribute(W, 4)); return g;
}

/* ------------------------------- his looks ------------------------------- */

export const SKIN = tint("#e6ad87"), RED = tint("#d67a5e"), SHADE = tint("#a96a4b"), PALE = tint("#f6d0ae"), HAIR = tint("#efebe2"), GREY = tint("#aaa59c"), WHITE = tint("#f7f4ec"), INK = tint("#17130f");
export const INNER: V3 = [0.06, 0.05, 0.07];

/** Weathered skin: ruddy patches, pale lumps, fine creases. */
export const flesh = (q: V3, ruddy = 0.3, seed = 0): V3 => { const a = rough(q[0] * 0.42 + seed, q[1] * 0.42, q[2] * 0.42), b = grit(q[0] * 2.1, q[1] * 2.1 + seed, q[2] * 2.1); return mix(mix(mix(SKIN, RED, ruddy * step01(0.35, 0.75, a)), PALE, step01(0.58, 0.8, 1 - a) * 0.35), SHADE, step01(0.62, 0.9, b) * 0.28); };

export interface Coat { a: string; b: string; trim: string; btn: string; plaid?: [string, string]; soft?: number }
export const COATS: Record<string, Coat> = {
  check: { a: "#3f78b4", b: "#1f4574", trim: "#c0432c", btn: "#e6c35a", plaid: ["#24497a", "#8db4dc"] },
  green: { a: "#4c7a45", b: "#294a2c", trim: "#24402a", btn: "#caa25a" },
  orange: { a: "#e07c22", b: "#a14e12", trim: "#f0d9a4", btn: "#f3e3b4" },
  red: { a: "#b92f28", b: "#741a1a", trim: "#efe7d6", btn: "#e9b93c" },
  royal: { a: "#6a3aa4", b: "#3b1c69", trim: "#e2b03a", btn: "#ffd75a" }
};

/** Cloth: folds that catch dirt, a visible weave, and the check if it has one. `u` runs along the cloth and `w` round it, in units. */
export function cloth(k: Coat, q: V3, u: number, w: number, seed = 0): { c: V3; fold: number } {
  const fold = rough(q[0] * 0.13 + seed, q[1] * 0.17, q[2] * 0.13), fine = grit(q[0] * 1.6 + seed, q[1] * 1.6, q[2] * 1.6);
  let c = mix(tint(k.a), tint(k.b), step01(0.62, 0.30, fold) * 0.75 + fine * 0.12);
  if (k.plaid) { const band = (x: number, at: number, wide: number): number => { const d = Math.abs((((x / 6.4 + at) % 1) + 1) % 1 - 0.5) * 6.4; return step01(wide + 0.35, wide - 0.1, d); }, D = tint(k.plaid[0]), L = tint(k.plaid[1]); c = mix(c, D, (band(u, 0, 1.0) + band(w, 0, 1.0)) * 0.42); c = mix(c, L, (band(u, 0.5, 0.18) + band(w, 0.5, 0.18)) * 0.62); }
  return { c, fold };
}
