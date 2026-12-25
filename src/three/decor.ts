import { CylinderGeometry, Group, IcosahedronGeometry, Mesh, OctahedronGeometry } from "three";
import type { Location } from "../types";
import { mixHex } from "../util";
import { GeoBuilder, fromTriangles, loft, makeRandom, tube } from "./geo";
import { sceneMaterial } from "./materials";
import { Built, type Steps } from "./steps";
import { bedHeight, trapezoid } from "./world";

/* -------------------------------- DECOR ----------------------------------
   The lakebed and what grows on it, one set per fishing spot. Tall things
   stay behind the band the creatures swim in, so nothing hides a shape the
   player is trying to read.                                                */

type Rnd = (a?: number, b?: number) => number;
type V3 = [number, number, number];

/** Anything tall keeps behind this depth, clear of the creatures. */
const CLEAR = -165;

const BED: Record<Location, [string, string]> = {
  dock: ["#c2a878", "#8d8a63"], reef: ["#ead9ae", "#c9b58a"], channel: ["#4a5570", "#2d3548"], ice: ["#c3dbe6", "#8fb2c6"]
};

function rock(b: GeoBuilder, rnd: Rnd, x: number, z: number, s: number, tall: number, a: string, moss: string): void {
  if (s > 20) z = Math.min(z, CLEAR - s * 1.6);
  const g = new IcosahedronGeometry(1, 1), p = g.getAttribute("position");
  // Shared corners must move together, so the jitter depends on position alone.
  const k = rnd(1, 9);
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i);
    const j = 0.86 + 0.24 * Math.sin(X * 5 * k + Y * 7 + Z * 3 * k);
    p.setXYZ(i, X * j, Y * j, Z * j);
  }
  const y = bedHeight(x, z);
  b.add(g, (c) => (c.y > y + s * tall * 0.55 ? moss : mixHex(a, "#000000", rnd(0, 0.16))),
        { at: [x, y + s * tall * 0.25, z], rot: [0, rnd(0, 6), rnd(-0.2, 0.2)], scale: [s * rnd(0.9, 1.4), s * tall, s] });
}

/** A ribbon of weed: wide at the foot, pointed at the tip, bending more the higher it goes. */
function blade(b: GeoBuilder, x: number, z: number, h: number, w: number, lean: number, turn: number, color: string, tip: string): void {
  const y0 = bedHeight(x, z) - 6, n = 5, out: number[] = [];
  const at = (i: number, side: number): V3 => {
    const t = i / n, half = w * (1 - t) * (0.75 + 0.45 * Math.sin(t * 9)) * side;
    return [x + lean * t * t * h + Math.cos(turn) * half, y0 + t * h, z + Math.sin(turn) * half + Math.sin(t * 5 + turn) * w * 0.7];
  };
  for (let i = 0; i < n; i++) {
    const p = at(i, -1), q = at(i, 1), r = at(i + 1, -1), s = at(i + 1, 1);
    out.push(...p, ...q, ...r, ...q, ...s, ...r);
  }
  b.add(fromTriangles(out), (c) => mixHex(color, tip, Math.min(1, Math.max(0, (c.y - y0) / h))),
        { move: (v) => [Math.pow(Math.max(0, (v.y - y0) / h), 1.6) * h * 0.075, 0, 0] });
}

function kelp(b: GeoBuilder, rnd: Rnd, x: number, z: number, h: number, warm: boolean): void {
  const n = Math.round(rnd(4, 8));
  if (h > 45) z = Math.min(z, CLEAR - 45);
  for (let i = 0; i < n; i++) {
    blade(b, x + rnd(-26, 26), z + rnd(-22, 22), h * rnd(0.55, 1), rnd(5, 10), rnd(-0.16, 0.16), rnd(0, 3),
          warm ? "#9a6420" : "#1f7a4d", warm ? "#e9b04a" : "#7fdc7a");
  }
}

function branchCoral(b: GeoBuilder, rnd: Rnd, x: number, z: number, h: number, color: string): void {
  if (h > 45) z = Math.min(z, CLEAR - h * 0.75);
  const grow = (p: V3, dir: number, tilt: number, len: number, r: number, depth: number) => {
    const q: V3 = [p[0] + Math.sin(dir) * tilt * len, p[1] + len, p[2] + Math.cos(dir) * tilt * len];
    b.add(tube([p, q], r, r * 0.7, 5), mixHex(color, "#ffffff", depth === 0 ? 0.35 : 0));
    if (depth > 0) for (let i = 0; i < 3; i++) grow(q, dir + rnd(-1.4, 1.4) + i * 2.1, rnd(0.4, 0.9), len * 0.62, r * 0.68, depth - 1);
  };
  grow([x, bedHeight(x, z) - 5, z], rnd(0, 6), 0.1, h * 0.45, h * 0.075, 2);
}

