import {
  BoxGeometry, BufferGeometry, ConeGeometry, CylinderGeometry, IcosahedronGeometry, SphereGeometry, TorusGeometry, Vector3
} from "three";
import type { AnySpecies, CreatureShape } from "../types";
import { clamp, mixHex } from "../util";
import { GeoBuilder, loft, tube } from "./geo";
import type { Paint, Station } from "./geo";

/* --------------------------- CREATURE MODELS -----------------------------
   Every creature is built here, nose toward +x and about one unit long. One
   builder per body plan; the options are what make a species itself.       */

type V3 = [number, number, number];
const light = (c: string, t: number) => mixHex(c, "#ffffff", t);
const dark = (c: string, t: number) => mixHex(c, "#000000", t);

/** Tail-led swimming: nothing at the nose, most at the tail. */
const swim = (amp: number) => (v: Vector3): V3 => [amp * Math.pow(clamp(0.5 - v.x, 0, 1.1), 1.7), 0, 0];

function eyes(b: GeoBuilder, x: number, y: number, z: number, r: number, amp = 0, white = "#f7fbff"): void {
  for (const s of [-1, 1]) {
    b.add(new SphereGeometry(r, 7, 5), white, { at: [x, y, s * z], move: swim(amp) });
    b.add(new SphereGeometry(r * 0.62, 6, 5), "#0d1118", { at: [x + r * 0.28, y, s * (z + r * 0.52)], move: swim(amp) });
  }
}

interface FishOptions {
  height: number; width: number; amp?: number; back?: string; belly?: string; fin?: string;
  /** Body outline: `blunt` pushes the deepest point toward the head. */
  blunt?: number; tail?: "fork" | "fan" | "point"; tailSize?: number;
  dorsal?: "sail" | "low" | "ribbon"; pattern?: (t: number, c: Vector3, base: string) => string;
  /** Eel-shaped: the same thickness nearly all the way along. */
  long?: boolean;
  eye?: number; extra?: (b: GeoBuilder, mv: (v: Vector3) => V3) => void;
}

function fish(s: AnySpecies, o: FishOptions): BufferGeometry {
  const b = new GeoBuilder(), mv = swim(o.amp ?? 0.16);
  const back = o.back ?? dark(s.color, 0.18), belly = o.belly ?? light(s.color, 0.5), fin = o.fin ?? s.accent;
  const x0 = -0.30, x1 = 0.5, n = 15, H = o.height / 2, W = o.width / 2, e = o.blunt ?? 1.3;
  const profile = (t: number) => o.long
    ? Math.min(1, 0.25 + t * 2.4, 0.42 + (1 - t) * 4.5)
    : Math.pow(Math.sin(Math.PI * Math.pow(clamp(t, 0.02, 0.98), e)), 0.68);
  const stations: Station[] = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, p = Math.max(profile(t), t < 0.5 ? 0.24 : 0.16);
    return { x: x0 + (x1 - x0) * t, up: H * p, down: H * p * 0.95, side: W * p };
  });
  const paint: Paint = (c) => {
    const t = (c.x - x0) / (x1 - x0);
    const base = c.y > H * 0.42 ? back : c.y < -H * 0.36 ? belly : s.color;
    return o.pattern ? o.pattern(t, c, base) : base;
  };
  b.add(loft(stations, 10), paint, { move: mv });

  const ts = o.tailSize ?? 1, th = Math.max(0.12, o.height * 0.55) * ts, tx = x0 + 0.03;
  if (o.tail === "fan") b.fan([[tx, 0, 0], [tx - 0.10, th, 0], [tx - 0.20, th * 0.72, 0], [tx - 0.225, 0, 0], [tx - 0.20, -th * 0.72, 0], [tx - 0.10, -th, 0]], fin, { move: mv });
  else if (o.tail === "point") b.fan([[tx + 0.05, H * 0.3, 0], [tx - 0.21, 0, 0], [tx + 0.05, -H * 0.3, 0]], fin, { move: mv });
  else {
    b.fan([[tx, 0.02, 0], [tx - 0.21, th, 0], [tx - 0.12, 0, 0]], fin, { move: mv });
    b.fan([[tx, -0.02, 0], [tx - 0.12, 0, 0], [tx - 0.21, -th, 0]], dark(fin, 0.12), { move: mv });
  }

  const d = o.dorsal ?? "sail";
  if (d === "ribbon") {
    b.fan([[0.26, H * 0.8, 0], [0.18, H * 1.55, 0], [-0.10, H * 1.7, 0], [x0, H * 1.0, 0], [x0, 0, 0]], fin, { move: mv });
    b.fan([[0.02, -H * 0.8, 0], [-0.08, -H * 1.45, 0], [x0, -H * 0.9, 0], [x0, 0, 0]], dark(fin, 0.1), { move: mv });
  } else {
    const k = d === "sail" ? 1 : 0.55;
    b.fan([[0.20, H * 0.80, 0], [0.09, H * (0.95 + 0.62 * k), 0], [-0.08, H * (0.90 + 0.45 * k), 0], [-0.21, H * 0.36, 0], [0, H * 0.3, 0]], fin, { move: mv });
    b.fan([[0.0, -H * 0.85, 0], [-0.09, -H * (0.9 + 0.5 * k), 0], [-0.20, -H * 0.32, 0], [-0.05, -H * 0.3, 0]], dark(fin, 0.1), { move: mv });
  }
  for (const side of [-1, 1]) {
    b.fan([[0.19, -H * 0.12, side * W * 0.92], [0.05, -H * 0.05, side * (W + 0.09)], [0.03, -H * 0.55, side * (W + 0.08)], [0.13, -H * 0.42, side * W * 0.9]],
          light(fin, 0.12), { move: (v) => [mv(v)[0], clamp((Math.abs(v.z) - W) / 0.09, 0, 1) * 0.035, 0] });
  }
  const er = o.eye ?? clamp(o.height * 0.10, 0.018, 0.042);
  eyes(b, 0.345, H * 0.24, W * Math.max(0.35, profile(0.81)) * 0.92, er, o.amp ?? 0.16);
  o.extra?.(b, mv);
  return b.build();
}

