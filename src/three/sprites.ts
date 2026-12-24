import { BufferAttribute, BufferGeometry, DoubleSide, Float32BufferAttribute, LinearFilter, Mesh, MeshLambertMaterial, NoColorSpace, PlaneGeometry, Texture } from "three";
import { BOSS_IDS, SPECIES } from "../config";
import { clamp } from "../util";
import type { AnySpecies } from "../types";
import { ART } from "./art-data";
import type { Art } from "./art-data";
import { patchSprite, spriteUniforms } from "./materials";
import type { SpriteUniforms } from "./materials";

/* ------------------------------- SPRITES ---------------------------------
   The creatures and the fisherman are pixel art, made by art/ and packed into
   art-data.ts. In the lake each is a flat picture standing in the 3D world;
   menus draw the same pictures straight onto the 2D canvas.                */

/** A hidden creature shows its family at most; big plain ones get finer pixels. A giant
    is no secret: it has a shape of its own. */
const SHADOW = "shadow", SHADOW_BIG = "shadow_big", BIG = 100;
const GIANTS: readonly string[] = BOSS_IDS;
const PUFFED = 0.45;                 // past this a pufferfish is drawn blown up
const SHAPE = "rgba(2, 14, 26, 0.55)";

export const hasArt = (id: string): boolean => id in ART;

const LONG: readonly string[] = ["eel", "moray"], DEEP: readonly string[] = ["clown", "bluegill", "damsel", "puffer", "lionfish", "napoleon"];
const FAMILY: Partial<Record<AnySpecies["shape"], string>> = { crab: "sh_crawler", ray: "sh_ray", squid: "sh_arms", shark: "sh_hunter", marlin: "sh_hunter" };
const familyOf = (s: AnySpecies): string | undefined => LONG.includes(s.id) ? "sh_long" : DEEP.includes(s.id) ? "sh_deep" : FAMILY[s.shape];

// A family shows only where two kinds or more share it: alone, it would name the fish.
const shared = new Map<string, string>();
for (const s of SPECIES) {
  const f = familyOf(s);
  if (f && !s.junk && SPECIES.some((o) => o !== s && o.location === s.location && familyOf(o) === f)) shared.set(s.id, f);
}

/** Which picture shows a creature: its own, or a shadow while hidden. */
export function pictureFor(s: AnySpecies, shown: boolean, puff = 0): string {
  if (!shown && shared.has(s.id)) return shared.get(s.id)!;
  if (!hasArt(s.id) || (!shown && !GIANTS.includes(s.id))) return s.length > BIG ? SHADOW_BIG : SHADOW;
  return puff > PUFFED && hasArt(s.id + "_big") ? s.id + "_big" : s.id;
}

/** How much a frightened creature swells, on top of switching pictures. */
export function puffScale(s: AnySpecies, puff: number): number {
  if (s.shape !== "puffer") return 1;
  return hasArt(s.id + "_big") ? (puff > PUFFED ? 0.82 + 0.18 * puff : 1 + 0.2 * puff) : 1 + 0.14 * puff;
}

export function frameAt(phase: number, frames: number): number {
  const turn = phase / (Math.PI * 2);
  return Math.floor((turn - Math.floor(turn)) * frames) % frames;
}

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
    image.src = "data:image/png;base64," + ART[id]!.png;
    sheets.set(id, s);
  }
  return s;
}

/** Unpacks every picture up front, so none pops in late. */
export function loadSprites(): void { for (const id of Object.keys(ART)) sheet(id); }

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
    const a = ART[id]!, s = sheet(id), m = this.mesh;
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
    const a = ART[id]!, s = sheet(id), w = a.w / a.ppl, top = a.y + a.h / a.ppl / 2, low = a.y - a.h / a.ppl / 2;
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
    const { image } = sheet(id), a = ART[id]!;
    c = document.createElement("canvas");
    c.width = a.w; c.height = a.h;
    const x = c.getContext("2d")!;
    x.drawImage(image, 0, 0);
    x.globalCompositeOperation = "source-in"; x.fillStyle = SHAPE; x.fillRect(0, 0, c.width, c.height);
    shapes.set(id, c);
  }
  return c;
}

/** Draws a frame of any picture centred on (0, 0), as large as fits in maxW x maxH.
    `top` keeps only that share of its height, from the top down. */
export function drawPicture(ctx: CanvasRenderingContext2D, id: string, frame: number, maxW: number, maxH: number, pixelScale: number, dark = false, top = 1): void {
  const a: Art = ART[id]!, s = sheet(id), h = Math.round(a.h * top);
  if (!s.ready) return;
  const k = Math.min(maxW / a.w, maxH / h);
  ctx.imageSmoothingEnabled = k * pixelScale < 2;      // big pixels stay sharp, small pictures stay clean
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(dark ? darkShape(id) : s.image, frame * a.w, 0, a.w, h, -a.w * k / 2, -h * k / 2, a.w * k, h * k);
  ctx.imageSmoothingEnabled = true;
}

/** The same for a creature, at `phase` of its swim. */
export function drawSprite(ctx: CanvasRenderingContext2D, species: AnySpecies, phase: number, maxW: number, maxH: number, puff: number, pixelScale: number, dark: boolean): void {
  const id = pictureFor(species, true, puff);
  drawPicture(ctx, id, dark ? 0 : frameAt(phase, ART[id]!.n), maxW, maxH, pixelScale, dark);
}

/** Eases a turn from one facing to the other without ever going invisible. */
export function turnToward(face: number, want: number, k: number): number {
  const f = face + (want - face) * clamp(k, 0, 1);
  return Math.abs(f) < 0.12 ? (want < 0 ? -0.12 : 0.12) : f;
}