function* dock(rnd: Rnd): Steps<[GeoBuilder, GeoBuilder]> {
  const solid = new GeoBuilder(), soft = new GeoBuilder();
  for (let i = 0; i < 16; i++) { rock(solid, rnd, rnd(-1050, 1050), rnd(-900, -230), rnd(34, 95), rnd(0.55, 0.9), "#87919a", "#7f9a6a"); yield; }
  for (let i = 0; i < 14; i++) { rock(solid, rnd, rnd(-900, 900), rnd(-190, 40), rnd(6, 15), 0.6, "#9aa0a2", "#a9ab9d"); yield; }
  for (let i = 0; i < 30; i++) { kelp(soft, rnd, rnd(-1100, 1100), rnd(-880, -190), rnd(130, 300), rnd() < 0.35); yield; }
  for (let i = 0; i < 26; i++) { kelp(soft, rnd, rnd(-900, 900), rnd(-180, 10), rnd(18, 42), rnd() < 0.2); yield; }
  // A sunken rowing boat, half buried.
  const hull = loft([-1, -0.7, 0, 0.6, 1].map((t) => ({ x: t * 120, up: 4, down: 40 * (1 - t * t * 0.7), side: 44 * (1 - Math.pow(Math.abs(t), 3)) + 1 })), 8);
  solid.add(hull, (c) => (Math.floor(c.y / 9) % 2 ? "#7a5638" : "#6a4a30"), { at: [330, bedHeight(330, -420) + 34, -420], rot: [0.5, 0.5, 0.14] });
  return [solid, soft];
}

function* reef(rnd: Rnd): Steps<[GeoBuilder, GeoBuilder]> {
  const solid = new GeoBuilder(), soft = new GeoBuilder();
  const hues = ["#ff6f91", "#ff9f5a", "#c77dff", "#ffd166", "#4fd1c5"];
  const pick = () => hues[Math.floor(rnd() * hues.length)]!;
  for (let i = 0; i < 18; i++) { rock(solid, rnd, rnd(-1050, 1050), rnd(-900, -220), rnd(40, 110), rnd(0.6, 1), "#a08f86", pick()); yield; }
  for (let i = 0; i < 24; i++) { branchCoral(solid, rnd, rnd(-1000, 1000), rnd(-760, -190), rnd(70, 170), pick()); yield; }
  for (let i = 0; i < 14; i++) { branchCoral(solid, rnd, rnd(-900, 900), rnd(-170, 20), rnd(16, 32), pick()); yield; }
  for (let i = 0; i < 12; i++) {                       // table coral
    const x = rnd(-1000, 1000), z = rnd(-640, -260), y = bedHeight(x, z), h = rnd(40, 90), c = pick();
    solid.add(new CylinderGeometry(4, 8, h, 6), c, { at: [x, y + h / 2, z] });
    solid.add(new CylinderGeometry(h * 0.8, h * 0.45, 10, 9), (v) => (v.y > y + h ? mixHex(c, "#ffffff", 0.3) : c), { at: [x, y + h, z], rot: [rnd(-0.15, 0.15), 0, rnd(-0.15, 0.15)] });
    yield;
  }
  for (let i = 0; i < 16; i++) { kelp(soft, rnd, rnd(-1100, 1100), rnd(-880, -200), rnd(90, 210), true); yield; }
  for (let i = 0; i < 22; i++) {                       // sea fans and anemones
    const x = rnd(-950, 950), z = rnd(-420, 10), c = pick(), h = z > -235 ? rnd(12, 26) : rnd(34, 64);
    for (let k = 0; k < 9; k++) blade(soft, x + Math.cos(k) * h * 0.22, z + Math.sin(k) * h * 0.22, h, h * 0.09, Math.cos(k) * 0.55, k, c, mixHex(c, "#ffffff", 0.55));
    yield;
  }
  return [solid, soft];
}

