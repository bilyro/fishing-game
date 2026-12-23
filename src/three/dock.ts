import {
  BoxGeometry, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry,
  Mesh, MeshBasicMaterial, PlaneGeometry
} from "three";
import type { ShaderMaterial } from "three";
import { ANGLER_IDLE_SWAY_AMP, ANGLER_IDLE_SWAY_RATE, CONFIG, currentRodCosmetic, TREASURE_SINK } from "../config";
import { baitTaken, currentBait } from "../gear";
import { state } from "../state";
import { clamp, lerp, mixHex } from "../util";
import { getRodTip, LURE_HANG, LURE_RING, ROD_CTRL } from "../rod";
import { toWorldX, toWorldY } from "./projection";
import { GeoBuilder, makeRandom } from "./geo";
import { glowMaterial, sceneMaterial } from "./materials";
import { frameAt, Ribbon, Sprite } from "./sprites";
import { ART } from "./art-data";
import { chestY } from "../bonus";
import { manPicture } from "../outfits";

/* --------------------------------- DOCK ----------------------------------
   The pier, the fisherman, and his tackle: rod, float and lure.            */

const DECK_Y = 34;
const ANGLER_X = toWorldX(196);
const HAND = { x: 32.5, y: 57.5 };             // rod hand, relative to the angler's feet: art/fisherman.ts
const HIP = { x: -2, y: 33 };                  // he leans from here; his legs and the box stay put
const ANGLER_Z = 6;                            // his picture stands just in front of the rod butt
const BREATH = [0, 1, 2, 3], BLINK = 4, BLINK_EVERY = 4.3, BLINK_FOR = 0.13;
const FIGHT_LEAN = 0.16;
const CHEST_SIZE = 62;
const ROD_LENGTH = 115, ROD_STEPS = 24;          // the rod picture's length: art/tackle.ts
const REEL_AT = 36;                            // how far up the rod the reel hangs
const BAIT_SIZE = 1.3;

function buildDock(): BufferGeometry {
  const b = new GeoBuilder(), rnd = makeRandom(3);
  const right = toWorldX(300), left = right - 1500, front = 74, back = -118;
  for (let x = right - 12; x > left; x -= 25) {
    b.add(new BoxGeometry(23, 7, front - back + rnd(-6, 8)), mixHex("#b98350", "#7d5230", rnd(0, 0.75)),
          { at: [x, DECK_Y - 3.5 + rnd(-0.8, 0.8), (front + back) / 2 + rnd(-3, 3)], rot: [0, rnd(-0.012, 0.012), 0] });
  }
  for (const z of [front - 14, back + 14]) b.add(new BoxGeometry(1500, 11, 9), "#6b4527", { at: [(left + right) / 2, DECK_Y - 13, z] });
  for (let x = right - 26; x > left; x -= 150) {
    for (const z of [front - 6, back + 8]) {
      const top = z > 0 ? DECK_Y + 5 : DECK_Y + 24, foot = -500;
      b.add(new CylinderGeometry(8, 10, top - foot, 7), (c) => (c.y < -4 ? "#4a5a3c" : mixHex("#7a5030", "#5c3a20", rnd())),
            { at: [x, (top + foot) / 2, z] });
      b.add(new CylinderGeometry(9.5, 9.5, 5, 7), "#d9cba8", { at: [x, top - 4, z] });
    }
  }
  const lampX = right - 26, lampZ = back + 8;            // lantern post
  b.add(new CylinderGeometry(3.4, 4.6, 92, 6), "#4d3220", { at: [lampX, DECK_Y + 64, lampZ] });
  b.add(new BoxGeometry(22, 3, 3), "#4d3220", { at: [lampX + 8, DECK_Y + 106, lampZ] });
  b.add(new ConeGeometry(9, 7, 6), "#2f3742", { at: [lampX + 16, DECK_Y + 100, lampZ] });
  // Bucket and tackle box
  b.add(new CylinderGeometry(12, 9, 20, 9), (c) => (c.y > DECK_Y + 16 ? "#dfe8ee" : "#7d95a6"), { at: [toWorldX(262), DECK_Y + 10, 34] });
  b.add(new BoxGeometry(34, 15, 20), "#c2452f", { at: [toWorldX(120), DECK_Y + 7.5, 40], rot: [0, 0.3, 0] });
  b.add(new BoxGeometry(35, 5, 21), "#e8e0cf", { at: [toWorldX(120), DECK_Y + 17, 40], rot: [0, 0.3, 0] });
  return b.build();
}

