import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry,
  Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, SphereGeometry, TorusGeometry
} from "three";
import type { ShaderMaterial } from "three";
import { ANGLER_IDLE_SWAY_AMP, ANGLER_IDLE_SWAY_RATE, CONFIG, currentRodCosmetic } from "../config";
import { state } from "../state";
import { mixHex } from "../util";
import { getRodTip, ROD_CTRL } from "../rod";
import { toWorldX, toWorldY } from "./projection";
import { GeoBuilder, loft, makeRandom, tube } from "./geo";
import { glowMaterial, sceneMaterial } from "./materials";

/* --------------------------------- DOCK ----------------------------------
   The pier, the fisherman, and his tackle: rod, float and lure.            */

const DECK_Y = 34;
const ANGLER_X = toWorldX(196);
const HAND = { x: 40, y: 58 };                 // rod hand, relative to the angler's feet
const FIGHT_LEAN = 0.10;
const ROD_SIDES = 5, ROD_SEGS = 12;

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

function buildAngler(): BufferGeometry {
  const b = new GeoBuilder();
  const skin = "#e6a883", coat = "#f08a24", coatDark = "#c96a14", beard = "#f3f1ea", hat = "#27566b", boot = "#4b3526", trousers = "#36506a";
  for (const s of [-1, 1]) {
    b.add(new CylinderGeometry(7, 6.4, 24, 7), trousers, { at: [s * 1.5, 21, s * 9] });
    b.add(new CylinderGeometry(7.6, 8, 14, 7), boot, { at: [s * 1.5, 8, s * 9] });
    b.add(new BoxGeometry(20, 7, 13), boot, { at: [s * 1.5 + 5, 3.5, s * 9] });
  }
  b.add(loft([{ x: 0, up: 15, down: 17, side: 18 }, { x: 14, up: 16, down: 18, side: 19 }, { x: 30, up: 13, down: 14, side: 18 }, { x: 38, up: 7, down: 8, side: 9 }], 9),
        (c) => (c.y < 36 ? coatDark : coat), { at: [0, 30, 0], rot: [0, 0, Math.PI / 2] });
  b.add(new CylinderGeometry(18.6, 18.6, 4, 9), "#5a3a22", { at: [1, 39, 0], scale: [0.95, 1, 1] });
  // Arms reach forward to the rod grip.
  const hand: [number, number, number] = [HAND.x, HAND.y, 0];
  b.add(tube([[2, 62, 17], [17, 49, 18], [HAND.x - 13, HAND.y - 7, 4]], 7, 5.4, 7), coat);
  b.add(tube([[2, 62, -17], [20, 54, -14], [HAND.x - 3, HAND.y - 1, -3]], 7, 5.4, 7), coatDark);
  b.add(new IcosahedronGeometry(5.6, 1), skin, { at: [HAND.x - 11, HAND.y - 6, 3] });
  b.add(new IcosahedronGeometry(5.6, 1), skin, { at: hand });
  // Head: face, nose, beard, beanie
  b.add(new IcosahedronGeometry(13, 1), skin, { at: [5, 82, 0], scale: [1, 1.05, 0.95] });
  b.add(new IcosahedronGeometry(3.6, 1), "#d98a6a", { at: [19, 82, 0] });
  b.add(new IcosahedronGeometry(12.5, 1), beard, { at: [9, 72, 0], scale: [0.95, 0.98, 1.02] });
  b.add(new BoxGeometry(4, 3, 15), beard, { at: [17.4, 77.6, 0] });
  for (const s of [-1, 1]) {
    b.add(new SphereGeometry(1.7, 6, 5), "#1b2128", { at: [16.4, 86, s * 5.4] });
    b.add(new BoxGeometry(2.4, 1.8, 6), beard, { at: [16.8, 90, s * 5.4], rot: [s * 0.15, 0, 0] });
  }
  b.add(new CylinderGeometry(8.5, 14.4, 14, 9), hat, { at: [3, 99, 0], rot: [0, 0, 0.08] });
  b.add(new CylinderGeometry(14.8, 14.8, 5.5, 9), "#3d7d95", { at: [4, 92, 0], rot: [0, 0, 0.08] });
  b.add(new IcosahedronGeometry(4.6, 1), "#e9f1f4", { at: [2, 108, 0] });
  return b.build();
}

