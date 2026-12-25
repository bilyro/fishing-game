import { Color, DoubleSide, Group, IcosahedronGeometry, Mesh, PlaneGeometry, ShaderMaterial } from "three";
import type { Location } from "../types";
import { lerp, mixHex } from "../util";
import { EYE_Z, toWorldX, toWorldY } from "./projection";
import { GeoBuilder, makeRandom, tube } from "./geo";
import { glowMaterial } from "./materials";
import { Built, type Steps } from "./steps";

/* ------------------------------- HORIZON ---------------------------------
   What stands far off: snowy mountains at the dock, palm islands on the reef,
   sea cliffs and a lighthouse in the channel, snowy woods
   and a cabin at the frozen lake.                            */

type Rnd = (a?: number, b?: number) => number;
type V3 = [number, number, number];

const EYE_Y = 105;                       // the stage's eye height at rest
/** How far the eye's ray has spread at depth z: screen size to world size. */
const spread = (z: number) => (EYE_Z - z) / EYE_Z;
const worldX = (vx: number, z: number) => toWorldX(vx) * spread(z);
/** World height that shows at virtual screen height vy at depth z. */
const worldY = (vy: number, z: number) => EYE_Y + (toWorldY(vy) - EYE_Y) * spread(z);

/** A far layer: `mix` of it is haze, more of it `low` down. */
interface Layer { mesh: Mesh; mix: number; low: number; }

