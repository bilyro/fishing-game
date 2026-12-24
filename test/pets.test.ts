import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { PET_PICTURES, PETS } from "../src/outfits";
import { buyPet, callPet, PET_FRAMES, petFrame, petLift, petPose, type PetScene } from "../src/pets";
import { SPECIES } from "../src/config";
import { state } from "../src/state";
import { loadSave } from "../src/storage";
import { ART } from "../src/three/art-data";
import type { Banner } from "../src/types";

const frames = Object.values(PET_FRAMES).flat();

test("every pet has a picture with all its frames", () => {
  assert.deepEqual(PET_PICTURES, PETS.map((p) => "pet_" + p.id));
  for (const id of PET_PICTURES) assert.equal(ART[id]!.n, frames.length, id);
  assert.deepEqual([...frames].sort((a, b) => a - b), frames.map((_, i) => i));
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

test("frames stay inside their pose, and only a happy pet hops", () => {
  for (const pose of ["idle", "tilt", "alert", "happy", "sad", "sleep"] as const) {
    const allowed: number[] = [...PET_FRAMES[pose], ...(pose === "idle" ? [...PET_FRAMES.blink, ...PET_FRAMES.habit] : [])];
    for (let t = 0; t < 30; t += 0.07) {
      assert.ok(allowed.includes(petFrame(pose, t)), pose);
      if (pose !== "happy") assert.equal(petLift(pose, t), 0);
    }
  }
});
