import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { PET_PICTURES, PETS } from "../src/outfits";
import { type Object3D, Skeleton, SkinnedMesh, Vector3 } from "three";
import { buyPet, callPet, petPose, type PetPose, type PetScene } from "../src/pets";
import { SPECIES } from "../src/config";
import { state } from "../src/state";
import { loadSave } from "../src/storage";
import { PetMood, hop, petWish, type PetMoment } from "../src/three/pet-pose";
import { Pet } from "../src/three/pets";
import { PET_BUILDS, nape, pelt } from "../src/three/pet-build";
import { PHOTOS } from "../src/three/photo-data";
import type { Banner } from "../src/types";

const KINDS = PETS.map((p) => p.id), POSES: PetPose[] = ["idle", "tilt", "alert", "happy", "sad", "sleep"];
const moment = (kind: string, pose: PetPose, time: number, busy = false): PetMoment => ({ kind, pose, time, busy, look: { x: 300, y: -60 } });

test("every pet has its photographs for the shop, eyes open and shut", () => {
  assert.deepEqual(PET_PICTURES, PETS.map((p) => "pet_" + p.id));
  for (const id of PET_PICTURES) {
    const p = PHOTOS[id]!; assert.equal(p.n, 2, id);
    assert.ok(p.h / p.ppl > 28 && p.h / p.ppl < 50, id + " is " + p.h / p.ppl + " tall");
    assert.ok(Math.abs(p.y - p.h / p.ppl / 2) < 2, id + " does not stand on the boards");
  }
});

test("buying, too poor, calling and sending home are all saved", async () => {
  const [cat, dog] = [PETS[0]!, PETS[1]!];
  state.pets = { owned: {}, out: "" }; state.coins = cat.cost - 1;
  assert.equal(buyPet(cat), false); assert.equal(state.coins, cat.cost - 1); assert.equal(state.pets.out, "");
  callPet(cat.id); assert.equal(state.pets.out, "");
  state.coins = cat.cost + dog.cost;
  assert.equal(buyPet(cat), true); assert.equal(state.pets.out, cat.id); assert.equal(state.coins, dog.cost);
  assert.equal(buyPet(cat), false); assert.equal(state.coins, dog.cost);
  buyPet(dog); assert.equal(state.pets.out, dog.id);
  callPet(cat.id); assert.equal(state.pets.out, cat.id);
  assert.deepEqual((await loadSave()).pets, { owned: { cat: true, dog: true }, out: "cat" });
  callPet(cat.id); assert.equal(state.pets.out, "");
  assert.equal((await loadSave()).pets.out, "");
});

test("the pet sits to suit what is happening", () => {
  const at = (more: Partial<PetScene>): string => petPose({ phase: "waiting", prevPhase: "ready", banner: null, night: false, ...more });
  const fish = SPECIES.find((s) => !s.junk)!, junk = SPECIES.find((s) => s.junk)!;
  const banner = (landed: boolean, species = fish): Banner => ({ title: "", sub: "", species, landed, t: 0 });
  assert.equal(at({}), "idle");
  assert.equal(at({ phase: "ready" }), "idle");
  assert.equal(at({ phase: "biting" }), "alert");
  assert.equal(at({ phase: "reeling", night: true }), "alert");
  assert.equal(at({ phase: "paused", prevPhase: "reeling" }), "alert");
  assert.equal(at({ phase: "resolving", banner: banner(true) }), "happy");
  assert.equal(at({ phase: "resolving", banner: banner(true, junk) }), "tilt");
  assert.equal(at({ phase: "resolving", banner: banner(false) }), "sad");
  for (const phase of ["ready", "shop", "over"] as const) assert.equal(at({ phase, night: true }), "sleep");
  assert.equal(at({ night: true }), "idle");
});

test("a pet goes from one mood to the next without a jump, and only hops for joy", () => {
  for (const kind of KINDS) {
    const mood = new PetMood(); let last = { ...mood.update(moment(kind, "idle", 0)) };
    for (let i = 1; i < 60 * 48; i++) {
      const t = i / 60, pose = POSES[Math.floor(t / 4) % POSES.length]!, now = mood.update(moment(kind, pose, t, t % 9 < 3));
      for (const k of Object.keys(now) as (keyof typeof now)[]) {
        assert.ok(Number.isFinite(now[k]), k);
        // Lids and wings may be quick; nothing may cross half its range in a sixtieth of a second.
        assert.ok(Math.abs(now[k] - last[k]) < 0.36, `${kind} ${pose}: ${k} jumps from ${last[k]} to ${now[k]}`);
      }
      if (pose !== "happy" && t % 4 > 1.5) assert.ok(now.joy < 0.02, pose + " hops");
      last = { ...now };
    }
  }
  for (const pose of POSES) for (const kind of KINDS) assert.equal(petWish(moment(kind, pose, 3)).joy, pose === "happy" ? 1 : 0);
  for (let u = 0; u < 3; u += 0.01) { const a = hop(u), b = hop(u + 0.01); assert.ok(a.up >= 0 && a.up <= 1); assert.ok(Math.abs(a.up - b.up) < 0.08); }
});

