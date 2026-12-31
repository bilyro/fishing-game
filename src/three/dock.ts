import {
  BoxGeometry, BufferGeometry, CylinderGeometry, Group, IcosahedronGeometry,
  Mesh, MeshBasicMaterial, PlaneGeometry
} from "three";
import type { ShaderMaterial } from "three";
import { CONFIG, currentRodCosmetic, TREASURE_SINK } from "../config";
import { baitTaken, currentBait } from "../gear";
import { state } from "../state";
import { clamp, lerp } from "../util";
import type { Location } from "../types";
import { broken, floatPose, flying, LURE_HANG, LURE_RING, rodLine, rodShape, swing } from "../rod";
import { toWorldX, toWorldY } from "./projection";
import { GeoBuilder } from "./geo";
import { placeSteps } from "./pier";
import { Built, type Steps } from "./steps";
import { glowMaterial, sceneMaterial } from "./materials";
import { frameAt, Ribbon, Sprite } from "./sprites";
import { ART } from "./art-data";
import { chestY } from "../bonus";
import { input } from "../input";
import { isBoss } from "../bosses";
import { Man } from "./man";
import { Poser } from "./man-pose";
import type { Moment } from "./man-pose";

/* --------------------------------- DOCK ----------------------------------
   The fisherman on his pier or boat, his things, and his tackle: rod, float
   and lure.            */

export const DECK_Y = 34;
// Where his things stand, and where the lantern hangs from its post's foot.
const BOX = { x: toWorldX(120), z: 36 }, PAIL = { x: toWorldX(266), z: 30 }, LAMP = { x: toWorldX(280), z: -64 };
const LANTERN = { x: 21.8, y: 93 };
const RING = { x: toWorldX(150), y: 14, z: 82 };       // the boat's life ring, on its side
const ANGLER_X = toWorldX(196);
const ANGLER_Z = 2;
const CHEST_SIZE = 62;
const ROD_LENGTH = 115, ROD_STEPS = 24;          // the rod picture's length: art/tackle.ts
const BUTT = 22;                               // how much of the rod is behind his hand
const REEL_AT = 30;                            // how far up the rod the reel hangs
const HANDLE = { below: 8.3, r: 5.1, z: 7.5 };    // the reel's middle under the rod, and its handle: art/tackle.ts
// Where the line runs along the rod, and how far under it: off the reel, then through each ring (art/tackle.ts).
const LINE_VIA = [[REEL_AT + 5, 5.5], ...[0.48, 0.62, 0.75, 0.87].map((k) => [k * ROD_LENGTH, 3.9 - 1.3 * k]), [ROD_LENGTH, 0]] as [number, number][];
const BAIT_SIZE = 1.3;

/** Stands a picture on the deck by its lowest pixel, so it never floats or sinks. */
function stand(s: Sprite, id: string, x: number, z: number): void {
  const a = ART[id]!;
  s.place(id, 0, x, DECK_Y - a.y + (a.h / 2 - 1) / a.ppl, z, 1, 1, 0);
}

/** Flat pictures throw no proper shadow, so unseen bodies do it for them. */
function shadowBodies(): BufferGeometry {
  return new GeoBuilder()
    .add(new CylinderGeometry(13, 17, 104, 8), "#000000", { at: [ANGLER_X, DECK_Y + 52, 0] })
    .add(new BoxGeometry(30, 16, 16), "#000000", { at: [BOX.x, DECK_Y + 8, BOX.z - 4] })
    .add(new CylinderGeometry(11, 9, 20, 8), "#000000", { at: [PAIL.x, DECK_Y + 10, PAIL.z - 4] })
    .add(new CylinderGeometry(3.5, 4.5, 112, 6), "#000000", { at: [LAMP.x, DECK_Y + 56, LAMP.z - 4] })
    .build();
}

function buildFloat(): BufferGeometry {
  return new GeoBuilder()
    .add(new IcosahedronGeometry(9.5, 2), (c) => (c.y > 0.8 ? "#ef3f3a" : c.y > -1.4 ? "#1d2530" : "#fbfbf6"))
    .add(new CylinderGeometry(1.3, 1.3, 13, 5), "#fbd24e", { at: [0, 13, 0] }).build();
}

export class DockScene {
  readonly group = new Group();
  private man = new Man();
  private poser = new Poser();
  private end: Moment["end"] = null;
  private endAt = 0;
  private chest = new Sprite(false);
  private box = new Sprite(true);
  private pail = new Sprite(true);
  private post = new Sprite(true);
  private lantern = new Sprite(false);
  private ring = new Sprite(true);
  private places = new Built<Location, Mesh>((loc) => this.makePlace(loc));
  private mat = sceneMaterial();
  private float: Mesh;
  private rod = new Ribbon(ROD_STEPS);
  private reel = new Sprite(true);
  private bait = new Sprite(false);
  private baitTilt = 0;
  private lampGlow: Mesh<PlaneGeometry, ShaderMaterial>;

