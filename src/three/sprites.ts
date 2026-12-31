import { BufferAttribute, BufferGeometry, DoubleSide, Float32BufferAttribute, LinearFilter, Mesh, MeshLambertMaterial, NoColorSpace, PlaneGeometry, Texture } from "three";
import type { AnySpecies, Look } from "../types";
import { ART } from "./art-data";
import { PHOTOS } from "./photo-data";
import { pictureFor } from "./looks";
import { styleOf } from "./swim";
import { patchSprite, spriteUniforms } from "./materials";
import type { SpriteUniforms } from "./materials";

/* ------------------------------- SPRITES ---------------------------------
   The fisherman's pets and his things are pixel art, made by art/ and packed
   into art-data.ts: flat pictures standing in the 3D world. He and the creatures
   are models there (man.ts, creatures.ts); menus show photos of them, from
   photo-data.ts.                                                            */

const SHAPE = "rgba(2, 14, 26, 0.55)";

export function frameAt(phase: number, frames: number): number {
  const turn = phase / (Math.PI * 2);
  return Math.floor((turn - Math.floor(turn)) * frames) % frames;
}

/** Frame size and count, pixels per unit, and where the middle sits from the origin (y up). */
export interface Picture { w: number; h: number; n: number; ppl: number; x: number; y: number; png?: string; webp?: string; }
export const pictureOf = (id: string): Picture => ART[id] ?? PHOTOS[id]!;

interface Sheet { image: HTMLImageElement; texture: Texture; ready: boolean; }
const sheets = new Map<string, Sheet>();

function sheet(id: string): Sheet {
  let s = sheets.get(id);
  if (!s) {
    const image = new Image(), texture = new Texture(image);
    // The shader smooths the pixels' edges itself, on colours as they were drawn.
    texture.colorSpace = NoColorSpace; texture.premultiplyAlpha = true;
    texture.generateMipmaps = false; texture.minFilter = texture.magFilter = LinearFilter;
    const made: Sheet = s = { image, texture, ready: false };
    image.onload = () => { made.ready = true; texture.needsUpdate = true; };
    const p = pictureOf(id);
    image.src = p.webp ? "data:image/webp;base64," + p.webp : "data:image/png;base64," + p.png;
    sheets.set(id, s);
  }
  return s;
}

/** Unpacks every picture up front, so none pops in late. */
export function loadSprites(): void { for (const id of [...Object.keys(ART), ...Object.keys(PHOTOS)]) sheet(id); }

const quad = new PlaneGeometry(1, 1);

/** One picture standing in the world, facing the viewer. */
export class Sprite {
  readonly mesh: Mesh;
  readonly u: SpriteUniforms = spriteUniforms();

  /** `lit` pictures darken with the sun; the rest keep their own colours. */
  constructor(lit: boolean) {
    // Writes depth although it is transparent: the lake surface is drawn later
    // and must stay behind whoever stands or hangs in front of it.
    // One pass is enough for a flat picture; the default for this kind is two.
    const m = new MeshLambertMaterial({ side: DoubleSide, forceSinglePass: true, transparent: true, depthWrite: true });
    patchSprite(m, this.u, lit);
    this.mesh = new Mesh(quad, m);
    this.mesh.frustumCulled = false;
  }

  /** Puts the figure's origin at (x, y, z). `size` is world units per figure
      unit, `face` runs from 1 (right) through 0 (edge-on) to -1 (left) and
      `tilt` raises its nose. */
  place(id: string, frame: number, x: number, y: number, z: number, size: number, face: number, tilt: number, stretch = 1): void {
    const a = pictureOf(id), s = sheet(id), m = this.mesh;
    this.u.uMap.value = s.texture;
    this.u.uSheet.value.set(a.w, a.h, frame, a.n);
    const turn = face < 0 ? -tilt : tilt, sx = size * stretch * face, sy = size / Math.sqrt(stretch);
    const ox = a.x * sx, oy = a.y * sy, c = Math.cos(turn), n = Math.sin(turn);
    m.rotation.z = turn;
    m.position.set(x + ox * c - oy * n, y + ox * n + oy * c, z);
    m.scale.set((a.w / a.ppl) * sx, (a.h / a.ppl) * sy, 1);
    m.visible = s.ready;
  }
}

