import { Bone, CylinderGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Skeleton, SkinnedMesh, Vector3 } from "three";
import type { BufferGeometry } from "three";
import { CONFIG } from "../config";
import { petPose } from "../pets";
import { isNight, state } from "../state";
import { DECK_Y } from "./dock";
import { along } from "./fish/build";
import type { V3 } from "./fish/build";
import { flip } from "./man-clay";
import { bend, lay, undo } from "./man-limbs";
import { sceneMaterial } from "./materials";
import { PET_BUILDS, TAIL_JOINTS, nape, pelt, petEye, petGlint, petLid } from "./pet-build";
import type { Build } from "./pet-build";
import { PetMood, hop } from "./pet-pose";
import type { PetMoment, PetWish } from "./pet-pose";
import { toWorldX, toWorldY } from "./projection";

/* ------------------------------- THE PET ---------------------------------
   Whoever is out sits on the boards behind the fisherman: a solid little
   animal of pet-build.ts, moved by its joints.                             */

const YAW = -0.55, PET_X = toWorldX(155), PET_Z = 6;        // between the red tackle box and his seat
const V = (v: V3): Vector3 => new Vector3(...v), SIDE: V3 = [0, 0, 1], POLE = new Vector3(), NONE = new Matrix4();
/** Where a washing paw goes, on its face: its mouth, its cheek, its eye, its ear. */
const WASH: V3[] = [[8.7, -2.1, 1.7], [6.6, 0.6, 4.5], [4.6, 3.4, 5.5], [2.6, 5.6, 5.2]];
const HEIGHT: Record<string, number> = { cat: 8, dog: 7, duck: 6, penguin: 3.5 };       // of a hop

export class Pet {
  readonly group = new Group();
  private b: Build;
  private whole = new Group();
  private hips = new Bone(); private chest = new Bone(); private neck = new Bone();
  private head = new Bone(); private face = new Group(); private jaw: Mesh; private tongue: Mesh | null = null;
  private ears: Group[] = []; private wings: Group[] = []; private eyes: { all: Group; ball: Mesh; up: Mesh; low: Mesh; glint: Mesh }[] = [];
  private legs: { upper: Bone; lower: Bone; wrist: Bone; paw: Bone; stood: Quaternion; s: number }[] = [];
  private tail: Bone[] = [];
  private mat = sceneMaterial({ smooth: true });
  private skin = sceneMaterial({ smooth: true });       // pieces that bend need one of their own

