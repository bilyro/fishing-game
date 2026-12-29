/* -------------------------------- FISH KIT ------------------------------
   What the creatures in designs.ts are built from. Units are body lengths: the
   snout is at x = 0.5 and the tail root near -0.33. One painting per fish holds its
   whole side, fins too; the skin and the fins both read it.                       */

export type Row = [x: number, top: number, bottom: number, half: number];
export interface Fin { x: number; y: number; z: number; long: number; wide: number; back: number; droop: number; at: [number, number, number, number]; beat: number }
/** `turn` shows it from further in front, for one whose head is the point of it. */
export interface Design { turn?: number; top?: number; alpha?: number; flap?: number; parts?: (p: Parts) => void; size?: number; body: Row[]; eye: { x: number; y: number; r: number; iris: string } | null; paint(c: CanvasRenderingContext2D): void; pair: Fin[]; eyeColor: [number, number, number]; scaly: number;
  /** How wet it shines, how much of a mirror its pale flanks are, scales to a body length, and how rough its solid pieces are. 0 to 1, but for `scales`. */
  gloss?: number; silver?: number; scales?: number; grain?: number }
/** The painting: pixels to a body length, its size, and where the middle of the fish is. The bottom 300 rows hold the side fins. */
export const PX = 1000, W = 1240, H = 1000, CY = 350;

export const curve = (rows: Row[], x: number): Row => {
  let i = 0; while (i < rows.length - 2 && x > rows[i + 1]![0]) i++;
  const a = rows[Math.max(0, i - 1)]!, b = rows[i]!, c = rows[i + 1]!, d = rows[Math.min(rows.length - 1, i + 2)]!, t = Math.min(1, Math.max(0, (x - b[0]) / (c[0] - b[0])));
  const h = (k: 1 | 2 | 3) => { const m0 = (c[k] - a[k]) / (c[0] - a[0]) * (c[0] - b[0]), m1 = (d[k] - b[k]) / (d[0] - b[0]) * (c[0] - b[0]), u = t * t, v = u * t; return (2 * v - 3 * u + 1) * b[k] + (v - 2 * u + t) * m0 + (3 * u - 2 * v) * c[k] + (v - u) * m1; };
  return [x, h(1), h(2), h(3)];
};