/** The lowest spot of a pet's bending skin. */
function lowest(pet: Pet): number {
  let low = Infinity; const v = new Vector3(); pet.group.updateMatrixWorld(true);
  pet.group.traverse((o) => { if (!(o instanceof SkinnedMesh)) return; (o.skeleton as Skeleton).update(); const n = o.geometry.getAttribute("position").count; for (let i = 0; i < n; i += 7) { o.getVertexPosition(i, v); low = Math.min(low, v.applyMatrix4(o.matrixWorld).y); } });
  return low;
}

test("each pet stays on the boards in every pose, and turns its head to the water", () => {
  for (const kind of KINDS) {
    const pet = new Pet(kind);
    for (const pose of POSES) for (const time of [1, 5.7, 13]) {
      const w = petWish(moment(kind, pose, time)); pet.pose({ ...w, joy: 0 }, time, time, 0, -0.55);
      const y = lowest(pet), sits = kind === "cat" || kind === "dog";
      if (sits) assert.ok(y > -3.2 && y < 1.2, `${kind} ${pose}: lowest at ${y}`); else assert.ok(y > -2.6, `${kind} ${pose}: lowest at ${y}`);
      pet.group.traverse((o) => { for (const e of o.matrixWorld.elements) if (!Number.isFinite(e)) assert.fail(kind + " " + pose + " has a broken joint"); });
    }
    pet.pose({ ...petWish(moment(kind, "happy", 1)), joy: 1 }, 1, 1, 0.54, -0.55); assert.ok(lowest(pet) > 2 || !KINDS.slice(0, 2).includes(kind), kind + " does not leave the boards");
  }
  const up = petWish({ ...moment("cat", "alert", 1), look: { x: 100, y: 200 } }), down = petWish({ ...moment("cat", "alert", 1), look: { x: 100, y: -200 } });
  assert.ok(up.nod > down.nod + 0.5);
});

test("a pet's head and body are one skin, and its tail stays put when it turns its head", () => {
  for (const kind of KINDS) {
    const b = PET_BUILDS[kind]!, g = pelt(b), P = g.getAttribute("position"), I = g.getAttribute("skinIndex"), W = g.getAttribute("skinWeight"), J = nape(b);
    let shared = 0, face = 0;
    for (let i = 0; i < P.count; i++) {
      const of = [0, 0, 0, 0, 0, 0, 0, 0]; let sum = 0;
      for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); assert.ok(w >= -1e-6, kind); of[I.getComponent(i, k)]! += w; sum += w; }
      assert.ok(Math.abs(sum - 1) < 1e-4, kind + " has a spot no bone holds");
      if (of[3]! > 0.1 && of[3]! < 0.9) shared++;
      if (of[3]! > 0.99) face++;
      if (P.getX(i) < b.neck[0] - 10) assert.ok(of[2]! + of[3]! < 0.01, kind + "'s back end follows its neck");
      if (P.getX(i) > J[0] + 5 * b.big && P.getY(i) > J[1] + b.big) assert.ok(of[3]! > 0.98, kind + "'s face bends");
    }
    assert.ok(shared > 300 && face > 1000, `${kind}: ${shared} spots bend at the neck, ${face} are its face`);
  }
});

test("every foot is whole and rests on the boards", () => {
  for (const kind of KINDS) {
    const b = PET_BUILDS[kind]!;
    for (const [name, g] of [["front", b.leg?.()], ["hind", b.hind?.()], ["webbed", b.foot?.()]] as const) {
      if (!g) continue;
      g.computeBoundingBox(); const { min, max } = g.boundingBox!;
      assert.ok(min.y > -0.35 && min.y < 0.25, `${kind}'s ${name} foot starts at ${min.y}`); assert.ok(max.x - min.x < 14, `${kind}'s ${name} foot is ${max.x - min.x} long`);
      for (const v of g.getAttribute("position").array) if (!Number.isFinite(v)) assert.fail(kind + " has a broken " + name + " foot");
    }
    assert.equal(!!b.leg, !!b.hind, kind); assert.ok(b.leg ? b.ear : b.foot, kind);
  }
});