  constructor(readonly id: string) {
    const b = this.b = PET_BUILDS[id]!, { whole, hips, chest, neck, head, face } = this, from = (p: V3): Matrix4 => new Matrix4().makeTranslation(-p[0], -p[1], -p[2]);
    this.group.add(whole); whole.add(hips); hips.add(chest); chest.position.set(...b.spine); chest.add(neck); neck.position.copy(V(b.neck).sub(V(b.spine))); neck.add(head); head.position.set(...b.skull); head.add(face); face.scale.setScalar(b.big);
    this.bent(pelt(b), [hips, chest, neck, head], [NONE.clone(), from(b.spine), from(b.neck), from(nape(b))]);
    if (b.head) face.add(this.piece(b.head())); this.jaw = this.piece(b.jaw()); this.jaw.position.set(...b.jawAt); face.add(this.jaw); if (b.tongue) { this.tongue = this.piece(b.tongue()); this.jaw.add(this.tongue); }
    const pair = (at: V3, on: Group | Bone, g: BufferGeometry): Group[] => [1, -1].map((s) => { const o = new Group(); o.position.set(at[0], at[1], at[2] * s); o.add(this.piece(s > 0 ? g : flip(g))); on.add(o); return o; });
    if (b.earAt) this.ears = pair(b.earAt, face, b.ear!());
    if (b.wingAt) this.wings = pair([b.wingAt[0] - b.spine[0], b.wingAt[1] - b.spine[1], b.wingAt[2]], chest, b.wing!());
    if (b.stand) pair(b.stand, whole, b.foot!()).forEach((f, i) => { f.rotation.y = (i ? 1 : -1) * 0.22; });
    const e = b.eye, ball = petEye(e.iris, e.rim, e.slit), lid = petLid(e.lid), glint = petGlint();
    for (const s of [1, -1]) {
      const g = new Group(), up = this.piece(lid), low = this.piece(lid), eye = this.piece(ball), shine = this.piece(glint); g.position.set(e.at[0], e.at[1], e.at[2] * s); g.rotation.y = -e.out * s; g.scale.setScalar(e.r); low.scale.y = -1;
      g.add(eye, up, low, shine); face.add(g); this.eyes.push({ all: g, ball: eye, up, low, glint: shine });
    }
    if (b.hind) pair([0, 0, 0], hips, b.hind());
    if (b.limb) {
      const [a, m, z] = b.limb, right = b.leg!(), stood = [undo(a, m, SIDE), undo(m, z, SIDE)];
      for (const s of [1, -1]) {
        const upper = new Bone(), lower = new Bone(), wrist = new Bone(), paw = new Bone(); whole.add(upper, lower, wrist, paw);
        const back = s > 0 ? stood : [[a, m], [m, z]].map(([p, q]) => undo([p![0], p![1], -p![2]], [q![0], q![1], -q![2]], SIDE));
        this.bent(s > 0 ? right : flip(right), [upper, lower, wrist, paw], [...back, from([z[0], z[1], z[2] * s]), from([z[0], z[1], z[2] * s])]); this.legs.push({ upper, lower, wrist, paw, stood: new Quaternion().setFromRotationMatrix(back[1]!), s });
      }
    }
    if (b.tailAt) {
      const part = b.tailLong! / TAIL_JOINTS; let on: Bone = hips;
      for (let i = 0; i < TAIL_JOINTS; i++) { const j = new Bone(); on.add(j); j.position.set(...(i ? [-part, 0, 0] as V3 : b.tailAt)); this.tail.push(j); on = j; }
      this.bent(b.tail!(), this.tail, this.tail.map((_, i) => new Matrix4().makeTranslation(i * part, 0, 0)));
    }
  }
  private piece(g: BufferGeometry): Mesh { const m = new Mesh(g, this.mat); m.frustumCulled = false; return m; }
  private bent(g: BufferGeometry, bones: Bone[], stood: Matrix4[]): void { const m = new SkinnedMesh(g, this.skin); m.frustumCulled = false; this.whole.add(m); m.bind(new Skeleton(bones, stood), new Matrix4()); }