const bands = (at: number[], half: number, color: string) => (t: number, _c: Vector3, base: string) =>
  at.some((a) => Math.abs(t - a) < half) ? color : base;

interface SharkOptions { height: number; width: number; belly?: string; hammer?: boolean; stripes?: boolean; spikes?: boolean; teeth?: boolean; glow?: string; }

function shark(s: AnySpecies, o: SharkOptions): BufferGeometry {
  const b = new GeoBuilder(), mv = swim(0.15), H = o.height / 2, W = o.width / 2, belly = o.belly ?? "#eef3f6";
  const prof: [number, number][] = [[-0.36, 0.17], [-0.26, 0.32], [-0.12, 0.66], [0.04, 0.95], [0.16, 1], [0.28, 0.88], [0.38, 0.62], [0.46, 0.32], [0.5, 0.06]];
  b.add(loft(prof.map(([x, p]) => ({ x, up: H * p, down: H * p * 0.85, side: W * p, y: x > 0.3 ? (x - 0.3) * 0.06 : 0 })), 10), (c) => {
    if (c.y < -H * 0.22) return belly;
    if (o.stripes && c.y > -H * 0.1 && Math.sin(c.x * 62) > 0.35) return s.accent;
    return c.y > H * 0.5 ? dark(s.color, 0.14) : s.color;
  }, { move: mv });
  b.fan([[-0.33, 0.02, 0], [-0.42, 0.13, 0], [-0.5, 0.235, 0], [-0.445, 0.05, 0], [-0.42, 0, 0]], s.accent, { move: mv });
  b.fan([[-0.33, -0.01, 0], [-0.42, 0, 0], [-0.47, -0.125, 0], [-0.40, -0.06, 0]], s.accent, { move: mv });
  // Thick, swept dorsal fin, so it still reads when the body turns.
  const wedge = (x: number, y: number, len: number, h: number, th: number) => {
    const top: V3 = [x - len * 0.62, y + h, 0], f: V3 = [x + len * 0.5, y - 0.012, 0], r: V3 = [x - len * 0.5, y - 0.02, 0];
    b.fan([f, top, r, [x - len * 0.1, y - 0.02, th]], s.accent, { move: mv });
    b.fan([f, [x - len * 0.1, y - 0.02, -th], r, top], dark(s.accent, 0.12), { move: mv });
  };
  wedge(0.07, H * 0.94, 0.17, 0.135, 0.016);
  wedge(-0.235, H * 0.36, 0.07, 0.045, 0.008);
  for (const k of [-1, 1]) {
    b.fan([[0.18, -H * 0.42, k * W * 0.8], [0.05, -H * 0.42 - 0.07, k * (W + 0.17)], [0.0, -H * 0.42 - 0.075, k * (W + 0.17)], [0.06, -H * 0.42, k * W * 0.8]],
          s.accent, { move: (v) => [mv(v)[0], clamp((Math.abs(v.z) - W) / 0.17, 0, 1) * 0.014, 0] });
    for (let i = 0; i < 4; i++) b.add(new BoxGeometry(0.005, H * 0.62, 0.004), dark(s.color, 0.55), { at: [0.225 + i * 0.022, 0.0, k * W * (0.985 - i * 0.035)], rot: [0, 0, -0.18] });
  }
  if (o.hammer) {
    b.add(loft([{ x: -0.19, up: 0.018, down: 0.014, side: 0.036 }, { x: 0, up: 0.034, down: 0.026, side: 0.052 }, { x: 0.19, up: 0.018, down: 0.014, side: 0.036 }], 8),
          (c) => (c.y < -0.004 ? belly : s.color), { at: [0.455, 0.012, 0], rot: [0, Math.PI / 2, 0] });
    for (const k of [-1, 1]) b.add(new SphereGeometry(0.017, 7, 5), "#0d1118", { at: [0.465, 0.015, k * 0.192] });
  } else eyes(b, 0.375, H * 0.24, W * 0.60, 0.0135, 0, o.glow ?? "#dfe7ec");
  if (o.teeth) {
    b.add(new BoxGeometry(0.10, 0.012, W * 1.0), "#5a1c24", { at: [0.392, -H * 0.36, 0], rot: [0, 0, 0.14] });
    for (let i = 0; i < 6; i++) for (const k of [-1, 1]) b.add(new ConeGeometry(0.007, 0.022, 3), "#ffffff", { at: [0.352 + i * 0.017, -H * 0.36 + i * 0.0022, k * W * (0.54 - i * 0.055)], rot: [Math.PI, 0, 0] });
  }
  if (o.spikes) {
    for (let i = 0; i < 8; i++) b.add(new ConeGeometry(0.012, 0.055, 4), s.accent, { at: [0.30 - i * 0.075, H * (0.98 - Math.abs(i - 2) * 0.12), 0], rot: [0, 0, 0.5], move: mv, extra: [0, 0.8] });
    for (let i = 0; i < 9; i++) for (const k of [-1, 1]) b.add(new SphereGeometry(0.010, 5, 4), o.glow ?? s.accent, { at: [0.30 - i * 0.065, -H * 0.05, k * W * (0.95 - Math.abs(i - 2) * 0.095)], move: mv, extra: [0, 1] });
  }
  return b.build();
}

