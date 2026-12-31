import { OrthographicCamera, Scene, WebGLRenderer } from "three";
import { DESIGNS } from "../src/three/designs";
import { FishModel } from "../src/three/model";
import { shared } from "../src/three/materials";
/* Photographs the creatures' 3D models (src/three/designs.ts) for the menus, and
   frames the four giants for the trophy board. */

export interface Photo { id: string; w: number; h: number; n: number; ppl: number; x: number; y: number; webp: string; }

const LONG = 560, ROUND = 400;              // pixels to a body length: a fish, and something about as tall as long
const FINER = 4, ROOM = 1.7;                // drawn at four times the size, on a square this many lengths wide
const LIFT = 500;                           // far above the waterline, where there is no murk
let gl: WebGLRenderer | null = null;

/** One model on a clear square, `ppl` pixels to its length. */
function shoot(id: string, ppl: number): HTMLCanvasElement {
  const px = Math.round(ppl * ROOM), d = DESIGNS[id]!, solid = !d.body.length, f = new FishModel(id, 999), m = f.mesh, u = m.material.uniforms, yaw = (solid ? 0.2 : 0.3) + (d.turn ?? 0);
  gl ??= new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  gl.setPixelRatio(1); gl.setSize(px * FINER, px * FINER); gl.setClearColor(0, 0);
  shared.uCaustic.value = 0; shared.uWaterTop.value.set("#8fc0cc"); shared.uWaterMid.value.set("#8fc0cc"); shared.uWaterBot.value.set("#8fc0cc");
  u.uYaw!.value.set(yaw - 0.1, yaw + 0.1, 0, 0); u.uWave!.value.set(1.2, solid || d.top ? 0.005 : 0.02, 3.2, 0);
  u.uPose!.value.set(0, d.top ? 0.75 : 0.08, d.top ? 0.2 : 0.16, 1); u.uFlap!.value = (d.flap ?? 0) * 0.5; u.uBeat!.value = 1;
  const scene = new Scene(), cam = new OrthographicCamera(-ROOM / 2, ROOM / 2, ROOM / 2, -ROOM / 2, -10, 10);
  scene.position.y = cam.position.y = LIFT; m.scale.setScalar(d.size ?? 1); scene.add(m); scene.updateMatrixWorld(true);
  gl.render(scene, cam);
  const c = document.createElement("canvas"), x = c.getContext("2d")!; c.width = c.height = px;
  x.imageSmoothingQuality = "high"; x.drawImage(gl.domElement, 0, 0, px, px);
  return c;
}

/** Cuts away the empty border, and says where the rest began. */
export function trim(id: string, c: HTMLCanvasElement, ppl: number): { c: HTMLCanvasElement; photo: Photo; left: number; top: number } {
  const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]! > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) throw new Error(id + " came out empty");
  if (!x0 || !y0 || x1 === c.width - 1 || y1 === c.height - 1) throw new Error(id + " does not fit its square");
  const w = x1 - x0 + 3, h = y1 - y0 + 3, o = document.createElement("canvas"); o.width = w; o.height = h;
  o.getContext("2d")!.drawImage(c, 1 - x0, 1 - y0);
  const r = (v: number): number => +v.toFixed(4);
  return { c: o, left: x0 - 1, top: y0 - 1, photo: { id, w, h, n: 1, ppl, x: r(((x0 + x1 + 1) / 2 - c.width / 2) / ppl), y: r(-((y0 + y1 + 1) / 2 - c.height / 2) / ppl), webp: o.toDataURL("image/webp", 0.86).split(",")[1]! } };
}

const isRound = (id: string): boolean => !DESIGNS[id]!.body.length || !!DESIGNS[id]!.top || id === "puffer_big";

/** A giant in a wooden frame, 1.14 units wide. */
function trophy(id: string): Photo {
  const ppl = 336, w = Math.round(1.14 * ppl), h = Math.round(0.43 * ppl), c = document.createElement("canvas"), x = c.getContext("2d")!; c.width = w; c.height = h;
  const box = (hue: string, i: number): void => { x.fillStyle = hue; x.beginPath(); x.roundRect(i, i, w - 2 * i, h - 2 * i, Math.max(2, 9 - i / 3)); x.fill(); };
  box("#3c2413", 0); box("#8f5f37", 4); box("#54341c", 13); box("#ead9ae", 17);
  const p = trim(id, shoot(id, 420), 420).c, k = Math.min((w - 48) / p.width, (h - 42) / p.height);
  x.imageSmoothingQuality = "high"; x.drawImage(p, (w - p.width * k) / 2, (h - p.height * k) / 2, p.width * k, p.height * k);
  return { id: "trophy_" + id, w, h, n: 1, ppl, x: 0, y: 0, webp: c.toDataURL("image/webp", 0.9).split(",")[1]! };
}

export const photo = (id: string): Photo => id.startsWith("trophy_") ? trophy(id.slice(7)) : trim(id, shoot(id, isRound(id) ? ROUND : LONG), isRound(id) ? ROUND : LONG).photo;