test("the cat wets its paw, wipes its nose, its eye and behind its ear, and sits on its other one", () => {
  const pet = new Pet("cat"), mood = new PetMood(), b = PET_BUILDS.cat!, at = new Vector3();
  const { legs, face } = pet as unknown as { legs: { hand: Object3D; paw: Object3D }[]; face: Object3D };
  let licks = 0, lapping = false, up = false, top = 0; const wipes: number[] = []; let high = -Infinity, near = Infinity, deep = Infinity, before: Vector3 | null = null;
  for (let i = 0; i < 60 * 11.5; i++) {
    const time = 9.7 + i / 60, w = mood.update(moment("cat", "idle", time)); pet.pose(w, time, mood.beat, 0, -0.55); pet.group.updateMatrixWorld(true);
    if (w.lap > 0.6 && !lapping) licks++; lapping = w.lap > (lapping ? 0.3 : 0.6);
    if (up && w.wipe < 0.1) wipes.push(top); up = w.wipe > (up ? 0.1 : 0.25); top = up ? Math.max(top, w.wipe) : 0;
    legs[1]!.paw.getWorldPosition(at); assert.ok(Math.abs(at.y - b.limb![3][1]) < 0.05, "its other paw leaves the boards");
    const paw = legs[0]!.paw; paw.getWorldPosition(at); if (before) assert.ok(at.distanceTo(before) < 1.6, `its paw jumps ${at.distanceTo(before)} at ${time}`); before = at.clone();
    if (w.paw < 0.95) continue;
    // The middle of its toes, seen from its face.
    const toes = face.worldToLocal(paw.localToWorld(new Vector3(1.4, 0, 0))), gap = b.skull0(toes.x, toes.y, toes.z); high = Math.max(high, face.worldToLocal(legs[0]!.hand.getWorldPosition(at)).y); deep = Math.min(deep, gap); if (w.wipe > 0.3 && w.away < 0.1) near = Math.min(near, gap);
  }
  assert.equal(licks, 7, "licks"); assert.equal(wipes.length, 4, "wipes"); assert.ok(wipes[0]! < 0.5 && wipes[1]! > 0.55 && wipes[1]! < 0.85 && wipes[2]! > 0.85 && wipes[3]! > 0.85, "it wipes in the order " + wipes); assert.ok(high > 5.5, "it only reaches " + high); assert.ok(near < 1.4, "it wipes the air: " + near); assert.ok(deep > -0.9, "its paw goes into its head: " + deep);
});

test("a front leg grows out of the body and bends with its bones", () => {
  for (const kind of ["cat", "dog"]) {
    const b = PET_BUILDS[kind]!, g = pelt(b), I = g.getAttribute("skinIndex"), W = g.getAttribute("skinWeight"), Z = g.getAttribute("position"), n = [0, 0]; let shared = 0;
    for (let i = 0; i < I.count; i++) { let leg = 0; for (let k = 0; k < 4; k++) { const j = I.getComponent(i, k), w = W.getComponent(i, k); if (j < 4 || w < 1e-3) continue; leg += w; assert.equal(j < 6, Z.getZ(i) > 0, kind + "'s legs pull at each other"); n[j < 6 ? 0 : 1]!++; } if (leg > 0.1 && leg < 0.9) shared++; }
    assert.ok(n[0]! > 400 && n[1]! > 400 && shared > 200, `${kind}: ${n} on its legs, ${shared} shared`);
  }
});

test("ears stand on the head, and bend along their length", () => {
  for (const kind of ["cat", "dog"]) {
    const b = PET_BUILDS[kind]!, g = b.ear!(), P = g.getAttribute("position"), W = g.getAttribute("skinWeight"), I = g.getAttribute("skinIndex"), on = [0, 0, 0]; let rooted = 0;
    for (let i = 0; i < P.count; i++) {
      for (let k = 0; k < 2; k++) if (W.getComponent(i, k) > 0.5) on[I.getComponent(i, k)]!++;
      if (b.skull0(P.getX(i) + b.earAt![0], P.getY(i) + b.earAt![1], P.getZ(i) + b.earAt![2]) < 0) rooted++;
      if (!Number.isFinite(P.getX(i) + P.getY(i) + P.getZ(i))) assert.fail(kind + "'s ear is broken");
    }
    assert.ok(on.every((n) => n > 200), `${kind}: ${on} spots on its joints`); assert.ok(rooted > 60, `${kind}: only ${rooted} spots are in its head`);
  }
});
