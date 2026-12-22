import { PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { CONFIG } from "../config";
import { state } from "../state";
import { clamp } from "../util";
import type { AnySpecies } from "../types";
import type { SeasonInfo } from "../palette";
import { skyColors, waterColors } from "../palette";
import { EYE_Z, FAR, NEAR, frustumFor, visibleRect } from "./projection";
import { LEVELS, QualityGovernor } from "./quality";
import { shared } from "./materials";
import { World } from "./world";
import { Decor } from "./decor";
import { DockScene } from "./dock";
import { Creatures } from "./creatures";
import { Effects } from "./effects";
import { Thumbs } from "./thumbs";

/* -------------------------------- STAGE ----------------------------------
   Owns the WebGL canvas that sits under the 2D one: renderer, camera and the
   order things update in. The rest of the game calls only what is exported. */

interface Overlay { scale: number; offX: number; offY: number; }

class Stage {
  private scene = new Scene();
  private camera = new PerspectiveCamera();
  private governor = new QualityGovernor();
  private world = new World(this.scene);
  private decor = new Decor();
  private dock = new DockScene();
  private creatures = new Creatures();
  private effects = new Effects();
  readonly thumbs = new Thumbs();
  private eyeX = 0;
  private eyeY = 105;
  private last = 0;
  private cssW = 1;
  private cssH = 1;

  constructor(readonly renderer: WebGLRenderer) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    this.camera.matrixAutoUpdate = true;
    this.scene.add(this.decor.group, this.dock.group, this.creatures.group, this.effects.group);
    this.applyLevel();
  }

  resize(cssW: number, cssH: number): void {
    this.cssW = Math.max(1, cssW); this.cssH = Math.max(1, cssH);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, LEVELS[this.governor.level]!.dpr));
    this.renderer.setSize(this.cssW, this.cssH, false);
  }

  private applyLevel(): void {
    const q = LEVELS[this.governor.level]!;
    this.world.sun.castShadow = q.shadows;
    this.world.setDecor(q.decor); this.decor.setExtras(q.decor);
    this.resize(this.cssW, this.cssH);
  }

  /** `covered` skips the lake while an opaque screen hides all of it. */
  draw(view: Overlay, canvasW: number, canvasH: number, dn: number, season: SeasonInfo, covered: boolean): void {
    const now = performance.now(), ms = now - this.last, dt = clamp(ms / 1000, 0, 0.05);
    this.last = now;
    this.thumbs.shoot(this.renderer);
    if (covered) return;
    if (this.governor.sample(ms)) this.applyLevel();

    // The eye follows the lure a little, and dips with it.
    const h = state.hook, title = state.phase === "ready" || state.phase === "shop" || state.phase === "over";
    const wantX = title ? Math.sin(state.time * 0.16) * 90 : clamp((h.x - CONFIG.VW / 2) / 560, -1, 1) * 90;
    const wantY = 105 - (title ? 0 : clamp((h.y - CONFIG.WATER_TOP) / 430, 0, 1) * 25);
    const ease = 1 - Math.exp(-dt * 1.8);
    this.eyeX += (wantX - this.eyeX) * ease; this.eyeY += (wantY - this.eyeY) * ease;

    const f = frustumFor(visibleRect(view, canvasW, canvasH), this.eyeX, this.eyeY);
    this.camera.position.set(this.eyeX, this.eyeY, EYE_Z);
    this.camera.projectionMatrix.makePerspective(f.left, f.right, f.top, f.bottom, NEAR, FAR);
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();

    const gl = this.renderer.domElement, ratio = canvasH / gl.height;
    shared.uTime.value = state.time;
    shared.uView.value.set(view.offY, view.scale, canvasH, ratio);

    this.decor.show(state.location);
    this.world.update(dn, skyColors(dn, season), waterColors(dn, season), this.eyeX, this.eyeY, view.scale / ratio);
    this.dock.update(dn);
    this.creatures.update(dt, this.eyeX, this.eyeY);
    this.effects.update();
    this.renderer.render(this.scene, this.camera);
  }
}

let stage: Stage | null = null;
let lost = false;

/** Starts 3D on `canvas`. False means this device or browser has no WebGL. */
export function startStage(canvas: HTMLCanvasElement, onLost: () => void, onRestored: () => void): boolean {
  try {
    stage = new Stage(new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }));
  } catch (err) {
    console.error(err);
    return false;
  }
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true; canvas.style.visibility = "hidden";   // some browsers paint a dead canvas white
    onLost();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false; canvas.style.visibility = "";
    onRestored();
  });
  return true;
}

export const stageReady = (): boolean => stage !== null;
/** True while the device has taken the graphics away. */
export const stageLost = (): boolean => lost;
export const resizeStage = (w: number, h: number): void => { stage?.resize(w, h); };
export const drawStage = (...a: Parameters<Stage["draw"]>): void => { stage?.draw(...a); };
export const creatureThumb = (s: AnySpecies | null, phase: number, pixels: number): HTMLCanvasElement | null =>
  stage?.thumbs.get(s, phase, pixels) ?? null;
/** Counters for tests and tuning. */
export const stageInfo = (): { calls: number; triangles: number } | null =>
  stage && { calls: stage.renderer.info.render.calls, triangles: stage.renderer.info.render.triangles };