type V3 = [number, number, number];
type Hue = string | ((t: number, a: number) => string);
export interface Sway { y?: number; z?: number; phase?: number; k?: number; pow?: number }
const rgb = (h: string): V3 => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** Solid pieces in plain colours: arms, whiskers, spines, legs, shells. `glow` 0 to 1 keeps its colour in the dark. */
export class Parts {
  pos: number[] = []; nor: number[] = []; col: number[] = []; sway: number[] = []; idx: number[] = [];
  private grid(n: number, m: number, at: (i: number, j: number) => { p: V3; n: V3; c: string; s: number[] }): void {
    const o = this.pos.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const v = at(i, j); this.pos.push(...v.p); this.nor.push(...v.n); this.col.push(...rgb(v.c)); this.sway.push(...v.s); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * (m + 1) + j, b = a + m + 1; this.idx.push(a, b, a + 1, a + 1, b, b + 1); } }
  /** Any skin: f gives a point and a colour for u (0 to 1 along) and v (0 to 1 around). Light is worked out from its shape. */
  surf(n: number, m: number, f: (u: number, v: number) => { p: V3; c: string; s?: number[] }, glow = 0): this {
    const g: { p: V3; c: string; s?: number[] }[][] = []; for (let i = 0; i <= n; i++) { g.push([]); for (let j = 0; j <= m; j++) g[i]!.push(f(i / n, j / m)); }
    const h = g[n >> 1]!, shut = Math.hypot(...sub(h[0]!.p, h[m]!.p)) < 1e-4, N: V3[][] = []; let vote = 0; for (let i = 0; i <= n; i++) { N.push([]); const mid: V3 = [0, 1, 2].map((k) => g[i]!.slice(0, m).reduce((a, q) => a + q.p[k]!, 0) / m) as V3; for (let j = 0; j <= m; j++) { const a = sub(g[Math.min(n, i + 1)]![j]!.p, g[Math.max(0, i - 1)]![j]!.p), b = shut ? sub(g[i]![(j + 1) % m]!.p, g[i]![(j - 1 + m) % m]!.p) : sub(g[i]![Math.min(m, j + 1)]!.p, g[i]![Math.max(0, j - 1)]!.p), c = unit(cross(a, b)), d = sub(g[i]![j]!.p, mid); N[i]!.push(c); vote += Math.sign(c[0] * d[0] + c[1] * d[1] + c[2] * d[2]); } }
    const sg = vote < 0 ? -1 : 1; this.grid(n, m, (i, j) => { const q = g[i]![j]!, k = N[i]![j]!; return { p: q.p, n: [k[0] * sg, k[1] * sg, k[2] * sg], c: q.c, s: q.s ? [...q.s, glow] : [0, 0, 0, glow] }; }); return this; }
  /** A tube through points; `r` is its thickness from root to tip, `flat` squeezes it sideways. */
  tube(pts: V3[], r: [number, number] | ((t: number) => number), hue: Hue, w: Sway = {}, glow = 0, seg = 7, flat = 1): this {
    const n = Math.max(5, (pts.length - 1) * 7), R = typeof r === "function" ? r : (t: number) => r[0] + (r[1] - r[0]) * t;
    const C = (t: number): V3 => { const f = Math.min(0.99999, Math.max(0, t)) * (pts.length - 1), i = Math.floor(f), u = f - i, g = (k: number) => pts[Math.max(0, Math.min(pts.length - 1, k))]!, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return [0, 1, 2].map((q) => 0.5 * (2 * b[q]! + (c[q]! - a[q]!) * u + (2 * a[q]! - 5 * b[q]! + 4 * c[q]! - d[q]!) * u * u + (3 * b[q]! - a[q]! - 3 * c[q]! + d[q]!) * u * u * u)) as V3; };
    this.grid(n, seg, (i, j) => { const t = i / n, p = C(t), d = unit(sub(C(t + 0.02), C(t - 0.02))), ref: V3 = Math.abs(d[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], u = unit(cross(d, ref)), v = cross(d, u), a = j / seg * Math.PI * 2, q = R(t) * (t > 0.86 ? Math.sqrt(Math.max(0.001, 1 - ((t - 0.86) / 0.14) ** 2)) : 1), N = unit([0, 1, 2].map((k) => u[k]! * Math.cos(a) + v[k]! * Math.sin(a)) as V3), A = t ** (w.pow ?? 1.4);
      return { p: [0, 1, 2].map((k) => p[k]! + q * (u[k]! * Math.cos(a) + v[k]! * Math.sin(a) * flat)) as V3, n: N, c: typeof hue === "string" ? hue : hue(t, a), s: [(w.y ?? 0) * A, (w.z ?? 0) * A, (w.phase ?? 0) - t * (w.k ?? 3), glow] }; });
    return this; }
  ball(c: V3, r: V3, hue: Hue, glow = 0, w: Sway = {}, seg = 14, turn = 0): this {
    const ct = Math.cos(turn), st = Math.sin(turn), rot = (v: V3): V3 => [v[0] * ct - v[1] * st, v[0] * st + v[1] * ct, v[2]];
    this.grid(Math.round(seg * 0.7), seg, (i, j) => { const a = i / Math.round(seg * 0.7) * Math.PI, b = j / seg * Math.PI * 2, e: V3 = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)], q = rot([e[0] * r[0], e[1] * r[1], e[2] * r[2]]);
      return { p: [c[0] + q[0], c[1] + q[1], c[2] + q[2]], n: unit(rot([e[0] / r[0], e[1] / r[1], e[2] / r[2]])), c: typeof hue === "string" ? hue : hue(e[1], b), s: [w.y ?? 0, w.z ?? 0, w.phase ?? 0, glow] }; });
    return this; }
  /** A turned shape: [radius, height] from top to bottom, about an axis leaning by `turn`. */
  lathe(c: V3, raw: [number, number][], hue: Hue, turn = 0, glow = 0, seg = 24, squash = 1): this {
    const rows: [number, number][] = []; if (raw.length > 20) rows.push(...raw); else for (let i = 0; i < raw.length - 1; i++) for (let k = 0; k < 4 + (i === raw.length - 2 ? 1 : 0); k++) { const t = k / 4, g = (j: number) => raw[Math.max(0, Math.min(raw.length - 1, j))]!, f = (q: 0 | 1) => { const [a, b, e, d] = [g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q]]; return 0.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - d) * t * t + (3 * b - a - 3 * e + d) * t * t * t); }; rows.push([Math.max(0.001, f(0)), f(1)]); }
    const ct = Math.cos(turn), st = Math.sin(turn), n = rows.length - 1; this.grid(n, seg, (i, j) => { const [r, h] = rows[i]!, A = rows[Math.max(0, i - 1)]!, B = rows[Math.min(n, i + 1)]!, a = j / seg * Math.PI * 2, dr = B[0] - A[0], dh = B[1] - A[1], l = Math.hypot(dr, dh) || 1, q: V3 = [r * Math.cos(a), h, r * Math.sin(a) * squash], N: V3 = [-dh / l * Math.cos(a), dr / l, -dh / l * Math.sin(a)];
      return { p: [c[0] + q[0] * ct - q[1] * st, c[1] + q[0] * st + q[1] * ct, c[2] + q[2]], n: [N[0] * ct - N[1] * st, N[0] * st + N[1] * ct, N[2]], c: typeof hue === "string" ? hue : hue(i / n, a), s: [0, 0, 0, glow] }; });
    return this; }
  spike(at: V3, dir: V3, long: number, r: number, hue: Hue, glow = 0): this { return this.tube([at, [at[0] + dir[0] * long / 2, at[1] + dir[1] * long / 2, at[2] + dir[2] * long / 2], [at[0] + dir[0] * long, at[1] + dir[1] * long, at[2] + dir[2] * long]], [r, r * 0.08], hue, {}, glow, 6); }
  eye(c: V3, r: number, iris: string, sd = 1): this { this.ball(c, [r, r, r * 0.9], "#f4f1e6", 0.25); this.ball([c[0], c[1], c[2] + sd * r * 0.45], [r * 0.72, r * 0.72, r * 0.62], iris, 0.25); this.ball([c[0], c[1], c[2] + sd * r * 0.72], [r * 0.46, r * 0.46, r * 0.42], "#0c0b10"); return this.ball([c[0] + r * 0.2, c[1] + r * 0.24, c[2] + sd * r * 1.08], [r * 0.14, r * 0.14, r * 0.08], "#ffffff", 1); }
}