function marlin(s: AnySpecies): BufferGeometry {
  const b = new GeoBuilder(), mv = swim(0.13), H = 0.085, W = 0.055;
  const prof: [number, number][] = [[-0.34, 0.16], [-0.22, 0.42], [-0.05, 0.82], [0.08, 1], [0.18, 0.9], [0.26, 0.55], [0.31, 0.22]];
  b.add(loft(prof.map(([x, p]) => ({ x, up: H * p, down: H * p, side: W * p })), 10),
        (c) => (c.y < -H * 0.25 ? "#e8f1f8" : c.y > H * 0.35 ? s.accent : Math.sin(c.x * 58) > 0.62 ? light(s.color, 0.45) : s.color), { move: mv });
  b.add(new ConeGeometry(0.016, 0.21, 6), s.accent, { at: [0.40, 0.004, 0], rot: [0, 0, -Math.PI / 2] });
  const sail: V3[] = [[0.17, H * 0.75, 0], [0.13, H + 0.125, 0], [0.05, H + 0.105, 0], [-0.04, H + 0.07, 0], [-0.15, H + 0.03, 0], [-0.24, H * 0.35, 0], [0, H * 0.4, 0]];
  b.fan(sail, mixHex(s.accent, s.color, 0.35), { move: mv });
  b.fan([[-0.32, 0.01, 0], [-0.44, 0.15, 0], [-0.5, 0.20, 0], [-0.41, 0, 0]], s.accent, { move: mv });
  b.fan([[-0.32, -0.01, 0], [-0.41, 0, 0], [-0.5, -0.20, 0], [-0.44, -0.15, 0]], s.accent, { move: mv });
  for (const k of [-1, 1]) b.fan([[0.17, -0.03, k * W * 0.85], [0.02, -0.10, k * (W + 0.08)], [0.11, -0.04, k * W * 0.9]], s.accent, { move: (v) => [0, clamp((Math.abs(v.z) - W) / 0.08, 0, 1) * 0.02, 0] });
  eyes(b, 0.235, 0.014, W * 0.60, 0.016);
  return b.build();
}

function angler(s: AnySpecies): BufferGeometry {
  const b = new GeoBuilder(), mv = swim(0.14), top = "#4c6b7c";
  const prof: [number, number, number][] = [[-0.34, 0.03, 0.02], [-0.22, 0.075, 0.05], [-0.06, 0.17, 0.12], [0.12, 0.235, 0.18], [0.28, 0.22, 0.19], [0.38, 0.13, 0.15]];
  b.add(loft(prof.map(([x, h, w]) => ({ x, up: h, down: h * 0.8, side: w })), 10), (c) => (c.y > 0.09 ? top : c.y < -0.09 ? light(s.color, 0.18) : s.color), { move: mv });
  b.add(new IcosahedronGeometry(1, 1), "#6d2436", { at: [0.33, -0.035, 0], scale: [0.10, 0.085, 0.135] });                       // open mouth
  b.add(loft([{ x: 0.10, up: 0.03, down: 0.05, side: 0.14 }, { x: 0.30, up: 0.022, down: 0.045, side: 0.17 }, { x: 0.45, up: 0.012, down: 0.02, side: 0.09 }], 8), s.color, { at: [0, -0.13, 0], rot: [0, 0, 0.12] });
  for (let i = 0; i < 9; i++) {
    const a = (i / 8 - 0.5) * 2.5, x = 0.30 + Math.cos(a) * 0.125, z = Math.sin(a) * 0.145;
    b.add(new ConeGeometry(0.011, 0.075, 4), "#f6fbff", { at: [x, -0.055, z], rot: [0, 0, 0.1] });
    if (i % 2) b.add(new ConeGeometry(0.010, 0.055, 4), "#f6fbff", { at: [x - 0.01, 0.045, z * 0.95], rot: [Math.PI, 0, 0] });
  }
  b.fan([[-0.31, 0, 0], [-0.46, 0.13, 0], [-0.5, 0.05, 0], [-0.5, -0.05, 0], [-0.46, -0.13, 0]], s.accent, { move: mv });
  b.fan([[0, 0.17, 0], [-0.10, 0.25, 0], [-0.22, 0.13, 0], [-0.2, 0.05, 0]], s.accent, { move: mv });
  for (const k of [-1, 1]) b.fan([[0.06, -0.03, k * 0.13], [-0.08, 0.02, k * 0.24], [-0.09, -0.08, k * 0.23]], s.accent, { move: (v) => [0, clamp((Math.abs(v.z) - 0.13) / 0.1, 0, 1) * 0.03, 0] });
  b.add(tube([[0.16, 0.21, 0], [0.24, 0.36, 0], [0.38, 0.41, 0], [0.47, 0.33, 0]], 0.011, 0.006, 5), top);
  b.add(new IcosahedronGeometry(0.036, 1), s.accent, { at: [0.475, 0.305, 0], extra: [0, 2.2] });
  eyes(b, 0.29, 0.125, 0.135, 0.028);
  return b.build();
}

