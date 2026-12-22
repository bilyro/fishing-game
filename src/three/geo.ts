import { BufferAttribute, BufferGeometry, Color, Matrix4, Vector3 } from "three";

/* --------------------------------- GEO -----------------------------------
   Builds one merged, vertex-coloured, flat-shaded mesh out of simple parts.
   Extra per-vertex numbers tell the creature shader how each point moves:
     move  = (swim wave, up/down flap, trailing curl)
     extra = (how much it inflates, glow)                                   */

/** Small private generator: scenery never touches the game's seeded RNG. */
export function makeRandom(seed: number): (a?: number, b?: number) => number {
  let s = seed >>> 0;
  return (a = 0, b = 1) => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a);
  };
}

type V3 = [number, number, number];
type V2 = [number, number];
export type Paint = string | ((center: Vector3) => string);

export interface PartOptions {
  at?: V3; rot?: V3; scale?: V3 | number;
  move?: (v: Vector3) => V3;
  extra?: V2 | ((v: Vector3) => V2);
}

export class GeoBuilder {
  private pos: number[] = [];
  private col: number[] = [];
  private mov: number[] = [];
  private ext: number[] = [];

  add(source: BufferGeometry, paint: Paint, o: PartOptions = {}): this {
    const g = source.index ? source.toNonIndexed() : source;
    const p = g.getAttribute("position");
    const s = o.scale === undefined ? [1, 1, 1] : typeof o.scale === "number" ? [o.scale, o.scale, o.scale] : o.scale;
    const m = new Matrix4();
    const r = o.rot ?? [0, 0, 0];
    m.makeScale(s[0]!, s[1]!, s[2]!);
    m.premultiply(new Matrix4().makeRotationX(r[0]));
    m.premultiply(new Matrix4().makeRotationY(r[1]));
    m.premultiply(new Matrix4().makeRotationZ(r[2]));
    const at = o.at ?? [0, 0, 0];
    m.premultiply(new Matrix4().makeTranslation(at[0], at[1], at[2]));

    const tri = [new Vector3(), new Vector3(), new Vector3()];
    const center = new Vector3(), c = new Color();
    // Lofted bodies are painted a whole panel (two triangles) at a time, so
    // stripes and bellies get clean edges.
    const panel = source.userData.panels ? 6 : 3;
    for (let i = 0; i + 2 < p.count; i += 3) {
      for (let k = 0; k < 3; k++) tri[k]!.fromBufferAttribute(p, i + k).applyMatrix4(m);
      if (i % panel === 0) {
        center.set(0, 0, 0);
        for (let k = 0; k < panel; k++) center.add(new Vector3().fromBufferAttribute(p, i + k).applyMatrix4(m));
        c.set(typeof paint === "string" ? paint : paint(center.multiplyScalar(1 / panel)));
      }
      for (const v of tri) {
        this.pos.push(v.x, v.y, v.z);
        this.col.push(c.r, c.g, c.b);
        this.mov.push(...(o.move ? o.move(v) : [0, 0, 0]));
        this.ext.push(...(typeof o.extra === "function" ? o.extra(v) : o.extra ?? [0, 0]));
      }
    }
    source.dispose();
    return this;
  }

  /** A flat fan through `pts`, for fins and wings. */
  fan(pts: V3[], paint: Paint, o: PartOptions = {}): this {
    const out: number[] = [];
    for (let i = 1; i + 1 < pts.length; i++) out.push(...pts[0]!, ...pts[i]!, ...pts[i + 1]!);
    return this.add(fromTriangles(out), paint, o);
  }

  build(): BufferGeometry {
    const g = fromTriangles(this.pos);
    g.setAttribute("color", new BufferAttribute(new Float32Array(this.col), 3));
    g.setAttribute("aMove", new BufferAttribute(new Float32Array(this.mov), 3));
    g.setAttribute("aExtra", new BufferAttribute(new Float32Array(this.ext), 2));
    g.computeVertexNormals();
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}

export function fromTriangles(xyz: number[]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(xyz), 3));
  return g;
}

export interface Station { x: number; up: number; down: number; side: number; y?: number; z?: number; }

/** A closed body through cross-sections running along x. */
export function loft(stations: Station[], sides = 8): BufferGeometry {
  const ring = (s: Station, k: number): V3 => {
    const a = (k / sides) * Math.PI * 2 + Math.PI / sides, c = Math.cos(a);
    return [s.x, (s.y ?? 0) + (c > 0 ? c * s.up : c * s.down), (s.z ?? 0) + Math.sin(a) * s.side];
  };
  const out: number[] = [];
  for (let i = 0; i + 1 < stations.length; i++) {
    const a = stations[i]!, b = stations[i + 1]!;
    for (let k = 0; k < sides; k++) {
      const a0 = ring(a, k), a1 = ring(a, k + 1), b0 = ring(b, k), b1 = ring(b, k + 1);
      out.push(...a0, ...a1, ...b0, ...a1, ...b1, ...b0);
    }
  }
  for (const [s, flip] of [[stations[0]!, false], [stations[stations.length - 1]!, true]] as const) {
    const mid: V3 = [s.x, s.y ?? 0, s.z ?? 0];
    for (let k = 0; k < sides; k++) {
      const p = ring(s, k), q = ring(s, k + 1);
      out.push(...mid, ...(flip ? p : q), ...(flip ? q : p));
    }
  }
  const g = fromTriangles(out);
  g.userData.panels = true;
  return g;
}

/** A tapering tube through points. */
export function tube(pts: V3[], r0: number, r1: number, sides = 5): BufferGeometry {
  const out: number[] = [];
  const P = pts.map((p) => new Vector3(...p));
  const rings = P.map((p, i) => {
    const d = P[Math.min(i + 1, P.length - 1)]!.clone().sub(P[Math.max(i - 1, 0)]!).normalize();
    const u = new Vector3(0, 0, 1);
    if (Math.abs(d.z) > 0.9) u.set(0, 1, 0);
    const n = u.cross(d).normalize(), b = d.clone().cross(n);
    const r = r0 + (r1 - r0) * (i / (P.length - 1));
    return Array.from({ length: sides }, (_, k) => {
      const a = (k / sides) * Math.PI * 2;
      return p.clone().addScaledVector(n, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r).toArray() as V3;
    });
  });
  for (let i = 0; i + 1 < rings.length; i++) {
    for (let k = 0; k < sides; k++) {
      const n = (k + 1) % sides;
      const a0 = rings[i]![k]!, a1 = rings[i]![n]!, b0 = rings[i + 1]![k]!, b1 = rings[i + 1]![n]!;
      out.push(...a0, ...a1, ...b0, ...a1, ...b1, ...b0);
    }
  }
  return fromTriangles(out);
}