function buildFloat(): BufferGeometry {
  return new GeoBuilder()
    .add(new IcosahedronGeometry(9.5, 2), (c) => (c.y > 0.8 ? "#ef3f3a" : c.y > -1.4 ? "#1d2530" : "#fbfbf6"))
    .add(new CylinderGeometry(1.3, 1.3, 13, 5), "#fbd24e", { at: [0, 13, 0] }).build();
}

function buildLure(): BufferGeometry {
  const b = new GeoBuilder();
  b.add(loft([{ x: -11, up: 1, down: 1, side: 1 }, { x: -5, up: 5, down: 5, side: 5 }, { x: 3, up: 6, down: 6, side: 6 }, { x: 10, up: 2, down: 2, side: 2 }], 7),
        (c) => (c.y > 2 ? "#ff5a3c" : "#ffd84d"), { rot: [0, 0, Math.PI / 2], at: [0, 2, 0] });
  for (const s of [-1, 1]) b.add(new SphereGeometry(1.7, 6, 5), "#10151c", { at: [2.4, 7, s * 4.6] });
  b.add(new TorusGeometry(6.4, 1.1, 5, 12, Math.PI * 1.25), "#e6edf3", { at: [-1, -14, 0], rot: [0, 0, Math.PI * 0.95] });
  b.add(new CylinderGeometry(1, 1, 8, 5), "#e6edf3", { at: [5.2, -10.5, 0] });
  for (let i = 0; i < 6; i++) b.add(new ConeGeometry(1.5, 14, 3), i % 2 ? "#fff3b0" : "#ff9d5c", { at: [Math.cos(i) * 3, -13, Math.sin(i) * 3], rot: [0.12 * Math.sin(i), 0, Math.PI + 0.12 * Math.cos(i)] });
  return b.build();
}

export class DockScene {
  readonly group = new Group();
  private angler: Mesh;
  private float: Mesh;
  private lure: Mesh;
  private rodGeo = new BufferGeometry();
  private rodMat = new MeshLambertMaterial({ flatShading: true });
  private lamp: Mesh;
  private lampGlow: Mesh<PlaneGeometry, ShaderMaterial>;