function puffer(s: AnySpecies, lion: boolean): BufferGeometry {
  if (lion) {
    return fish(s, { height: 0.30, width: 0.17, fin: "#ffd9b8", back: "#b0301f", belly: "#ffd9c2", tail: "fan", dorsal: "low",
      pattern: (t, _c, base) => (Math.sin(t * 34) > 0.1 ? "#fff0e2" : base),
      extra: (b, mv) => {
        for (let i = 0; i < 9; i++) {                 // long banded spines
          const x = 0.24 - i * 0.052;
          b.add(new ConeGeometry(0.009, 0.26, 4), (c) => (Math.sin(c.y * 90) > 0 ? "#ff5a3c" : "#fff0e2"), { at: [x, 0.24 - Math.abs(i - 3) * 0.012, 0], rot: [0, 0, 0.12 + i * 0.09], move: mv, extra: [0.25, 0] });
          for (const k of [-1, 1]) b.fan([[0.16, -0.02, k * 0.08], [0.10 - i * 0.045, 0.13 - i * 0.045, k * (0.28 - i * 0.008)], [0.08 - i * 0.045, 0.10 - i * 0.045, k * (0.25 - i * 0.008)]],
            i % 2 ? "#ff5a3c" : "#fff0e2", { move: (v) => [0, clamp((Math.abs(v.z) - 0.08) / 0.2, 0, 1) * 0.02, 0], extra: [0.25, 0] });
        }
      } });
  }
  const b = new GeoBuilder(), r = 0.27, mv = swim(0.10);
  b.add(new IcosahedronGeometry(r, 2), (c) => (c.y < -0.07 ? "#fff8e2" : c.y > 0.12 && Math.sin(c.x * 40) * Math.cos(c.z * 40) > 0.1 ? s.accent : s.color), { at: [0.06, 0, 0], scale: [1.14, 0.92, 0.95], extra: [0.5, 0] });
  const spikes = new IcosahedronGeometry(1, 1).getAttribute("position"), seen = new Set<string>();
  for (let i = 0; i < spikes.count; i++) {
    const v = new Vector3().fromBufferAttribute(spikes, i).normalize(), key = v.toArray().map((n) => n.toFixed(2)).join();
    if (seen.has(key) || v.x > 0.86) continue;
    seen.add(key);
    const at: V3 = [0.06 + v.x * r * 1.17, v.y * r * 0.95, v.z * r * 0.98];
    const rz = Math.atan2(v.y, Math.hypot(v.x, v.z)) - Math.PI / 2, ry = Math.atan2(-v.z, v.x);
    const g = new ConeGeometry(0.015, 0.075, 4); g.rotateZ(rz); g.rotateY(ry);
    b.add(g, s.accent, { at, extra: [0.72, 0] });
  }
  b.fan([[-0.22, 0, 0], [-0.40, 0.12, 0], [-0.44, 0, 0], [-0.40, -0.12, 0]], s.accent, { move: mv });
  b.fan([[-0.06, 0.24, 0], [-0.16, 0.33, 0], [-0.21, 0.17, 0]], s.accent, { extra: [0.5, 0] });
  for (const k of [-1, 1]) b.fan([[0.08, 0, k * 0.24], [-0.06, 0.06, k * 0.34], [-0.06, -0.08, k * 0.34]], s.accent, { move: (v) => [0, clamp((Math.abs(v.z) - 0.24) / 0.1, 0, 1) * 0.04, 0], extra: [0.5, 0] });
  b.add(new TorusGeometry(0.032, 0.014, 5, 8), "#d99a5a", { at: [0.365, -0.03, 0], rot: [0, Math.PI / 2, 0], extra: [0.5, 0] });
  for (const k of [-1, 1]) {
    b.add(new SphereGeometry(0.058, 8, 6), "#f7fbff", { at: [0.245, 0.085, k * 0.165], extra: [0.5, 0] });
    b.add(new SphereGeometry(0.036, 7, 5), "#0d1118", { at: [0.262, 0.087, k * 0.195], extra: [0.5, 0] });
  }
  return b.build();
}