/** One picture bent along a curve, like the rod: its x runs along the curve. */
export class Ribbon {
  readonly mesh: Mesh;
  private u: SpriteUniforms = spriteUniforms();
  private at: BufferAttribute;

  constructor(private segments: number) {
    const g = new BufferGeometry(), uv: number[] = [], up: number[] = [], idx: number[] = [];
    for (let i = 0; i <= segments; i++) {
      uv.push(i / segments, 1, i / segments, 0); up.push(0, 0, 1, 0, 0, 1);
      if (i < segments) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    this.at = new BufferAttribute(new Float32Array((segments + 1) * 6), 3);
    g.setAttribute("position", this.at); g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    g.setAttribute("normal", new Float32BufferAttribute(up, 3)); g.setIndex(idx);
    const m = new MeshLambertMaterial({ side: DoubleSide, forceSinglePass: true, transparent: true, depthWrite: true });
    patchSprite(m, this.u, true);
    this.mesh = new Mesh(g, m); this.mesh.frustumCulled = false;
  }

  /** `curve` gives the point and unit direction at a distance, in the picture's units, along the curve. */
  place(id: string, z: number, curve: (d: number) => { x: number; y: number; dx: number; dy: number }): void {
    const a = pictureOf(id), s = sheet(id), w = a.w / a.ppl, top = a.y + a.h / a.ppl / 2, low = a.y - a.h / a.ppl / 2;
    this.u.uMap.value = s.texture; this.u.uSheet.value.set(a.w, a.h, 0, 1);
    for (let i = 0; i <= this.segments; i++) {
      const p = curve(a.x + (i / this.segments - 0.5) * w);
      this.at.setXYZ(i * 2, p.x - p.dy * top, p.y + p.dx * top, z);
      this.at.setXYZ(i * 2 + 1, p.x - p.dy * low, p.y + p.dx * low, z);
    }
    this.at.needsUpdate = true;
    this.mesh.visible = s.ready;
  }
}

/* ------------------------------ 2D PICTURES ------------------------------ */

const shapes = new Map<string, HTMLCanvasElement>();

/** One frame as a flat dark shape, for creatures not caught yet. */
function darkShape(id: string): HTMLCanvasElement {
  let c = shapes.get(id);
  if (!c) {
    const { image } = sheet(id), a = pictureOf(id);
    c = document.createElement("canvas");
    c.width = a.w; c.height = a.h;
    const x = c.getContext("2d")!;
    x.drawImage(image, 0, 0);
    x.globalCompositeOperation = "source-in"; x.fillStyle = SHAPE; x.fillRect(0, 0, c.width, c.height);
    shapes.set(id, c);
  }
  return c;
}

const cast = new Map<string, HTMLCanvasElement>();

const ramp = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const LINEAR = Float32Array.from({ length: 256 }, (_, v) => (v / 255) ** 2.2);

/** One linear colour in a rare look, by the rule the lake's shader uses (model.ts). `u` and `v`
    say where on the creature, in body lengths: only a rainbow one cares. */
export function tinted(look: Look, r: number, g: number, b: number, u = 0, v = 0): [number, number, number] {
  const l = (0.3 * r + 0.55 * g + 0.15 * b) ** 0.4545, own = [r, g, b];
  const blend = (dark: number[], mid: number[], light: number[], a: number, z: number, keep: number): [number, number, number] =>
    own.map((o, i) => { const m = dark[i]! + (mid[i]! - dark[i]!) * ramp(0, a, l), c = m + (light[i]! - m) * ramp(z, 1, l); return o + (c - o) * keep; }) as [number, number, number];
  if (look === "golden") return blend([0.10, 0.034, 0.003], [0.80, 0.36, 0.022], [1, 0.86, 0.40], 0.62, 0.55, 0.94);
  if (look === "albino") return blend([0.42, 0.20, 0.19], [0.93, 0.76, 0.72], [1, 0.97, 0.95], 0.55, 0.5, 0.95);
  if (look === "midnight") return blend([0.003, 0.003, 0.014], [0.050, 0.028, 0.19], [0.46, 0.34, 1], 0.7, 0.6, 0.95);
  return [0, 1, 2].map((i) => { const hue = 0.5 + 0.5 * Math.cos(6.2832 * (u * 1.15 + v * 0.7 + i / 3)); return own[i]! + (hue ** 1.6 * (0.16 + 0.95 * l) + 0.10 * l * l - own[i]!) * 0.88; }) as [number, number, number];
}

/** The same picture in a rare colour. */
function castShape(id: string, look: Look): HTMLCanvasElement {
  let c = cast.get(look + id);
  if (!c) {
    const { image } = sheet(id), a = pictureOf(id);
    c = document.createElement("canvas"); c.width = a.w; c.height = a.h;
    const x = c.getContext("2d")!; x.drawImage(image, 0, 0);
    const px = x.getImageData(0, 0, a.w, a.h), d = px.data;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]) {
      const q = i / 4, u = ((q % a.w) - a.w / 2) / a.ppl, v = (a.h / 2 - Math.floor(q / a.w)) / a.ppl;
      tinted(look, LINEAR[d[i]!]!, LINEAR[d[i + 1]!]!, LINEAR[d[i + 2]!]!, u, v).forEach((w, j) => { d[i + j] = 255 * Math.min(1, w) ** 0.4545; });
    }
    x.putImageData(px, 0, 0); cast.set(look + id, c);
  }
  return c;
}

