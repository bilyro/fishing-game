import { Color, DirectionalLight, HemisphereLight, Mesh, OrthographicCamera, Scene } from "three";
import type { WebGLRenderer } from "three";
import type { AnySpecies } from "../types";
import { creatureGeometry, hiddenGeometry } from "./creature-models";
import { displayRoll, facesViewer } from "./creatures";
import { creatureMaterial } from "./materials";

/* -------------------------------- THUMBS ---------------------------------
   Small pictures of the 3D models for the menus and the fight panel. Each is
   photographed once by the main renderer and kept as a 2D canvas.          */

const FRAMES = 8, SMALL = 128, LARGE = 256, PER_TICK = 8;
const LARGE_KEPT = 12;               // big pictures are heavy: keep only a few species
const IDLE_TICKS = 60;               // and never throw out one that is still on screen
/** Picture width in creature lengths, leaving room for fins and swimming. */
export const THUMB_SPAN = 1.3;

interface Job { key: string; species: AnySpecies | null; frame: number; size: number; }

export class Thumbs {
  private shots = new Map<string, (HTMLCanvasElement | undefined)[]>();
  private queue = new Map<string, Job>();
  private scene = new Scene();
  private cam = new OrthographicCamera(-THUMB_SPAN / 2, THUMB_SPAN / 2, THUMB_SPAN / 2, -THUMB_SPAN / 2, 0.1, 10);
  private mat = creatureMaterial();
  private mesh = new Mesh(hiddenGeometry(), this.mat.material);
  private large = new Map<string, number>();   // picture set -> tick it was last drawn
  private tick = 0;

  constructor() {
    const key = new DirectionalLight("#fff4e0", 2.4);
    key.position.set(-1, 2, 2.5);
    this.scene.add(key, new HemisphereLight("#e8f5ff", "#6a8296", 1.7), this.mesh);
    this.mesh.rotation.order = "YZX"; this.mesh.frustumCulled = false;
    this.cam.position.set(0, 0, 4);
    this.mat.u.uInWater.value = 0;
    this.mat.u.uTintColor.value = new Color("#bee2ff");
  }

  /** The picture nearest to `phase`, or null while none has been taken yet.
      `species` null is the shape shown for a creature never caught. */
  get(species: AnySpecies | null, phase: number, pixels: number): HTMLCanvasElement | null {
    const id = species?.id ?? "?";
    const size = pixels > SMALL * 1.25 && this.claimLarge(id + LARGE) ? LARGE : SMALL, key = id + size;
    let list = this.shots.get(key);
    if (!list) this.shots.set(key, list = []);
    const turn = phase / (Math.PI * 2), frame = Math.floor((turn - Math.floor(turn)) * FRAMES) % FRAMES;
    if (!list[frame]) this.queue.set(key + ":" + frame, { key, species, frame, size });
    return list[frame] ?? list.find(Boolean) ?? null;
  }

  /** Makes room for a big picture set, or says no when all places are in use. */
  private claimLarge(key: string): boolean {
    if (!this.large.has(key) && this.large.size >= LARGE_KEPT) {
      const old = [...this.large].find(([, seen]) => this.tick - seen > IDLE_TICKS);
      if (!old) return false;
      this.large.delete(old[0]); this.shots.delete(old[0]);
    }
    this.large.set(key, this.tick);
    return true;
  }

  /** Takes a few waiting pictures. Runs before the main scene is drawn, which wipes them. */
  shoot(renderer: WebGLRenderer): void {
    this.tick++;
    if (!this.queue.size) return;
    const gl = renderer.domElement, ratio = renderer.getPixelRatio();
    let n = 0;
    for (const [id, j] of this.queue) {
      if (n++ >= PER_TICK) break;
      this.queue.delete(id);
      const list = this.shots.get(j.key), size = Math.min(j.size, gl.width, gl.height);
      if (!list) continue;
      const s = j.species, u = this.mat.u, m = this.mesh;
      m.geometry = s ? creatureGeometry(s) : hiddenGeometry();
      u.uDark.value = s ? 0 : 1;
      u.uPhase.value = u.uFlap.value = (j.frame / FRAMES) * Math.PI * 2;
      const yaw = s && facesViewer(s) ? -0.25 : -0.42;
      m.rotation.set(s ? displayRoll(s) : 0.08, yaw, 0);
      const c = m.geometry.boundingBox!;
      m.position.set(0, -(c.min.y + c.max.y) / 2, 0);

      renderer.setViewport(0, 0, size / ratio, size / ratio);
      renderer.setScissor(0, 0, size / ratio, size / ratio);
      renderer.setScissorTest(true);
      renderer.setClearColor(0x000000, 0);
      renderer.render(this.scene, this.cam);
      const shot = document.createElement("canvas");
      shot.width = shot.height = size;
      shot.getContext("2d")!.drawImage(gl, 0, gl.height - size, size, size, 0, 0, size, size);
      list[j.frame] = shot;
    }
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, gl.width / ratio, gl.height / ratio);
  }
}