  constructor() {
    const shadows = new Mesh(shadowBodies(), new MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    this.float = new Mesh(buildFloat(), this.mat);
    shadows.castShadow = true;
    this.man.group.position.set(ANGLER_X, DECK_Y, ANGLER_Z);

    this.lampGlow = new Mesh(new PlaneGeometry(210, 210), glowMaterial());
    this.lampGlow.position.set(LAMP.x + LANTERN.x, DECK_Y + LANTERN.y, LAMP.z + 2);
    this.lampGlow.material.uniforms.uColor!.value.set("#ff9c3a");
    this.lampGlow.renderOrder = 15;
    this.group.add(shadows, this.box.mesh, this.pail.mesh, this.post.mesh, this.lantern.mesh, this.ring.mesh, this.man.group,
                   this.chest.mesh, this.rod.mesh, this.reel.mesh, this.float, this.bait.mesh, this.lampGlow);
  }

  /** The pier or boat for this place, built once. */
  private *makePlace(loc: Location): Steps<Mesh> {
    const m = new Mesh(yield* placeSteps(loc, DECK_Y), this.mat);
    m.castShadow = m.receiveShadow = true; m.visible = false;
    this.group.add(m);
    return m;
  }

  /** Builds a little more of a place ahead of time; false when it is ready. */
  prepare(loc: Location): boolean { return this.places.step(loc); }

  private showPlace(loc: Location): void {
    const m = this.places.get(loc);
    for (const other of this.places.all()) other.visible = other === m;
  }

  private placeThings(dn: number): void {
    this.showPlace(state.location);
    stand(this.box, "prop_tacklebox", BOX.x, BOX.z);
    stand(this.pail, "prop_bucket", PAIL.x, PAIL.z);
    stand(this.post, "prop_lamp", LAMP.x, LAMP.z);
    const lit = dn < 0.7;
    this.lantern.mesh.visible = false;
    if (lit) this.lantern.place("prop_lantern", 0, LAMP.x, DECK_Y - ART.prop_lamp!.y + (ART.prop_lamp!.h / 2 - 1) / ART.prop_lamp!.ppl, LAMP.z + 1, 1, 1, 0);
    this.ring.mesh.visible = false;
    if (state.location === "channel") this.ring.place("prop_lifering", 0, RING.x, RING.y, RING.z, 1, 1, 0);
  }

  update(dn: number): void {
    const h = state.hook, t = state.time;
    this.updateMan();

    this.placeThings(dn);
    const night = 1 - dn;
    this.lampGlow.material.uniforms.uAlpha!.value = 0.9 * Math.max(0, night - 0.3) * (0.9 + 0.1 * Math.sin(t * 7));

    const inWater = state.phase === "sinking" || state.phase === "waiting" || state.phase === "biting" || state.phase === "treasure";
    const biting = state.phase === "biting";
    const air = state.phase === "casting" && flying.on, lifted = flying.on && !inWater;
    this.float.visible = inWater || lifted;
    const float = lifted ? flying : floatPose(t, biting);
    this.float.position.set(toWorldX(lifted ? flying.x : h.x), toWorldY(float.y), 0);
    this.float.rotation.set(0, 0, float.tilt); this.float.scale.setScalar(air ? 0.2 + 0.8 * flying.size : lifted ? Math.max(0.05, flying.size) : 1);
    const idle = state.phase === "ready" || state.phase === "shop" || state.phase === "over";
    // The bait hangs by its hook's ring, trails behind when it is moved and jumps when jigged.
    const drag = state.phase !== "waiting" ? 0 : clamp((h.x - h.targetX) * 0.012, -0.45, 0.45), jig = h.jigT > 0 ? Math.sin(t * 26) * 0.3 : 0;
    this.baitTilt = air ? flying.tilt : lerp(this.baitTilt, drag, 0.15);
    const bait = currentBait().picture, pace = bait === "spinner" ? 9 : 4;
    this.bait.place(bait, frameAt(t * (h.jigT > 0 ? 16 : pace), ART[bait]!.n), toWorldX(idle ? CONFIG.ROD_X + 3 : h.x), toWorldY(idle ? LURE_HANG : h.y - LURE_RING), air ? 0 : -16 * clamp(swing.s * 3, 0, 1),
                    BAIT_SIZE * (0.15 + 0.85 * swing.fresh), idle || state.phase === "aiming" ? -1 : 1, this.baitTilt + jig + Math.sin(t * 1.4) * 0.09);
    if (baitTaken() || (state.phase === "resolving" && broken.on)) this.bait.mesh.visible = false;          // swallowed, or lost with the line
    const sunk = state.round.chest;
    this.chest.mesh.visible = false;
    if (sunk) this.chest.place("chest", 0, toWorldX(sunk.x), toWorldY(chestY(sunk.t)), 0, CHEST_SIZE, 1, sunk.t < TREASURE_SINK ? Math.sin(sunk.t * 4) * 0.16 : 0);
  }

  /** What the fisherman can see and feel right now. */
  private moment(): Moment {
    const h = state.hook, r = state.reel, b = state.banner, phase = state.phase === "paused" ? state.prevPhase : state.phase, t = state.time;
    const end = !b ? null : !b.landed ? "lost" : b.species && "junk" in b.species && b.species.junk ? "odd" : "won";
    if (end && !this.end) { this.end = end; this.endAt = t - b!.t - (broken.on ? CONFIG.SNAP_SECONDS : 0); }
    // He finishes his cheer or his sulk even once the card is gone, unless there is something to do.
    if (!end && (t - this.endAt > 4 || t < this.endAt || phase === "casting" || phase === "biting" || phase === "reeling" || (phase === "aiming" && state.cast.power > 0.08))) this.end = null;
    const f = h.fish, kg = b?.kg ?? f?.kg ?? 0, big = f ? isBoss(f.species) : !!b?.boss;
    const fight = phase === "reeling" && r ? r : null;
    if (kg || big) this.heft = big ? 1 : clamp(Math.log10(1 + kg) / 2.1, 0, 1);
    return { time: t, phase, strain: fight?.strain ?? 0, heft: this.heft, winding: !!fight && input.pressed, run: fight?.run ? fight.run.dir : 0, leaping: !!fight?.jump,
             power: phase === "aiming" ? state.cast.power : 0, cast: clamp(h.castT / CONFIG.CAST_SECONDS, 0, 1), swing: swing.s, jig: h.jigT > 0, end: this.end, since: t - this.endAt,
             look: phase === "ready" || phase === "shop" || phase === "over" ? { x: 200, y: 40 } : { x: toWorldX(h.x) - ANGLER_X, y: toWorldY(h.y) - DECK_Y } };
  }
  private heft = 0;

  private updateMan(): void {
    const m = this.moment(), { man, poser } = this;
    poser.update(m);
    const at = poser.hand(), rod = this.updateRod(ANGLER_X + at[0], DECK_Y + at[1], poser.now.hz, poser.now.arch, poser.handle), reel = rod.reel;
    man.dress(state.wardrobe.hat, state.wardrobe.coat);
    man.pose(poser.pose(m, rod.hand, { x: reel.x - ANGLER_X, y: reel.y - DECK_Y, z: HANDLE.z - ANGLER_Z + poser.now.hz, r: HANDLE.r }));
    // The rod goes back behind his head and hat, so the line along it does too.
    const hat = man.hatAt();
    for (const q of rodLine) q.hid = poser.now.hz < -2 && Math.hypot((q.x - CONFIG.VW / 2 - hat.x) / 17, (CONFIG.WATER_TOP - q.y - hat.y) / 25) < 1;
  }

  /** Bows the rod from his hand (hx, hy) to its tip, and turns the reel. Says which way it points in his hand, and where the reel's middle is. */
  private updateRod(hx: number, hy: number, hz: number, arch: number, handle: number): { hand: { dx: number; dy: number }; reel: { x: number; y: number } } {
    const tip = rodShape(state.rodBend);
    const cx = toWorldX(tip.cx) - arch * 0.7, cy = toWorldY(tip.cy) + arch, tx = toWorldX(tip.x), ty = toWorldY(tip.y);
    // The butt is tucked against his side.
    const bl = Math.hypot(cx - hx, cy - hy) || 1, sx = hx - (cx - hx) / bl * BUTT, sy = hy - (cy - hy) / bl * BUTT;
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
    this.rod.place("rod_" + id, 3 + hz, along);
    rodLine.length = 0;
    for (const [d, below] of LINE_VIA) { const p = along(d); rodLine.push({ x: p.x + p.dy * below + CONFIG.VW / 2, y: CONFIG.WATER_TOP - p.y + p.dx * below }); }
    const turn = Math.atan2(seat.dy, seat.dx);
    this.reel.place("reel_" + id, frameAt(turn - handle - 0.7, ART["reel_" + id]!.n), seat.x, seat.y, 3.5 + hz, 1, 1, turn);
    return { hand: { dx: (cx - hx) / bl, dy: (cy - hy) / bl }, reel: { x: seat.x + seat.dy * HANDLE.below, y: seat.y - seat.dx * HANDLE.below } };
  }
}