type Mollusc = "squid" | "cuttle" | "octopus";
function squid(s: AnySpecies, kind: Mollusc, glow = false): BufferGeometry {
  const b = new GeoBuilder(), arms = kind === "octopus" ? 8 : 9, reach = kind === "cuttle" ? 0.24 : kind === "octopus" ? 0.46 : 0.40;
  const neck = kind === "octopus" ? 0.02 : -0.10, pale = light(s.color, 0.35);
  if (kind === "octopus") {
    b.add(new IcosahedronGeometry(1, 2), (c) => (Math.sin(c.x * 50) * Math.cos(c.y * 44) > 0.45 ? pale : s.color), { at: [0.27, 0.06, 0], scale: [0.23, 0.20, 0.19], rot: [0, 0, 0.25] });
    b.add(new IcosahedronGeometry(1, 1), s.color, { at: [0.08, 0, 0], scale: [0.12, 0.11, 0.12] });
  } else {
    const w = kind === "cuttle" ? 0.13 : 0.105, l = 0.5;
    b.add(loft([[neck, 0.62], [0.02, 0.95], [0.16, 1], [0.32, 0.72], [0.43, 0.34], [l, 0.04]].map(([x, p]) => ({ x: x!, up: w * p!, down: w * p!, side: w * p! * (kind === "cuttle" ? 0.75 : 0.95) })), 9),
          (c) => (kind === "cuttle" && Math.sin(c.x * 60 + c.y * 14) > 0.35 ? s.accent : c.y < -w * 0.4 ? pale : s.color));
    for (const k of [-1, 1]) {
      const flap = (v: Vector3): V3 => [0, clamp((Math.abs(v.z) - 0.04) / 0.16, 0, 1) * 0.035, 0];
      if (kind === "cuttle") b.fan([[0.18, 0, k * 0.08], [0.46, 0, k * 0.05], [0.36, 0, k * 0.17], [0.14, 0, k * 0.19], [-0.06, 0, k * 0.14]], pale, { move: flap });
      else b.fan([[0.24, 0, k * 0.05], [0.5, 0, k * 0.015], [0.40, 0, k * 0.21], [0.30, 0, k * 0.17]], s.accent, { move: flap });
    }
    b.add(new IcosahedronGeometry(1, 1), s.color, { at: [neck - 0.03, 0, 0], scale: [0.075, 0.085, 0.09] });
  }
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * Math.PI * 2, long = kind !== "octopus" && i % 4 === 1 ? 1.12 : 1, r = kind === "octopus" ? 0.09 : 0.045, sp = kind === "octopus" ? 0.21 : 0.10;
    const pt = (t: number): V3 => [neck - 0.03 - reach * long * t, Math.cos(a) * (r + sp * Math.sin(t * 2.2)), Math.sin(a) * (r + sp * Math.sin(t * 2.2))];
    b.add(tube([0, 0.25, 0.5, 0.75, 1].map(pt), kind === "octopus" ? 0.036 : 0.019, 0.005, 5), (c) => (i % 2 ? s.accent : c.x < neck - reach * 0.7 ? pale : s.color),
          { move: (v) => [0, 0, Math.pow(clamp((neck - v.x) / reach, 0, 1.2), 1.4) * 0.055], extra: glow ? (v) => [0, clamp((neck - v.x) / reach, 0, 1)] : [0, 0] });
  }
  if (glow) for (let i = 0; i < 6; i++) for (const k of [-1, 1]) b.add(new SphereGeometry(0.011, 5, 4), "#e0c6ff", { at: [0.02 + i * 0.065, 0.015, k * (0.103 - Math.max(0, i - 2) * 0.018)], extra: [0, 1.6] });
  const ex = kind === "octopus" ? 0.09 : neck - 0.02;
  eyes(b, ex, kind === "octopus" ? 0.10 : 0.015, kind === "octopus" ? 0.145 : 0.075, 0.034);
  return b.build();
}

function ray(s: AnySpecies, kind: "sting" | "manta" | "void"): BufferGeometry {
  const b = new GeoBuilder(), span = kind === "sting" ? 0.36 : 0.52, belly = kind === "void" ? "#7a55c0" : "#eef2f4";
  const flap = (v: Vector3): V3 => [0, Math.pow(clamp(Math.abs(v.z) / span, 0, 1), 1.5) * (kind === "sting" ? 0.07 : 0.15), 0];
  const edge = (t: number): [number, number] => kind === "sting"          // front and back edge of the disc at span t
    ? [0.40 * Math.sqrt(1 - t * t * 0.96), -0.18 * Math.sqrt(1 - t * t * 0.9)]
    : [0.30 - 0.22 * t - 0.14 * t * t, -0.16 + 0.10 * Math.sin(t * Math.PI) - 0.09 * t * t];
  const n = 7;
  for (const k of [-1, 1]) for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, [f0, b0] = edge(t0), [f1, b1] = edge(t1);
    const thick = (t: number) => 0.062 * Math.pow(1 - t, 0.8) + 0.004;
    const mid0 = (f0 + b0) / 2, mid1 = (f1 + b1) / 2, z0 = k * span * t0, z1 = k * span * t1;
    for (const [side, col] of [[1, s.color], [-1, belly]] as const) {
      const h0 = thick(t0) * side * (side < 0 ? 0.5 : 1), h1 = thick(t1) * side * (side < 0 ? 0.5 : 1);
      const mark: Paint = (c) => side < 0 ? col : kind === "sting" ? (Math.sin(c.x * 55) * Math.cos(c.z * 48) > 0.35 ? light(s.color, 0.35) : s.color)
        : Math.abs(c.z) > 0.10 && Math.abs(c.z) < 0.24 && c.x > 0.02 ? s.accent : s.color;
      b.fan([[f0, 0, z0], [f1, 0, z1], [mid1, h1, z1], [mid0, h0, z0]], mark, { move: flap, extra: kind === "void" && side > 0 ? [0, 0.35] : [0, 0] });
      b.fan([[mid0, h0, z0], [mid1, h1, z1], [b1, 0, z1], [b0, 0, z0]], side < 0 ? col : dark(s.color, 0.12), { move: flap });
    }
  }
  b.add(tube([[-0.14, 0.01, 0], [-0.28, 0.012, 0], [-0.40, 0.0, 0], [-0.5, 0.012, 0]], 0.018, 0.004, 5), dark(s.color, 0.2), { move: (v) => [clamp(-0.14 - v.x, 0, 1) * 0.16, 0, 0] });
  if (kind === "sting") b.add(new ConeGeometry(0.007, 0.07, 4), "#f0e6c8", { at: [-0.33, 0.025, 0], rot: [0, 0, 1.2] });
  else for (const k of [-1, 1]) b.add(loft([{ x: 0, up: 0.02, down: 0.02, side: 0.016 }, { x: 0.12, up: 0.026, down: 0.012, side: 0.008 }], 5), s.accent, { at: [0.29, -0.004, k * 0.075], rot: [0, k * 0.16, -0.12] });
  eyes(b, kind === "sting" ? 0.22 : 0.27, 0.052, kind === "sting" ? 0.065 : 0.098, 0.016, 0, kind === "void" ? "#f0b0ff" : "#f7fbff");
  return b.build();
}