function buildFloat(): BufferGeometry {
  return new GeoBuilder()
    .add(new IcosahedronGeometry(9.5, 2), (c) => (c.y > 0.8 ? "#ef3f3a" : c.y > -1.4 ? "#1d2530" : "#fbfbf6"))
    .add(new CylinderGeometry(1.3, 1.3, 13, 5), "#fbd24e", { at: [0, 13, 0] }).build();
}

export class DockScene {
  readonly group = new Group();
  private angler = new Sprite(true);
  private seat = new Sprite(true);
  private chest = new Sprite(false);
  private anglerShadow: Mesh;
  private float: Mesh;
  private rod = new Ribbon(ROD_STEPS);
  private reel = new Sprite(true);
  private bait = new Sprite(false);
  private baitTilt = 0;
  private lamp: Mesh;
  private lampGlow: Mesh<PlaneGeometry, ShaderMaterial>;

  constructor() {
    const mat = sceneMaterial(), dock = new Mesh(buildDock(), mat);
    // A flat picture throws no proper shadow, so an unseen body does it for him.
    this.anglerShadow = new Mesh(new CylinderGeometry(13, 17, 104, 8), new MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    this.anglerShadow.position.set(ANGLER_X, DECK_Y + 52, 0);
    this.float = new Mesh(buildFloat(), mat);
    dock.castShadow = dock.receiveShadow = this.anglerShadow.castShadow = true;

    const lx = toWorldX(290), ly = DECK_Y + 91, lz = -110;
    this.lamp = new Mesh(new IcosahedronGeometry(6.5, 1), new MeshBasicMaterial({ color: "#ffd98a" }));
    this.lampGlow = new Mesh(new PlaneGeometry(210, 210), glowMaterial());
    this.lamp.position.set(lx, ly, lz); this.lampGlow.position.set(lx, ly, lz);
    this.lampGlow.material.uniforms.uColor!.value.set("#ff9c3a");
    this.lampGlow.renderOrder = 15;
    this.group.add(dock, this.anglerShadow, this.angler.mesh, this.seat.mesh, this.chest.mesh, this.rod.mesh, this.reel.mesh, this.float, this.bait.mesh, this.lamp, this.lampGlow);
  }

  update(dn: number): void {
    const h = state.hook, t = state.time;
    // The angler leans back into a fight and shifts his weight when idle.
    const tilt = -Math.sin(t * ANGLER_IDLE_SWAY_RATE * 2.4) * ANGLER_IDLE_SWAY_AMP + state.rodBend * FIGHT_LEAN;
    const frame = t % BLINK_EVERY < BLINK_FOR ? BLINK : BREATH[Math.floor(t * 2.2) % BREATH.length]!;
    const c = Math.cos(tilt), s = Math.sin(tilt);
    this.angler.place(manPicture(state.wardrobe.hat, state.wardrobe.coat), frame,
                      ANGLER_X + HIP.x - HIP.x * c + HIP.y * s, DECK_Y + HIP.y - HIP.x * s - HIP.y * c, ANGLER_Z, 1, 1, tilt);
    this.seat.place("seat", 0, ANGLER_X, DECK_Y, ANGLER_Z + 0.5, 1, 1, 0);
    const hx = HAND.x - HIP.x, hy = HAND.y - HIP.y;
    this.updateRod(ANGLER_X + HIP.x + hx * c - hy * s, DECK_Y + HIP.y + hx * s + hy * c);

    const night = 1 - dn, lit = 0.25 + 0.75 * night;
    (this.lamp.material as MeshBasicMaterial).color.set("#8a7a58").lerp(new Color("#ffe2a0"), lit);
    this.lampGlow.material.uniforms.uAlpha!.value = 0.9 * Math.max(0, night - 0.3) * (0.9 + 0.1 * Math.sin(t * 7));

    const inWater = state.phase === "sinking" || state.phase === "waiting" || state.phase === "biting" || state.phase === "treasure";
    const biting = state.phase === "biting";
    this.float.visible = inWater;
    this.float.position.set(toWorldX(h.x), 8 - (biting ? Math.sin(t * 30) * 6 : Math.sin(t * 2.2) * 2), 0);
    this.float.rotation.set(0, 0, biting ? Math.sin(t * 21) * 0.35 : Math.sin(t * 1.6) * 0.12);
    const idle = state.phase === "ready" || state.phase === "shop" || state.phase === "over";
    // The bait hangs by its hook's ring, trails behind when it is moved and jumps when jigged.
    const drag = state.phase !== "waiting" ? 0 : clamp((h.x - h.targetX) * 0.012, -0.45, 0.45), jig = h.jigT > 0 ? Math.sin(t * 26) * 0.3 : 0;
    this.baitTilt = lerp(this.baitTilt, drag, 0.15);
    const bait = currentBait().picture, pace = bait === "spinner" ? 9 : 4;
    this.bait.place(bait, frameAt(t * (h.jigT > 0 ? 16 : pace), ART[bait]!.n), toWorldX(idle ? CONFIG.ROD_X + 3 : h.x), toWorldY(idle ? LURE_HANG : h.y - LURE_RING), 0,
                    BAIT_SIZE, idle || state.phase === "aiming" ? -1 : 1, this.baitTilt + jig + Math.sin(t * 1.4) * 0.09);
    if (baitTaken()) this.bait.mesh.visible = false;          // swallowed
    const sunk = state.round.chest;
    this.chest.mesh.visible = false;
    if (sunk) this.chest.place("chest", 0, toWorldX(sunk.x), toWorldY(chestY(sunk.t)), 0, CHEST_SIZE, 1, sunk.t < TREASURE_SINK ? Math.sin(sunk.t * 4) * 0.16 : 0);
  }

  private updateRod(hx: number, hy: number): void {
    const tip = getRodTip(state.rodBend);
    const cx = toWorldX(ROD_CTRL.x), cy = toWorldY(ROD_CTRL.y), tx = toWorldX(tip.x), ty = toWorldY(tip.y);
    // The butt pokes out a little behind the hands.
    const bl = Math.hypot(cx - hx, cy - hy) || 1, sx = hx - (cx - hx) / bl * 16, sy = hy - (cy - hy) / bl * 16;
    const at = (k: number): { x: number; y: number } => {
      const m = 1 - k;
      return { x: m * m * sx + 2 * m * k * cx + k * k * tx, y: m * m * sy + 2 * m * k * cy + k * k * ty };
    };
    // Distances along the curve, so the picture is spread evenly over it.
    const far = [0];
    for (let i = 1, a = at(0); i <= ROD_STEPS; i++) { const b = at(i / ROD_STEPS); far.push(far[i - 1]! + Math.hypot(b.x - a.x, b.y - a.y)); a = b; }
    const along = (d: number): { x: number; y: number; dx: number; dy: number } => {
      const want = d / ROD_LENGTH * far[ROD_STEPS]!, inside = clamp(want, 0, far[ROD_STEPS]!);
      let i = 1; while (i < ROD_STEPS && far[i]! < inside) i++;
      const k = (i - 1 + (inside - far[i - 1]!) / (far[i]! - far[i - 1]!)) / ROD_STEPS, p = at(k);
      const vx = 2 * (1 - k) * (cx - sx) + 2 * k * (tx - cx), vy = 2 * (1 - k) * (cy - sy) + 2 * k * (ty - cy), v = Math.hypot(vx, vy) || 1;
      const over = want - inside;                          // the tip ring sits just past the end
      return { x: p.x + vx / v * over, y: p.y + vy / v * over, dx: vx / v, dy: vy / v };
    };
    const id = currentRodCosmetic(state.rodCosmetic).id, seat = along(REEL_AT);
    this.rod.place("rod_" + id, 3, along);
    const turn = state.phase === "reeling" ? state.time * 11 : 0;
    this.reel.place("reel_" + id, frameAt(turn, ART["reel_" + id]!.n), seat.x, seat.y, 3.5, 1, 1, Math.atan2(seat.dy, seat.dx));
  }
}