function land(b: GeoBuilder, mix: number, low: number): Layer {
  const mesh = new Mesh(b.build(), new ShaderMaterial({
    uniforms: { uHaze: { value: new Color() }, uTint: { value: new Color() }, uMix: { value: mix }, uLow: { value: low } }, side: DoubleSide,
    vertexShader: "attribute vec3 color; varying vec3 vC; varying vec3 vW; void main() { vC = color; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 vC, vW; uniform vec3 uHaze, uTint; uniform float uMix, uLow;
      void main() { vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (n.z < 0.0) n = -n;
        float l = 0.55 + 0.6 * clamp(dot(n, normalize(vec3(-0.6, 0.55, 0.5))), 0.0, 1.0);
        gl_FragColor = vec4(mix(vC * uTint * l, uHaze, clamp(uMix + uLow * (1.0 - clamp(vW.y / 300.0, 0.0, 1.0)), 0.0, 1.0)), 1.0);
        #include <colorspace_fragment>
      }`
  }));
  mesh.frustumCulled = false;
  return { mesh, mix, low };
}

function mountains(rnd: Rnd): Layer[] {
  const layer = (z: number, minH: number, maxH: number, step: number, body: string, snow: string | null, mix: number) => {
    const b = new GeoBuilder();
    for (let x = -7000; x < 7000; x += step * rnd(0.55, 1)) {
      const h = rnd(minH, maxH), r = h * rnd(0.85, 1.25), sides = 6, peak: V3 = [x, h, z];
      const ring = Array.from({ length: sides }, (_, k) => {
        const a = (k / sides) * Math.PI * 2 + rnd(-0.2, 0.2);
        return [x + Math.cos(a) * r, -30, z + Math.sin(a) * r * 0.6] as V3;
      });
      const mid = ring.map((p) => [lerp(p[0], x, 0.55) + rnd(-20, 20), h * rnd(0.5, 0.66), lerp(p[2], z, 0.55)] as V3);
      for (let k = 0; k < sides; k++) {
        const n = (k + 1) % sides;
        b.fan([ring[k]!, mid[k]!, mid[n]!, ring[n]!], body);
        b.fan([mid[k]!, peak, mid[n]!], snow && h > (minH + maxH) / 2 ? snow : body);
      }
    }
    return land(b, mix, 0.35);
  };
  return [layer(-4000, 210, 520, 430, "#8193b8", "#e9f0fa", 0.5), layer(-3300, 70, 215, 270, "#4f6f78", null, 0.22)];
}

/** A lumpy solid: the jitter depends on position alone, so no seams open. */
function lump(b: GeoBuilder, k: number, color: string, at: V3, scale: V3): void {
  const g = new IcosahedronGeometry(1, 1), p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), j = 0.86 + 0.24 * Math.sin(X * 5 * k + Y * 7 + Z * 3 * k);
    p.setXYZ(i, X * j, Y * j, Z * j);
  }
  b.add(g, (c) => mixHex(color, "#000000", 0.1 * Math.abs(Math.sin(c.x * 0.37 + c.z * 0.21))), { at, scale });
}

function palm(b: GeoBuilder, rnd: Rnd, x: number, y: number, z: number, h: number, lean: number): void {
  const top: V3 = [x + lean * h * 0.3, y + h, z];
  b.add(tube([[x, y, z], [x + lean * h * 0.05, y + h * 0.4, z], [x + lean * h * 0.15, y + h * 0.72, z], top], h * 0.055, h * 0.03, 5), "#8a6238");
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2 + rnd(-0.25, 0.25), len = h * rnd(0.46, 0.6), dx = Math.cos(a), dz = Math.sin(a) * 0.55;
    const at = (t: number, lift: number, side: number): V3 =>
      [top[0] + dx * len * t - dz * side, top[1] + len * lift, top[2] + dz * len * t + dx * side];
    const w = len * 0.15, green = i % 2 ? "#2f9e52" : "#4cbb4f";
    b.fan([at(0, 0, 0), at(0.45, 0.32, w), at(0.55, 0.22, 0)], green);
    b.fan([at(0, 0, 0), at(0.55, 0.22, 0), at(0.45, 0.2, -w)], mixHex(green, "#000000", 0.18));
    b.fan([at(0.45, 0.32, w), at(1, -0.12, 0), at(0.55, 0.22, 0)], green);
    b.fan([at(0.55, 0.22, 0), at(1, -0.12, 0), at(0.45, 0.2, -w)], mixHex(green, "#000000", 0.18));
  }
  lump(b, 3, "#6a4424", [top[0], top[1] - h * 0.035, z], [h * 0.07, h * 0.06, h * 0.07]);
}

/** Low green islands with sandy beaches; places and sizes are in screen units. */
function* islands(rnd: Rnd): Steps<Layer[]> {
  const near = new GeoBuilder(), far = new GeoBuilder();
  const isle = (b: GeoBuilder, vx: number, z: number, w: number, h: number, palms: number) => {
    const s = spread(z), x = worldX(vx, z), r = w * s / 2, up = h * s, k = rnd(1, 9);
    lump(b, k, "#f6dfa4", [x, 0, z], [r, up * 0.3, r * 0.3]);
    for (let i = 0; i < 4; i++) {
      const dx = (i - 1.5) * r * 0.34 + rnd(-r, r) * 0.08, size = r * rnd(0.22, 0.36) * (i % 3 ? 1.15 : 0.85);
      lump(b, k + i, i % 2 ? "#3f9a4a" : "#5cae4a", [x + dx, up * 0.2, z - 8 * i], [size, up * rnd(0.6, 1) * (i % 3 ? 1 : 0.6), size * 0.45]);
    }
    for (let i = 0; i < palms; i++) {
      const t = palms === 1 ? 0 : i / (palms - 1) - 0.5;
      palm(b, rnd, x + t * r * 1.2 + rnd(-r, r) * 0.06, up * 0.45, z + 30, s * rnd(42, 58), t * 1.3 + rnd(-0.2, 0.2));
    }
  };
  isle(near, 455, -2300, 210, 22, 3); yield;
  isle(near, 1215, -2000, 300, 30, 4); yield;
  isle(near, 45, -2600, 270, 26, 2); yield;
  isle(far, 735, -3700, 150, 11, 0); yield;
  isle(far, 950, -3900, 90, 8, 0); yield;
  isle(far, -170, -3600, 260, 30, 0); yield;
  isle(far, 1500, -3400, 240, 26, 2); yield;
  return [land(near, 0.06, 0.04), land(far, 0.42, 0.05)];
}

const LIGHT_Z = -3000, LIGHT_VX = 575, LIGHT_VY = 122;

/** A sea stack: a column of broken rock, narrowing as it rises. */
function stack(b: GeoBuilder, rnd: Rnd, vx: number, z: number, w: number, top: number, color: string): void {
  const s = spread(z), x = worldX(vx, z), r = w * s / 2, h = worldY(top, z), sides = 7;
  const ring = (t: number, k: number, lean: number): V3[] => Array.from({ length: sides }, (_, i) => {
    const a = i / sides * Math.PI * 2 + 0.3, j = k * rnd(0.82, 1.14);
    return [x + lean + Math.cos(a) * r * j, t < 0 ? -30 : h * t * (t === 1 ? rnd(0.86, 1) : 1), z + Math.sin(a) * r * j * 0.5];
  });
  const lean = rnd(-0.16, 0.16) * r;
  const rings = [ring(-1, 1.18, 0), ring(0.3, 0.86, 0), ring(0.36, 0.95, lean * 0.3), ring(0.72, 0.72, lean * 0.7), ring(1, 0.55, lean)];
  for (let n = 0; n + 1 < rings.length; n++) for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    b.fan([rings[n]![i]!, rings[n + 1]![i]!, rings[n + 1]![j]!, rings[n]![j]!], mixHex(color, n === 1 ? "#8fa0b4" : "#000000", rnd(0, 0.18)));
  }
  b.fan(rings[rings.length - 1]!, "#3f5a55");
  // Foam where the swell breaks against its foot.
  for (let i = 0; i < 5; i++) lump(b, i + 1, "#c4d6e6", [x + (i / 4 - 0.5) * r * 2.3, 1, z + r * 0.62], [r * rnd(0.2, 0.34), s * 3, r * 0.1]);
}

function* cliffs(rnd: Rnd): Steps<Layer[]> {
  const near = new GeoBuilder(), far = new GeoBuilder();
  const rock = "#1b2440", dim = "#2c3a5e";
  // A headland behind the boat.
  for (const [vx, w, top] of [[-190, 190, 8], [-60, 150, 45], [45, 120, 28], [135, 95, 88], [205, 70, 128]] as const) { stack(near, rnd, vx, -2500 + rnd(-90, 90), w, top, rock); yield; }
  for (const [vx, w, top] of [[1085, 52, 92], [1185, 100, 14], [1290, 120, 55], [1420, 170, 5]] as const) { stack(near, rnd, vx, -2400 + rnd(-90, 90), w, top, rock); yield; }
  for (const [vx, w, top] of [[300, 90, 112], [405, 44, 138], [790, 34, 146], [925, 52, 120], [985, 80, 98], [1530, 150, 60]] as const) { stack(far, rnd, vx, -3600, w, top, dim); yield; }

  const z = LIGHT_Z, s = spread(z), x = worldX(LIGHT_VX, z), foot = worldY(155, z), lamp = worldY(LIGHT_VY, z);
  lump(near, 4, rock, [x, 0, z], [46 * s, foot + 4 * s, 16 * s]);
  lump(near, 7, rock, [x + 34 * s, 0, z + 20], [24 * s, foot * 0.55, 10 * s]);
  const tower = (y0: number, y1: number, r0: number, r1: number, c: string) =>
    near.add(tube([[x, y0, z + 30], [x, y1, z + 30]], r0 * s, r1 * s, 8), c);
  const step = (lamp - 5 * s - foot) / 3;
  for (let i = 0; i < 3; i++) tower(foot + i * step, foot + (i + 1) * step, 8 - i, 7 - i, i === 1 ? "#c2493c" : "#e9e4d8");
  tower(lamp - 5 * s, lamp - 3 * s, 7.5, 7.5, "#2a2f3c");
  tower(lamp - 3 * s, lamp + 4 * s, 3.6, 3.6, "#ffe6a0");
  tower(lamp + 4 * s, lamp + 10 * s, 6, 0.5, "#2a2f3c");
  return [land(near, 0.05, 0.1), land(far, 0.3, 0.14)];
}

/** A snowy pine: four skirts of branches, each with a white top. */
function pine(b: GeoBuilder, rnd: Rnd, x: number, y: number, z: number, h: number): void {
  b.add(tube([[x, y - h * 0.1, z], [x, y + h * 0.2, z]], h * 0.035, h * 0.03, 5), "#4a3426");
  for (let i = 0; i < 4; i++) {
    const y0 = y + h * (0.1 + i * 0.2), r = h * (0.25 - i * 0.05), up = h * (0.36 - i * 0.015), a0 = rnd(0, 6), n = 7;
    for (let k = 0; k < n; k++) {
      const p = (q: number, f: number, t: number): V3 => { const a = a0 + q / n * Math.PI * 2; return [x + Math.cos(a) * r * f, y0 + up * t - h * 0.02, z + Math.sin(a) * r * f]; };
      b.fan([p(k, 1, 0), p(k, 0.5, 0.5), p(k + 1, 0.5, 0.5), p(k + 1, 1, 0)], mixHex("#1f5a4c", "#2f7a60", rnd()));
      b.fan([p(k, 0.56, 0.44), [x, y0 + up, z], p(k + 1, 0.56, 0.44)], mixHex("#f7fcff", "#cfe4f2", rnd()));
    }
  }
}
const CABIN_VX = 672, CABIN_Z = -2050;

/** Snowy woods on the far bank, with a red cabin in the gap. */
function* forest(rnd: Rnd): Steps<Layer[]> {
  const near = new GeoBuilder(), mid = new GeoBuilder(), [far, hill] = mountains(rnd);
  const bank = (b: GeoBuilder, z: number, h: number, w: number) => { for (let vx = -420; vx < 1720; vx += w * 0.5) lump(b, rnd(1, 9), "#f4faff", [worldX(vx, z), 0, z], [w * spread(z) * 0.55, h * spread(z) * rnd(0.6, 1.1), 200]); };
  bank(mid, -3000, 13, 120);
  for (let vx = -380; vx < 1680; vx += rnd(13, 26)) pine(mid, rnd, worldX(vx, -2950), 6 * spread(-2950), -2950 + rnd(-60, 60), spread(-2950) * rnd(38, 68));
  yield;
  bank(near, -2150, 9, 150);
  const z0 = CABIN_Z, s0 = spread(z0);
  for (const [a, b] of [[-380, 545], [800, 1680]] as const) for (let vx = a; vx < b; vx += rnd(26, 64)) pine(near, rnd, worldX(vx, z0), 5 * s0, z0 + rnd(-50, 40), s0 * rnd(58, 112));
  yield;
  // a red cabin with a lit window
  const cx = worldX(CABIN_VX, z0), y = 5 * s0, w = 33 * s0, h = 21 * s0, z = z0 + 60;
  const quad = (x0: number, y0: number, x1: number, y1: number, dz: number, c: string) => near.fan([[cx + x0 * s0, y + y0 * s0, z + dz], [cx + x1 * s0, y + y0 * s0, z + dz], [cx + x1 * s0, y + y1 * s0, z + dz], [cx + x0 * s0, y + y1 * s0, z + dz]], c);
  quad(-33, -3, 33, 21, 0, "#b8402f"); for (const px of [-33, 31]) quad(px, -3, px + 2, 21, 4, "#f6efe2");
  near.fan([[cx - w * 1.18, y + h * 0.93, z + 10], [cx + w * 1.18, y + h * 0.93, z + 10], [cx + w * 0.8, y + h * 1.95, z - 30], [cx - w * 0.8, y + h * 1.95, z - 30]], "#fbfeff");
  quad(-39, 18.6, 39, 20.6, 12, "#c9deee");
  quad(-6, -3, 5, 13, 6, "#5d3323"); for (const px of [-25, 13]) { quad(px, 4, px + 13, 14, 6, "#f6efe2"); quad(px + 1.6, 5.4, px + 11.4, 12.6, 8, "#ffcf5a"); }
  quad(14, 34, 21, 50, -20, "#7d5a4c"); quad(13, 49, 22, 52, -18, "#fbfeff");
  for (let i = 0; i < 4; i++) lump(near, i + 2, "#e6eef6", [cx + (17 + i * i * 3.4) * s0, y + (58 + i * 11) * s0, z], [(4 + i * 2.2) * s0, (3.4 + i * 1.6) * s0, 20]);
  return [far!, hill!, land(mid, 0.3, 0.1), land(near, 0.05, 0.03)];
}

/** The one light on a far shore: the lighthouse's lamp or the cabin's windows. */
const LIGHTS: Partial<Record<Location, { at: V3; size: [number, number] }>> = {
  channel: { at: [worldX(LIGHT_VX, LIGHT_Z), worldY(LIGHT_VY, LIGHT_Z), LIGHT_Z + 80], size: [170 * spread(LIGHT_Z), 130 * spread(LIGHT_Z)] },
  ice: { at: [worldX(CABIN_VX, CABIN_Z + 150), 14 * spread(CABIN_Z + 150), CABIN_Z + 150], size: [120 * spread(CABIN_Z + 150), 62 * spread(CABIN_Z + 150)] }
};

export class Horizon {
  readonly group = new Group();
  private sets = new Built<Location, Layer[]>((loc) => this.make(loc));
  private light: Mesh<PlaneGeometry, ShaderMaterial>;

  /** `rnd` is the world's own, so the dock's mountains stay as they were. */
  constructor(private rnd: Rnd) {
    this.light = new Mesh(new PlaneGeometry(1, 1), glowMaterial());
    this.light.material.uniforms.uColor!.value.set("#ffd98a");
    this.light.frustumCulled = false; this.light.visible = false;
    this.group.add(this.light);
    this.sets.get("dock");
  }

  private *make(loc: Location): Steps<Layer[]> {
    const layers = loc === "dock" ? mountains(this.rnd) : yield* loc === "reef" ? islands(makeRandom(12)) : loc === "ice" ? forest(makeRandom(4)) : cliffs(makeRandom(19));
    for (const l of layers) { l.mesh.visible = false; this.group.add(l.mesh); }
    return layers;
  }

  /** Builds a little more of a shore ahead of time; false when it is ready. */
  prepare(loc: Location): boolean { return this.sets.step(loc); }

  show(loc: Location): Layer[] {
    const set = this.sets.get(loc);
    for (const s of this.sets.all()) for (const l of s) l.mesh.visible = s === set;
    const lamp = LIGHTS[loc];
    this.light.visible = !!lamp;
    if (lamp) { this.light.position.set(...lamp.at); this.light.scale.set(...lamp.size, 1); }
    return set;
  }

  update(loc: Location, haze: Color, dn: number, t: number): void {
    const night = 1 - dn;
    // Snow stays pale and blue at night; everything else goes dark.
    const tint = loc === "ice" ? new Color("#5f8fe0").lerp(new Color("#ffffff"), dn).multiplyScalar(lerp(0.42, 1, dn)) : new Color("#ffffff").multiplyScalar(lerp(0.16, 1, dn));
    for (const l of this.show(loc)) {
      const u = (l.mesh.material as ShaderMaterial).uniforms;
      u.uHaze!.value.copy(haze); u.uTint!.value.copy(tint);
    }
    // A slow sweep: a long dim glow, then one bright turn toward us.
    const turn = Math.pow(Math.max(0, Math.sin(t * 0.9)), 8);
    this.light.material.uniforms.uAlpha!.value = loc === "ice" ? night * 0.95 : (0.35 + 0.65 * night) * (0.3 + 0.9 * turn);
  }
}
