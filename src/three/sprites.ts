import { DoubleSide, LinearFilter, Mesh, MeshLambertMaterial, NoColorSpace, PlaneGeometry, Texture, Vector4 } from "three";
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

/** Hidden creatures all wear one shape; big ones get it with finer pixels. */
const SHADOW = "shadow", SHADOW_BIG = "shadow_big", BIG = 100;
const PUFFED = 0.45;                 // past this a pufferfish is drawn blown up
const PALE = "#bee2ff";

export const hasArt = (id: string): boolean => id in ART;

/** Which picture shows a creature: its own, or the shared shadow while hidden. */
export function pictureFor(s: AnySpecies, shown: boolean, puff = 0): string {
  if (!shown || !hasArt(s.id)) return s.length > BIG ? SHADOW_BIG : SHADOW;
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
    const m = new MeshLambertMaterial({ side: DoubleSide, transparent: true, depthWrite: true });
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

/* ------------------------------ 2D PICTURES ------------------------------ */

const pale = new Map<string, HTMLCanvasElement>();

/** The whole sheet as one flat pale colour, for creatures not caught yet. */
function paleSheet(id: string): HTMLCanvasElement {
  let c = pale.get(id);
  if (!c) {
    const { image } = sheet(id);
    c = document.createElement("canvas");
    c.width = image.width; c.height = image.height;
    const x = c.getContext("2d")!;
    x.drawImage(image, 0, 0);
    x.globalCompositeOperation = "source-in"; x.fillStyle = PALE; x.fillRect(0, 0, c.width, c.height);
    pale.set(id, c);
  }
  return c;
}

/** Draws a creature centred on (0, 0), about `length` long and never larger
    than 1.3 lengths either way. `species` null is the unknown shape. */
export function drawPicture(ctx: CanvasRenderingContext2D, species: AnySpecies | null, phase: number, length: number, puff: number, pixelScale: number): void {
  const id = species ? pictureFor(species, true, puff) : SHADOW, a: Art = ART[id]!, s = sheet(id);
  if (!s.ready) return;
  const k = Math.min(length / a.ppl, (length * 1.3) / a.w, (length * 1.3) / a.h), f = frameAt(phase, a.n);
  ctx.imageSmoothingEnabled = k * pixelScale < 2;      // big pixels stay sharp, small pictures stay clean
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(species ? s.image : paleSheet(id), f * a.w, 0, a.w, a.h, -a.w * k / 2, -a.h * k / 2, a.w * k, a.h * k);
  ctx.imageSmoothingEnabled = true;
}

/** Eases a turn from one facing to the other without ever going invisible. */
export function turnToward(face: number, want: number, k: number): number {
  const f = face + (want - face) * clamp(k, 0, 1);
  return Math.abs(f) < 0.12 ? (want < 0 ? -0.12 : 0.12) : f;
}