export type C = CanvasRenderingContext2D;
export const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export const shape = (c: C, p: number[][], close = true) => { c.beginPath(); c.moveTo(p[0]![0]!, p[0]![1]!); for (const q of p.slice(1)) q.length === 2 ? c.lineTo(q[0]!, q[1]!) : q.length === 4 ? c.quadraticCurveTo(q[0]!, q[1]!, q[2]!, q[3]!) : c.bezierCurveTo(q[0]!, q[1]!, q[2]!, q[3]!, q[4]!, q[5]!); if (close) c.closePath(); };
export const grad = (c: C, y0: number, y1: number, stops: [number, string][]) => { const g = c.createLinearGradient(0, y0, 0, y1); for (const [k, v] of stops) g.addColorStop(k, v); return g; };
/** Fin rays fanning from a to b, clipped to the shape just filled. Each forks on its way out, and the skin between them thins until water shows through. */
export const rays = (c: C, from: number[][], to: number[][], n: number, col: string, w: number, thin = 0.34) => {
  const L = (p: number[][], t: number): number[] => [p[0]![0]! + (p[1]![0]! - p[0]![0]!) * t, p[0]![1]! + (p[1]![1]! - p[0]![1]!) * t], a = L(from, 0.5), b = L(to, 0.5), far = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!), wash = (s: [number, string][]) => { const g = c.createLinearGradient(a[0]!, a[1]!, b[0]!, b[1]!); for (const [k, v] of s) g.addColorStop(k, v); c.fillStyle = g; c.fillRect(Math.min(a[0]!, b[0]!) - far * 2 - 1e3 * w, Math.min(a[1]!, b[1]!) - far * 2 - 1e3 * w, far * 5 + 2e3 * w, far * 5 + 2e3 * w); };
  c.save(); c.clip(); c.globalCompositeOperation = "source-atop"; wash([[0, "rgba(8,10,20,.34)"], [0.35, "rgba(8,10,20,.06)"], [0.75, "rgba(255,255,255,.05)"], [1, "rgba(255,255,255,.16)"]]);
  if (thin) { c.globalCompositeOperation = "destination-out"; wash([[0, "rgba(0,0,0,0)"], [0.25, `rgba(0,0,0,${thin * 0.35})`], [0.9, `rgba(0,0,0,${thin})`]]); }
  c.globalCompositeOperation = "source-over"; c.lineCap = "round";
  const one = (t: number, k0: number, k1: number, off: number, hue: string, wide: number, slip: number): void => { const p = L(from, t), q = L(to, t), mx = (p[0]! + q[0]!) / 2 - w * 2.9, my = (p[1]! + q[1]!) / 2, l = Math.hypot(q[0]! - p[0]!, q[1]! - p[1]!) || 1, nx = -(q[1]! - p[1]!) / l, ny = (q[0]! - p[0]!) / l, at = (k: number): number[] => { const u = 1 - k, s = off * Math.max(0, (k - 0.45) / 0.55) + slip; return [u * u * p[0]! + 2 * u * k * mx + k * k * q[0]! + nx * s, u * u * p[1]! + 2 * u * k * my + k * k * q[1]! + ny * s]; };
    c.beginPath(); for (let i = 0; i <= 10; i++) { const v = at(k0 + (k1 - k0) * i / 10); i ? c.lineTo(v[0]!, v[1]!) : c.moveTo(v[0]!, v[1]!); } c.strokeStyle = hue; c.lineWidth = wide; c.stroke(); };
  for (let i = 0; i <= n; i++) { const t = i / n, gap = far / n * 0.26; one(t, 0, 1, 0, "rgba(255,255,255,.17)", w * 0.55, w * 0.7); one(t, 0, 0.62, 0, col, w * 0.95, 0); for (const s of [-1, 1]) one(t, 0.45, 1, s * gap, col, w * 0.55, 0);
    c.save(); c.setLineDash([w * 0.4, w * 1.5]); c.lineCap = "butt"; one(t, 0.35, 0.95, 0, "rgba(255,255,255,.10)", w * 0.9, 0); c.restore(); }
  c.restore(); };