  /** Takes up a pose, `yaw` round from the length of the dock. */
  pose(w: PetWish, time: number, beat: number, hops: number, yaw: number): void {
    const { b, whole, hips, chest, neck, head, face, id } = this, bird = !b.limb, { up, squash } = hop(hops), joy = Math.max(0, w.joy), pant = id === "dog" ? clamp01(w.mouth) : 0;
    const breath = Math.sin(time * (w.lie > 0.5 ? 1.5 : 2.3)) * (0.7 + 0.5 * w.lie) + 0.7 * pant * Math.sin(time * 19);
    const q = squash * joy * 0.13; whole.position.y = up * joy * HEIGHT[id]!; whole.scale.set(1 + q * 0.6, 1 - q, 1 + q * 0.6); whole.rotation.set(w.sway, 0, 0);
    this.group.rotation.y = yaw;
    // Down for the night: a bird sinks onto its feet, the others stretch out along the boards.
    const lie = clamp01(w.lie), drop = id === "duck" ? 6.6 * lie : id === "penguin" ? 1.6 * lie : 0;
    hips.position.y = -drop;
    chest.rotation.set(0, w.twist, w.lean - (bird ? 0 : 0.98 * lie), "YZX"); chest.scale.set(1 + 0.012 * breath, 1 + 0.006 * breath, 1 + 0.020 * breath);
    neck.rotation.z = w.neck - (bird ? 0 : 0.25 * lie);
    // Its head keeps its own line, however its back and neck lean.
    const turn = Math.max(-1.75, Math.min(1.2, w.turn - yaw)); neck.rotation.y = turn * 0.42;
    head.rotation.set(w.roll, turn * 0.58, w.nod - chest.rotation.z - neck.rotation.z * 0.9, "YZX");
    this.jaw.rotation.z = -0.62 * clamp01(w.mouth) * (id === "dog" ? 0.8 + 0.12 * Math.sin(time * 19) : 1);
    if (this.tongue) { const k = clamp01(w.lap); this.tongue.scale.set(0.45 + 0.55 * k, 0.3 + 0.7 * k, 1); this.tongue.visible = k > 0.05; }
    const shut = clamp01(w.shut), open = 1 - shut;
    for (const e of this.eyes) { e.up.rotation.z = (0.78 + 0.30 * w.wide) * open - 0.18 * shut; e.low.rotation.z = -(0.80 + 0.1 * w.wide) * open - 0.22 * shut; e.ball.rotation.z = 0.12 * w.nod; e.glint.visible = shut < 0.6; e.all.scale.x = b.eye.r * (1 - 0.30 * shut); }
    // A cat's ears turn and fold back; a dog's hang, lift a little when it listens, and fly up as it lands.
    this.ears.forEach((o, i) => { const s = i ? -1 : 1, back = Math.max(0, -w.ears), up1 = Math.max(0, w.ears), fly = joy * (0.75 * Math.max(0, squash) + 0.35 * up); if (id === "dog") o.rotation.set(-s * (0.20 * up1 + 0.9 * fly - 0.05 * back), s * 0.10 * up1, 0.16 * back - 0.10 * up1 + 0.05 * Math.sin(time * 19) * pant - w.nod * 0.35, "YXZ"); else o.rotation.set(s * (0.14 + 0.42 * back - 0.08 * up1), s * (-0.45 + 0.45 * back - 0.10 * up1), -0.05 + 0.50 * back - 0.10 * w.ears, "YXZ"); });
    this.wings.forEach((o, i) => { const s = i ? -1 : 1, a = Math.max(0, w.wing); o.rotation.set(-s * (id === "duck" ? 1.35 * a : 0.17 + 1.4 * a), s * (id === "duck" ? 0.75 : 0) * Math.min(1, a * 1.5), id === "duck" ? -0.25 * a : 0.06 - 0.10 * a, "YXZ"); });
    // Tail: laid round its feet, or up and wagging, each joint a little behind the last.
    this.tail.forEach((j, i) => {
      const lift = clamp01(w.tail), cat = id === "cat", wag = w.wag * Math.sin(beat - i * (cat ? 0.75 : 0.35)) * (cat ? 0.05 + 0.055 * i : i ? 0.10 : 0.42), round = (cat ? [0.55, 0.60, 0.55, 0.45, 0.30, 0.10][i]! : [0.25, 0.30, 0.25, 0.15, 0.05, -0.05][i]!) * w.curl;
      j.rotation.set(0, round * (1 - lift) + wag, i ? -0.10 * lift + (cat ? 0.22 : -0.13) * lift * Math.sin(i * 1.1) - (cat && i > 3 ? 0.10 * (0.5 + 0.5 * Math.sin(beat * 0.7)) * (1 - lift) : 0) - (cat ? 0 : 0.10 * (1 - lift)) : -1.25 * lift + 0.10 * (1 - lift), "YZX");
    });
    if (!b.limb) return;
    // Front legs, from its shoulders to where its paws are.
    hips.updateMatrix(); chest.updateMatrix();
    const [a, m, z] = b.limb, one = V(a).distanceTo(V(m)), two = V(m).distanceTo(V(z));
    const reach = (one + two) * 0.985, wash = clamp01(w.paw), held = new Matrix4();
    if (wash > 0.001) { neck.updateMatrix(); head.updateMatrix(); face.updateMatrix(); held.multiplyMatrices(hips.matrix, chest.matrix).multiply(neck.matrix).multiply(head.matrix).multiply(face.matrix); }
    for (const l of this.legs) {
      const s = l.s, from = new Vector3(a[0] - b.spine[0], a[1] - b.spine[1], a[2] * s).applyMatrix4(chest.matrix).applyMatrix4(hips.matrix), lift = s > 0 ? wash : 0;
      const foot = new Vector3(z[0] + 11.5 * lie, z[1], z[2] * s * (1 + 0.45 * lie)).addScaledVector(new Vector3(-1.6, 1.8, 0), up * joy), side = V(SIDE);
      l.paw.quaternion.setFromAxisAngle(side, -0.35 * up * joy);
      if (lift > 0) {
        // To its mouth, or on over its cheek and eye to its ear, wherever its head is; the pads against its face.
        const spot = V(along(WASH, clamp01(w.wipe))).applyMatrix4(held), toes = new Vector3(0.10, 0.95, -0.12).lerp(new Vector3(-0.30, 0.85, -0.45), clamp01(w.wipe)).normalize(), top = new Vector3(0.55, 0, 0.84), across = new Vector3().crossVectors(toes, top).normalize(); top.crossVectors(across, toes);
        from.addScaledVector(new Vector3(0.6, 1.3, 0.2), lift * (0.4 + 0.6 * clamp01(w.wipe)));
        const far = spot.clone().sub(from); if (far.length() > reach) spot.copy(from).addScaledVector(far.normalize(), reach);
        foot.lerp(spot, lift); foot.x += 2.2 * Math.sin(lift * Math.PI); l.paw.quaternion.slerp(new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(toes, top, across)), lift); side.lerp(across, 0.72 * lift).normalize();
      }
      POLE.set(-1, 0.12 - 1.1 * lift + 0.7 * lie, 0.35 * lift + 0.9 * s * lie); const mid = bend(from, foot, one, two, POLE);
      lay(l.upper, from, mid, V(SIDE)); lay(l.lower, mid, foot, side);
      // Its wrist takes up half of whatever turn there is between them.
      l.paw.position.copy(foot); l.wrist.position.copy(foot); l.wrist.quaternion.copy(l.lower.quaternion).multiply(l.stood).slerp(l.paw.quaternion, 0.5);
    }
  }
}
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export class PetSprite {
  readonly group = new Group();
  private pets = new Map<string, Pet>();
  private moods = new Map<string, PetMood>();
  private shadow: Mesh;

  constructor() {
    // An unseen plain body throws its shadow, as for him.
    this.shadow = new Mesh(new CylinderGeometry(5, 9, 28, 8), new MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    this.shadow.castShadow = true; this.shadow.position.set(PET_X, DECK_Y + 14, 0); this.group.add(this.shadow);
  }

  update(): void {
    const id = state.pets.out;
    this.group.visible = !!id;
    if (!id) return;
    let pet = this.pets.get(id);
    if (!pet) { this.pets.set(id, pet = new Pet(id)); this.moods.set(id, new PetMood()); pet.group.position.set(PET_X, DECK_Y, PET_Z); this.group.add(pet.group); }
    for (const p of this.pets.values()) p.group.visible = p === pet;
    const phase = state.phase === "paused" ? state.prevPhase : state.phase, h = state.hook, mood = this.moods.get(id)!;
    const m: PetMoment = { kind: id, pose: petPose({ phase: state.phase, prevPhase: state.prevPhase, banner: state.banner, night: isNight() }), time: state.time, busy: phase === "casting" || phase === "sinking" || (phase === "waiting" && h.jigT > 0),
      look: phase === "ready" || phase === "shop" || phase === "over" ? { x: 300, y: -10 } : { x: toWorldX(h.x) - PET_X, y: toWorldY(Math.min(h.y, CONFIG.VH)) - DECK_Y - 25 } };
    pet.pose(mood.update(m), state.time, mood.beat, mood.hops, YAW);
  }
}