function jelly(s: AnySpecies, box: boolean): BufferGeometry {
  const b = new GeoBuilder(), rx = box ? 0.23 : 0.33, top = box ? 0.42 : 0.34, seg = box ? 4 : 10;
  const prof: [number, number][] = box ? [[0, 1], [0.35, 1.02], [0.7, 0.9], [0.92, 0.6], [1, 0.05]] : [[0, 1], [0.25, 0.98], [0.55, 0.82], [0.82, 0.5], [1, 0.04]];
  b.add(loft(prof.map(([t, r]) => ({ x: 0.05 + top * t, up: rx * r, down: rx * r, side: rx * r })), seg),
        (c) => (c.y > 0.05 + top * 0.72 ? light(s.color, 0.5) : Math.sin(Math.atan2(c.z, c.x) * (box ? 4 : 8)) > 0.4 ? s.accent : s.color),
        { rot: [0, 0, Math.PI / 2], extra: (v) => [0.55 * clamp(1 - (v.y - 0.05) / top, 0.2, 1), 0.35] });
  for (let i = 0; i < 4; i++) b.add(new SphereGeometry(0.045, 6, 5), light(s.accent, 0.4), { at: [Math.cos(i * 1.57 + 0.4) * rx * 0.42, 0.05 + top * 0.8, Math.sin(i * 1.57 + 0.4) * rx * 0.42], extra: [0.4, 0.8] });
  const n = box ? 8 : 10;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.3, r = rx * (i % 2 ? 0.86 : 0.45), l = i % 2 ? 0.46 : 0.34;
    b.add(tube([0, 0.33, 0.66, 1].map((t) => [Math.cos(a) * r * (1 - t * 0.25), 0.06 - l * t, Math.sin(a) * r * (1 - t * 0.25)] as V3), i % 2 ? 0.012 : 0.026, 0.004, 4),
          i % 2 ? s.accent : light(s.color, 0.3), { move: (v) => [0, 0, clamp((0.06 - v.y) / l, 0, 1) * 0.07], extra: [0, 0.25] });
  }
  return b.build();
}

function crab(s: AnySpecies): BufferGeometry {
  const b = new GeoBuilder();
  b.add(loft([{ x: -0.27, up: 0.03, down: 0.04, side: 0.09 }, { x: -0.15, up: 0.15, down: 0.08, side: 0.18 }, { x: 0.15, up: 0.15, down: 0.08, side: 0.18 }, { x: 0.27, up: 0.03, down: 0.04, side: 0.09 }], 9),
        (c) => (c.y < -0.02 ? light(s.color, 0.45) : c.y > 0.07 ? light(s.color, 0.12) : s.color));
  for (const k of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const z = -0.10 + i * 0.085;
      b.add(tube([[k * 0.20, 0, z], [k * 0.34, 0.06, z + 0.02], [k * 0.40, -0.13, z + 0.04]], 0.020, 0.007, 5), s.accent, { move: (v) => [0, 0, clamp((Math.abs(v.x) - 0.2) / 0.2, 0, 1) * 0.022] });
    }
    b.add(tube([[k * 0.20, 0.02, 0.12], [k * 0.34, 0.03, 0.18], [k * 0.38, 0.09, 0.21]], 0.026, 0.022, 5), s.accent);
    b.add(new IcosahedronGeometry(1, 1), s.color, { at: [k * 0.40, 0.14, 0.21], scale: [0.075, 0.095, 0.05] });
    b.add(new ConeGeometry(0.030, 0.12, 5), light(s.color, 0.25), { at: [k * 0.435, 0.245, 0.21], rot: [0, 0, k * 0.28] });
    b.add(new ConeGeometry(0.022, 0.10, 5), light(s.color, 0.25), { at: [k * 0.36, 0.235, 0.21], rot: [0, 0, -k * 0.30] });
    b.add(new CylinderGeometry(0.010, 0.012, 0.09, 5), s.accent, { at: [k * 0.075, 0.13, 0.13] });
    b.add(new SphereGeometry(0.030, 7, 5), "#f7fbff", { at: [k * 0.075, 0.185, 0.13] });
    b.add(new SphereGeometry(0.018, 6, 5), "#0d1118", { at: [k * 0.075, 0.187, 0.152] });
  }
  return b.build();
}

function hermit(s: AnySpecies): BufferGeometry {
  const b = new GeoBuilder();
  let a = 0;
  for (let i = 0; i < 7; i++) {                       // spiral shell
    const r = 0.21 * Math.pow(0.76, i);
    b.add(new IcosahedronGeometry(r, 1), i % 2 ? "#f0dcb8" : s.color, { at: [-0.10 - 0.26 * (1 - Math.pow(0.76, i)), 0.05 + 0.42 * (1 - Math.pow(0.76, i)), Math.sin(a) * r * 0.25] });
    a += 1.3;
  }
  b.add(new IcosahedronGeometry(1, 1), "#e2704a", { at: [0.13, -0.05, 0], scale: [0.14, 0.09, 0.11] });
  for (const k of [-1, 1]) {
    for (let i = 0; i < 2; i++) b.add(tube([[0.12 - i * 0.10, -0.07, k * 0.08], [0.18 - i * 0.12, -0.03, k * 0.21], [0.22 - i * 0.14, -0.18, k * 0.25]], 0.020, 0.007, 5), "#c8552f", { move: () => [0, 0, 0.006] });
    b.add(new IcosahedronGeometry(1, 1), "#f08a5c", { at: [0.30, -0.08, k * 0.10], scale: [0.09, 0.055, 0.045] });
    b.add(new CylinderGeometry(0.008, 0.010, 0.10, 5), "#e2704a", { at: [0.20, 0.07, k * 0.045] });
    b.add(new SphereGeometry(0.026, 7, 5), "#f7fbff", { at: [0.205, 0.125, k * 0.045] });
    b.add(new SphereGeometry(0.016, 6, 5), "#0d1118", { at: [0.224, 0.127, k * 0.050] });
  }
  return b.build();
}