/** Draws a frame of any picture centred on (0, 0), as large as fits in maxW x maxH.
    `top` keeps only that share of its height, from the top down. */
export function drawPicture(ctx: CanvasRenderingContext2D, id: string, frame: number, maxW: number, maxH: number, pixelScale: number, dark = false, top = 1, look: Look | null = null): void {
  const a = pictureOf(id), s = sheet(id), h = Math.round(a.h * top);
  if (!s.ready) return;
  const k = Math.min(maxW / a.w, maxH / h);
  ctx.imageSmoothingEnabled = !!a.webp || k * pixelScale < 2;      // big pixels stay sharp, small pictures stay clean
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(dark ? darkShape(id) : look ? castShape(id, look) : s.image, frame * a.w, 0, a.w, h, -a.w * k / 2, -h * k / 2, a.w * k, h * k);
  ctx.imageSmoothingEnabled = true;
}

/** A creature, at `phase` of its swim. A fish swings its tail toward you and away, so in a
    photo from the side its back half draws together and spreads again, a slice at a time. */
export function drawSprite(ctx: CanvasRenderingContext2D, species: AnySpecies, phase: number, maxW: number, maxH: number, puff: number, pixelScale: number, dark: boolean, look: Look | null = null): void {
  const id = pictureFor(species, true, puff), style = styleOf(species, id), a = pictureOf(id), s = sheet(id);
  if (dark || !(style === "fish" || style === "shark" || style === "long")) {
    ctx.save();
    if (!dark && style !== "still") { const q = Math.sin(phase) * (style === "jelly" || style === "squid" ? 0.05 : 0.025); ctx.scale(1 - q, 1 + q); }
    drawPicture(ctx, id, 0, maxW, maxH, pixelScale, dark, 1, look);
    ctx.restore();
    return;
  }
  if (!s.ready) return;
  const image = look ? castShape(id, look) : s.image;
  const k = Math.min(maxW / a.w, maxH / a.h), W = a.w * k, H = a.h * k, n = maxW > 120 ? 28 : 14, still = 0.45;      // the front stays as it is
  ctx.imageSmoothingQuality = "high";
  let x = W / 2 - W * still;
  ctx.drawImage(image, a.w * (1 - still), 0, a.w * still, a.h, x, -H / 2, W * still, H);
  const step = (1 - still) / n;
  for (let i = 0; i < n; i++) {
    const d = (i + 0.5) / n, swing = Math.cos(phase - d * 2.6) * d * 0.75, w = W * step * Math.cos(swing), sx = a.w * (1 - still - step * (i + 1));
    x -= w;
    // Each slice reaches a little under the last one, so no seam shows.
    ctx.drawImage(image, sx, 0, a.w * step + 1, a.h, x, -H / 2 + Math.sin(phase - d * 2.6) * d * d * H * 0.03, w * (1 + 1 / (a.w * step)), H);
  }
}