export const bodyPath = (c: C, rows: Row[], out = 0.0015) => { c.beginPath(); const x0 = rows[0]![0], x1 = rows[rows.length - 1]![0]; for (let i = 0; i <= 80; i++) { const r = curve(rows, x0 + (x1 - x0) * i / 80); i ? c.lineTo(r[0] + (i === 80 ? out : 0), r[1] + out) : c.moveTo(r[0], r[1]); } for (let i = 80; i >= 0; i--) { const r = curve(rows, x0 + (x1 - x0) * i / 80); c.lineTo(r[0], r[2] - (i ? out : 0)); } c.closePath(); };
/** A side fin in its own corner of the painting: root on the left, pixels. */
export const sideFin = (c: C, x: number, y: number, w: number, h: number, fill: string, ray: string, edge: string | null, sharp: number) => { c.save(); c.setTransform(size, 0, 0, size, 0, 0); shape(c, [[x + 2, y + h * 0.34], [x + w * 0.5, y + h * (0.02 - sharp * 0.02), x + w * 0.97, y + h * (0.30 + sharp * 0.1)], [x + w * (1.02 - sharp * 0.1), y + h * 0.8, x + w * (0.66 - sharp * 0.25), y + h * 0.95], [x + w * 0.25, y + h * 0.95, x + 2, y + h * 0.68]]); c.fillStyle = fill; c.fill(); if (edge) { c.save(); c.clip(); c.strokeStyle = edge; c.lineWidth = w * 0.16; c.beginPath(); c.moveTo(x + w * 0.55, y); c.bezierCurveTo(x + w * 1.1, y + h * 0.1, x + w * 1.1, y + h * 0.8, x + w * 0.45, y + h * 1.02); c.stroke(); c.restore(); shape(c, [[x + 2, y + h * 0.34], [x + w * 0.5, y + h * (0.02 - sharp * 0.02), x + w * 0.97, y + h * (0.30 + sharp * 0.1)], [x + w * (1.02 - sharp * 0.1), y + h * 0.8, x + w * (0.66 - sharp * 0.25), y + h * 0.95], [x + w * 0.25, y + h * 0.95, x + 2, y + h * 0.68]]); } rays(c, [[x, y + h * 0.4], [x, y + h * 0.62]], [[x + w, y + h * 0.05], [x + w * 0.7, y + h]], 11, ray, 2.2, 0.30); c.restore(); };

/** Lets the skin run softly into the tail. */
export const join = (c: C, rgb: string, x0: number, x1: number) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.3, `rgba(${rgb},.9)`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x0 - 0.02, -0.2, x1 - x0 + 0.02, 0.4); };
export const line = (c: C, p: number[][], col: string, w: number) => { shape(c, p, false); c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.stroke(); };

/** A patch of colour with soft edges. Drawn tiny and stretched, because Safari has no canvas blur. */
let scrap: HTMLCanvasElement | null = null;
export const soft = (c: C, hue: string | CanvasGradient, p: number[][], blur = 9): void => {
  const q = blur * 1.5 / PX, xs = p.flatMap((v) => v.filter((_, i) => i % 2 === 0)), ys = p.flatMap((v) => v.filter((_, i) => i % 2 === 1));
  const x0 = Math.min(...xs) - q * 3, y0 = Math.min(...ys) - q * 3, w = Math.ceil((Math.max(...xs) - x0) / q) + 3, h = Math.ceil((Math.max(...ys) - y0) / q) + 3;
  scrap ??= document.createElement("canvas"); scrap.width = w; scrap.height = h;
  const s = scrap.getContext("2d")!; s.setTransform(1 / q, 0, 0, 1 / q, -x0 / q, -y0 / q);
  shape(s, p); s.fillStyle = hue; s.fill();
  c.imageSmoothingQuality = "high"; c.drawImage(scrap, x0, y0, w * q, h * q);
};

let size = 1;
/** Paints a design; `k` is how fine, 1 for 1000 pixels to a body length. */
export function paint(d: Design, k: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  if (!d.body.length) { c.width = c.height = 1; return c; }      // all solid pieces, with colours of their own
  c.width = W * k; c.height = H * k; size = k;
  const x = c.getContext("2d")!; x.setTransform(PX * k, 0, 0, -PX * k, W / 2 * k, CY * k);
  d.paint(x);
  return c;
}