function seastar(s: AnySpecies): BufferGeometry {
  const b = new GeoBuilder();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    b.add(loft([{ x: 0, up: 0.13, down: 0.13, side: 0.075 }, { x: 0.24, up: 0.085, down: 0.085, side: 0.05 }, { x: 0.47, up: 0.02, down: 0.02, side: 0.015 }], 7),
          (c) => (c.z > 0.03 ? light(s.color, 0.22) : s.color), { rot: [0, 0, a], move: (v) => [0, 0, Math.pow(Math.hypot(v.x, v.y) / 0.47, 2) * 0.02] });
    for (let k = 1; k < 5; k++) b.add(new SphereGeometry(0.022 - k * 0.003, 5, 4), "#fff0c4", { at: [Math.cos(a) * k * 0.09, Math.sin(a) * k * 0.09, 0.075 - k * 0.011] });
  }
  return b.build();
}

function boot(s: AnySpecies): BufferGeometry {
  const b = new GeoBuilder();
  b.add(new CylinderGeometry(0.15, 0.14, 0.46, 9), (c) => (c.y > 0.33 ? s.accent : s.color), { at: [-0.14, 0.16, 0] });
  b.add(new CylinderGeometry(0.115, 0.115, 0.02, 9), "#17120d", { at: [-0.14, 0.392, 0] });
  b.add(loft([{ x: -0.30, up: 0.10, down: 0.09, side: 0.13 }, { x: 0.02, up: 0.15, down: 0.09, side: 0.14 }, { x: 0.24, up: 0.10, down: 0.09, side: 0.15 }, { x: 0.38, up: 0.03, down: 0.08, side: 0.09 }], 9), s.color, { at: [0, -0.10, 0] });
  b.add(new BoxGeometry(0.66, 0.05, 0.27), s.accent, { at: [0.04, -0.20, 0] });
  b.add(new BoxGeometry(0.16, 0.05, 0.25), s.accent, { at: [-0.21, -0.245, 0] });
  for (let i = 0; i < 4; i++) b.add(new BoxGeometry(0.03, 0.016, 0.15), "#d8c9a8", { at: [0.012, 0.28 - i * 0.085, 0], rot: [0.25 * (i % 2 ? 1 : -1), 0, 0] });
  b.add(tube([[0.1, 0.02, 0.1], [0.16, 0.10, 0.17], [0.12, 0.21, 0.18]], 0.018, 0.005, 4), "#3f9a58");
  return b.build().scale(1.35, 1.35, 1.35);
}