function* channel(rnd: Rnd): Steps<[GeoBuilder, GeoBuilder]> {
  const solid = new GeoBuilder(), soft = new GeoBuilder();
  for (let i = 0; i < 13; i++) { rock(solid, rnd, rnd(-1250, 1250), rnd(-900, -280), rnd(80, 150), rnd(1.0, 1.9), "#4d5878", "#6a78a0"); yield; }
  for (let i = 0; i < 12; i++) { rock(solid, rnd, rnd(-900, 900), rnd(-190, 20), rnd(8, 18), 0.8, "#55607c", "#66729a"); yield; }
  for (let i = 0; i < 26; i++) {                       // pale glowing crystals
    const x = rnd(-1000, 1000), z = rnd(-560, -120), h = z > -210 ? rnd(12, 24) : rnd(26, 66);
    solid.add(new OctahedronGeometry(1), i % 3 ? "#7dfff0" : "#c79bff",
              { at: [x, bedHeight(x, z) + h * 0.55, z], rot: [rnd(-0.35, 0.35), rnd(0, 3), rnd(-0.35, 0.35)], scale: [h * 0.24, h, h * 0.24] });
    yield;
  }
  for (let i = 0; i < 9; i++) {                        // tube worms
    const x = rnd(-900, 900), z = rnd(-420, -215);
    for (let k = 0; k < 6; k++) blade(soft, x + rnd(-24, 24), z + rnd(-16, 16), rnd(40, 100), 5, rnd(-0.1, 0.1), rnd(0, 3), "#d8d2e6", "#ff5470");
    yield;
  }
  return [solid, soft];
}

function* frozen(rnd: Rnd): Steps<[GeoBuilder, GeoBuilder]> {
  const solid = new GeoBuilder(), soft = new GeoBuilder();
  for (let i = 0; i < 18; i++) { rock(solid, rnd, rnd(-1050, 1050), rnd(-900, -230), rnd(38, 105), rnd(0.6, 1.1), "#6f8ea6", "#e6f6fd"); yield; }
  for (let i = 0; i < 16; i++) { rock(solid, rnd, rnd(-900, 900), rnd(-190, 30), rnd(7, 17), 0.7, "#88a5b9", "#eef9ff"); yield; }
  for (let i = 0; i < 30; i++) {                       // clusters of clear ice
    const x = rnd(-1000, 1000), z = rnd(-620, -120), h = z > -210 ? rnd(12, 24) : rnd(40, 105);
    for (let k = 0; k < 3; k++) solid.add(new OctahedronGeometry(1), k ? "#8fe0f7" : "#d4f6ff", { at: [x + (k - 1) * h * 0.3, bedHeight(x, z) + h * (k ? 0.35 : 0.5), z + k * 4], rot: [rnd(-0.2, 0.2), rnd(0, 3), (1 - k) * 0.35], scale: [h * 0.17, h * (k ? 0.62 : 0.95), h * 0.17] });
    yield;
  }
  for (let i = 0; i < 22; i++) { kelp(soft, rnd, rnd(-1100, 1100), rnd(-880, -200), rnd(90, 210), false); yield; }
  return [solid, soft];
}

export class Decor {
  readonly group = new Group();
  private sets = new Built<Location, { all: Group; extras: Mesh[] }>((loc) => this.make(loc));
  private current: Location | null = null;
  private extrasOn = true;
  private solidMat = sceneMaterial({ caustics: true });
  private softMat = sceneMaterial({ sway: true });

  show(loc: Location): void {
    if (this.current === loc) return;
    if (this.current) this.sets.get(this.current).all.visible = false;
    this.sets.get(loc).all.visible = true;
    this.current = loc;
    this.setExtras(this.extrasOn);
  }

  /** Builds a little more of a place ahead of time; false when it is ready. */
  prepare(loc: Location): boolean { return this.sets.step(loc); }

  setExtras(on: boolean): void {
    this.extrasOn = on;
    for (const s of this.sets.all()) for (const m of s.extras) m.visible = on;
  }

  private *make(loc: Location): Steps<{ all: Group; extras: Mesh[] }> {
    const rnd = makeRandom({ dock: 21, reef: 34, channel: 55, ice: 21 }[loc]);
    const [light, dark] = BED[loc];
    const bed = new Mesh(new GeoBuilder().add(fromTriangles(trapezoid(56, 34, 620, -3900, bedHeight)),
      (c) => mixHex(light, dark, 0.5 + 0.5 * Math.sin(c.x * 0.013 + c.z * 0.019) * rnd(0.5, 1))).build(), this.solidMat);
    yield;
    const [solid, soft] = yield* { dock, reef, channel, ice: frozen }[loc](rnd);
    const rocks = new Mesh(solid.build(), this.solidMat);
    yield;
    const plants = new Mesh(soft.build(), this.softMat);
    bed.receiveShadow = true; rocks.receiveShadow = true; rocks.castShadow = true;
    const all = new Group();
    all.visible = false;                                 // until someone goes there
    all.add(bed, rocks, plants);
    for (const m of [bed, rocks, plants]) m.frustumCulled = false;
    this.group.add(all);
    return { all, extras: [plants] };
  }
}