  constructor() {
    const mat = sceneMaterial(), dock = new Mesh(buildDock(), mat);
    this.angler = new Mesh(buildAngler(), mat);
    this.angler.position.set(ANGLER_X, DECK_Y, 0);
    this.float = new Mesh(buildFloat(), mat);
    this.lure = new Mesh(buildLure(), new MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: "#3a2a10" }));
    dock.castShadow = dock.receiveShadow = this.angler.castShadow = this.angler.receiveShadow = true;

    this.rodGeo.setAttribute("position", new BufferAttribute(new Float32Array((ROD_SEGS + 1) * ROD_SIDES * 3), 3));
    const idx: number[] = [];
    for (let i = 0; i < ROD_SEGS; i++) for (let k = 0; k < ROD_SIDES; k++) {
      const a = i * ROD_SIDES + k, c = i * ROD_SIDES + (k + 1) % ROD_SIDES;
      idx.push(a, c, a + ROD_SIDES, c, c + ROD_SIDES, a + ROD_SIDES);
    }
    this.rodGeo.setIndex(idx);
    const rod = new Mesh(this.rodGeo, this.rodMat);
    rod.frustumCulled = false;

    const lx = toWorldX(290), ly = DECK_Y + 91, lz = -110;
    this.lamp = new Mesh(new IcosahedronGeometry(6.5, 1), new MeshBasicMaterial({ color: "#ffd98a" }));
    this.lampGlow = new Mesh(new PlaneGeometry(210, 210), glowMaterial());
    this.lamp.position.set(lx, ly, lz); this.lampGlow.position.set(lx, ly, lz);
    this.lampGlow.material.uniforms.uColor!.value.set("#ff9c3a");
    this.lampGlow.renderOrder = 15;
    this.group.add(dock, this.angler, rod, this.float, this.lure, this.lamp, this.lampGlow);
  }

  update(dn: number): void {
    const h = state.hook, t = state.time;
    // The angler leans back into a fight and shifts his weight when idle.
    const tilt = -Math.sin(t * ANGLER_IDLE_SWAY_RATE * 2.4) * ANGLER_IDLE_SWAY_AMP + state.rodBend * FIGHT_LEAN;
    this.angler.rotation.set(0, -0.16, tilt);
    this.angler.scale.y = 1 + Math.sin(t * 1.9) * 0.006;
    const c = Math.cos(tilt), s = Math.sin(tilt);
    this.updateRod(ANGLER_X + HAND.x * c - HAND.y * s, DECK_Y + HAND.x * s + HAND.y * c);
    this.rodMat.color.set(currentRodCosmetic(state.rodCosmetic).rodColor);

    const night = 1 - dn, lit = 0.25 + 0.75 * night;
    (this.lamp.material as MeshBasicMaterial).color.set("#8a7a58").lerp(new Color("#ffe2a0"), lit);
    this.lampGlow.material.uniforms.uAlpha!.value = 0.9 * Math.max(0, night - 0.3) * (0.9 + 0.1 * Math.sin(t * 7));

    const inWater = state.phase === "sinking" || state.phase === "waiting" || state.phase === "biting";
    const biting = state.phase === "biting";
    this.float.visible = inWater;
    this.float.position.set(toWorldX(h.x), 8 - (biting ? Math.sin(t * 30) * 6 : Math.sin(t * 2.2) * 2), 0);
    this.float.rotation.set(0, 0, biting ? Math.sin(t * 21) * 0.35 : Math.sin(t * 1.6) * 0.12);
    const idle = state.phase === "ready" || state.phase === "shop" || state.phase === "over";
    if (idle) this.lure.position.set(toWorldX(CONFIG.ROD_X + 3), 26, 0);
    else this.lure.position.set(toWorldX(h.x), toWorldY(h.y), 0);
    this.lure.rotation.set(0, h.jigT > 0 ? t * 14 : t * 0.9, Math.sin(t * 1.4) * 0.12);
  }

  private updateRod(hx: number, hy: number): void {
    const tip = getRodTip(state.rodBend);
    const cx = toWorldX(ROD_CTRL.x), cy = toWorldY(ROD_CTRL.y), tx = toWorldX(tip.x), ty = toWorldY(tip.y);
    const p = this.rodGeo.getAttribute("position") as BufferAttribute;
    // The butt pokes out a little behind the hands.
    const bl = Math.hypot(cx - hx, cy - hy) || 1, sx = hx - (cx - hx) / bl * 16, sy = hy - (cy - hy) / bl * 16;
    for (let i = 0; i <= ROD_SEGS; i++) {
      const k = i / ROD_SEGS, m = 1 - k;
      const x = m * m * sx + 2 * m * k * cx + k * k * tx, y = m * m * sy + 2 * m * k * cy + k * k * ty;
      const dx = 2 * m * (cx - sx) + 2 * k * (tx - cx), dy = 2 * m * (cy - sy) + 2 * k * (ty - cy), d = Math.hypot(dx, dy) || 1;
      const r = i <= 2 ? 3.4 : 2.3 - 1.5 * k;
      for (let j = 0; j < ROD_SIDES; j++) {
        const a = (j / ROD_SIDES) * Math.PI * 2, n = Math.cos(a) * r;
        p.setXYZ(i * ROD_SIDES + j, x - (dy / d) * n, y + (dx / d) * n, Math.sin(a) * r);
      }
    }
    p.needsUpdate = true;
  }
}