function can(s: AnySpecies): BufferGeometry {
  const b = new GeoBuilder();
  b.add(new CylinderGeometry(0.25, 0.25, 0.68, 12, 4), (c) => (Math.abs(c.y) < 0.17 ? "#b8432f" : Math.sin(c.x * 31 + c.y * 23) > 0.72 ? "#8a5a34" : s.color));
  for (const y of [-0.34, 0.34]) b.add(new TorusGeometry(0.25, 0.018, 5, 12), "#d8dfe2", { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
  b.add(new CylinderGeometry(0.23, 0.23, 0.02, 12), "#c8d0d4", { at: [0.09, 0.44, 0], rot: [0, 0, -0.9] });
  b.add(new CylinderGeometry(0.225, 0.225, 0.01, 12), "#23282b", { at: [0, 0.336, 0] });
  return b.build();
}

/** What makes each species itself. Anything not listed falls back to its shape. */
const BUILD: Record<string, (s: AnySpecies) => BufferGeometry> = {
  sardine: (s) => fish(s, { height: 0.21, width: 0.10, back: "#5b86ad", belly: "#ffffff", pattern: (t, c, b) => (Math.abs(c.y - 0.03) < 0.02 && t < 0.8 ? "#8fd0ff" : b) }),
  minnow: (s) => fish(s, { height: 0.17, width: 0.09, back: "#6c8397", belly: "#ffffff", eye: 0.028 }),
  clown: (s) => fish(s, { height: 0.36, width: 0.17, back: "#f07a1c", belly: "#ffb469", fin: "#ff8a28", tail: "fan", pattern: (t, _c, b) => bands([0.24, 0.50, 0.78], 0.055, "#fffaf2")(t, _c, bands([0.24, 0.50, 0.78], 0.10, "#26211f")(t, _c, b)) }),
  trout: (s) => fish(s, { height: 0.25, width: 0.14, back: "#57866f", belly: "#f4ead8", fin: "#c98a6a", pattern: (t, c, b) => (Math.abs(c.y) < 0.035 ? s.accent : c.y > 0.05 && Math.sin(t * 60 + c.y * 90) > 0.6 ? "#2d4a3f" : b) }),
  bluegill: (s) => fish(s, { height: 0.42, width: 0.15, back: "#2c5a78", belly: "#f2a04a", fin: "#2c5a78", tail: "fan", tailSize: 0.8, pattern: (t, c, b) => (c.y > -0.05 && Math.sin(t * 40) > 0.55 ? "#3a7598" : t > 0.66 && t < 0.72 && c.y > 0 ? "#15202a" : b) }),
  damsel: (s) => fish(s, { height: 0.38, width: 0.15, back: "#1c54b8", belly: "#5fb0ff", fin: "#ffd23f", tailSize: 0.8, pattern: (t, _c, b) => (t < 0.16 ? "#ffd23f" : b) }),
  napoleon: (s) => fish(s, { height: 0.40, width: 0.20, blunt: 1.7, back: "#2c5f78", belly: "#8fd0c0", fin: "#2f8f8a", tail: "fan", tailSize: 0.7, dorsal: "low",
    pattern: (t, c, b) => (t > 0.76 && Math.sin(c.y * 90 + c.x * 50) > 0.3 ? s.accent : Math.sin(t * 44) * Math.cos(c.y * 40) > 0.6 ? "#69c0b0" : b),
    extra: (b) => { b.add(new IcosahedronGeometry(1, 1), "#3f8aa0", { at: [0.30, 0.135, 0], scale: [0.14, 0.105, 0.075] }); for (const k of [-0.022, 0.022]) b.add(new BoxGeometry(0.05, 0.03, 0.10), "#e8a088", { at: [0.475, k - 0.03, 0] }); } }),
  eel: (s) => fish(s, { height: 0.085, width: 0.07, long: true, amp: 0.30, back: s.accent, belly: "#fff7b0", fin: s.accent, tail: "point", dorsal: "ribbon", eye: 0.015, pattern: (t, c, b) => (Math.sin(t * 40) > 0.75 && c.y < 0.03 ? "#fffbe0" : b),
    extra: (b, mv) => { for (let i = 0; i < 7; i++) for (const k of [-1, 1]) b.add(new SphereGeometry(0.009, 5, 4), "#9ffcff", { at: [0.30 - i * 0.085, 0.005, k * 0.034], move: mv, extra: [0, 1.4] }); } }),
  moray: (s) => fish(s, { height: 0.125, width: 0.09, long: true, amp: 0.28, back: "#2c4a2c", belly: "#a8b86a", fin: "#54713a", tail: "point", dorsal: "ribbon", eye: 0.017, pattern: (t, c, b) => (Math.sin(t * 52 + c.y * 30) * Math.cos(c.y * 80 + t * 21) > 0.25 ? "#d2c26a" : b),
    extra: (b) => { b.add(new BoxGeometry(0.10, 0.012, 0.05), "#611f2a", { at: [0.445, -0.022, 0] }); for (let i = 0; i < 4; i++) for (const k of [-1, 1]) b.add(new ConeGeometry(0.005, 0.022, 3), "#ffffff", { at: [0.415 + i * 0.02, -0.012, k * 0.021], rot: [Math.PI, 0, 0] }); } }),
  lantern_ghost: (s) => fish(s, { height: 0.27, width: 0.14, back: "#0d5c56", belly: "#0b3d44", fin: "#7ffff0", eye: 0.05, pattern: (t, _c, b) => (Math.sin(t * 30) > 0.8 ? "#8ffff2" : b),
    extra: (b, mv) => { for (let i = 0; i < 8; i++) for (const k of [-1, 1]) b.add(new SphereGeometry(0.012, 5, 4), "#b8fff6", { at: [0.32 - i * 0.075, -0.05 + Math.abs(i - 3) * 0.008, k * (0.060 - Math.abs(i - 3) * 0.007)], move: mv, extra: [0, 2] }); } }),
  jelly: (s) => jelly(s, false), boxjelly: (s) => jelly(s, true),
  crab, hermitcrab: hermit, seastar,
  squid: (s) => squid(s, "squid"), channel_squid: (s) => squid(s, "squid", true), cuttlefish: (s) => squid(s, "cuttle"), reefoctopus: (s) => squid(s, "octopus"),
  puffer: (s) => puffer(s, false), lionfish: (s) => puffer(s, true),
  stingray: (s) => ray(s, "sting"), ray: (s) => ray(s, "manta"), void_ray: (s) => ray(s, "void"),
  reefshark: (s) => shark(s, { height: 0.19, width: 0.15 }),
  tigershark: (s) => shark(s, { height: 0.22, width: 0.18, stripes: true, teeth: true }),
  hammer: (s) => shark(s, { height: 0.19, width: 0.15, hammer: true }),
  white: (s) => shark(s, { height: 0.26, width: 0.22, teeth: true }),
  abyssal_leviathan: (s) => shark(s, { height: 0.27, width: 0.22, belly: "#454a6b", spikes: true, teeth: true, glow: "#d79bff" }),
  marlin, angler, boot, can
};

const FALLBACK: Record<CreatureShape, (s: AnySpecies) => BufferGeometry> = {
  fish: (s) => fish(s, { height: 0.28, width: 0.14 }), jelly: (s) => jelly(s, false), crab, squid: (s) => squid(s, "squid"),
  puffer: (s) => puffer(s, false), ray: (s) => ray(s, "manta"), shark: (s) => shark(s, { height: 0.2, width: 0.16 }), marlin, angler, boot, can
};

const cache = new Map<string, BufferGeometry>();

export function creatureGeometry(s: AnySpecies): BufferGeometry {
  let g = cache.get(s.id);
  if (!g) { g = (BUILD[s.id] ?? FALLBACK[s.shape])(s); cache.set(s.id, g); }
  return g;
}

/** The one shape every hidden creature wears, whatever it really is. */
let hidden: BufferGeometry | null = null;
export function hiddenGeometry(): BufferGeometry {
  return hidden ??= fish({ id: "hidden", color: "#ffffff", accent: "#e8e8e8" } as unknown as AnySpecies, { height: 0.32, width: 0.17, dorsal: "low" });
}

export const hasOwnModel = (id: string): boolean => id in BUILD;
