import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG } from "../src/config";
import { LURE_HANG, LURE_RING } from "../src/rod";

// The game modules look for a page as they load, so give them a bare one.
const el = { getContext: () => null, addEventListener() {}, style: {} };
Object.assign(globalThis, {
  window: { matchMedia: () => ({ matches: false }), addEventListener() {} },
  document: { getElementById: () => el, createElement: () => el, addEventListener() {} },
  localStorage: { getItem: () => null, setItem() {} }
});

const nearRod = (h: { x: number; y: number }) =>
  Math.abs(h.x - CONFIG.ROD_X) < 2 && Math.abs(h.y - (LURE_HANG + LURE_RING)) < 2;

test("the lure hangs from the rod when a round starts", async () => {
  const { state } = await import("../src/state");
  const { startRound } = await import("../src/update");
  startRound();
  assert.equal(state.phase, "aiming");
  assert.ok(nearRod(state.hook), `${state.hook.x}, ${state.hook.y}`);
});

test("reeling all the way in brings the lure back to the rod", async () => {
  const { state, setPhase } = await import("../src/state");
  const { startRound, update } = await import("../src/update");
  startRound();
  setPhase("waiting");
  Object.assign(state.hook, { x: 285, y: 430, targetX: CONFIG.CAST_MIN_X - 120, targetY: 430 });
  for (let i = 0; i < 120; i++) update(1 / 60);
  assert.equal(state.phase, "aiming");
  assert.ok(nearRod(state.hook), `${state.hook.x}, ${state.hook.y}`);
});

test("a lure kept moving soon draws the nearest fish, a still one does not, and each refusal makes the next bite likelier", async () => {
  const { state, setPhase } = await import("../src/state"), { input } = await import("../src/input"), { spawnFish } = await import("../src/spawn");
  const { startRound, update } = await import("../src/update"), { SPECIES } = await import("../src/config");
  const trout = SPECIES.find((s) => s.id === "trout")!;
  const wait = (moving: boolean, far = 300): boolean => {
    startRound(); setPhase("waiting"); state.round.chestIn = state.round.bossAt = null; state.fish.length = 0;
    const f = spawnFish(false, trout); state.fish.push(f); Object.assign(state.hook, { x: 700, y: 420, targetX: 700, targetY: 420 });
    for (let i = 0; i < 60 * 2.5; i++) {
      state.fish.length = 1; if (f.mood === "interested") return true;
      f.x = 700 + far; f.y = 420; input.dx = moving ? (i % 20 < 10 ? 1 : -1) : 0; update(1 / 60);
    }
    return false;
  };
  assert.ok(wait(true)); assert.ok(!wait(false), "still"); assert.ok(!wait(true, 700), "too far"); input.dx = 0;
  const bites = (teased: number): number => {
    let n = 0;
    for (let i = 0; i < 300; i++) {
      startRound(); setPhase("waiting"); state.fish.length = 0; state.round.chestIn = state.round.bossAt = null;
      const f = spawnFish(false, trout); state.fish.push(f); Object.assign(state.hook, { x: 700, y: 420, targetX: 700, targetY: 420, teased });
      Object.assign(f, { x: 705, y: 420, mood: "interested", interestT: 2 }); update(1 / 60);
      if ((state.phase as string) === "biting") n++; else assert.equal(state.hook.teased, teased + 1);
    }
    return n / 300;
  };
  assert.ok(bites(1) > bites(0) + 0.06);
});

test("the bait stays in the fish's mouth until the catch has been shown", async () => {
  const { SPECIES } = await import("../src/config");
  const { baitTaken } = await import("../src/gear");
  const { setPhase, state } = await import("../src/state");
  const { loseFish, resolveCatch, startRound } = await import("../src/update");
  const trout = SPECIES.find((s) => s.id === "trout")!;
  startRound();
  assert.equal(baitTaken(), false);
  resolveCatch(trout, true, "Landed!", "", 69, 2.9, true, false, 4);
  assert.equal(baitTaken(), true);
  setPhase("aiming");
  assert.equal(baitTaken(), false);
  loseFish(trout, "Line snapped!", "", true);
  assert.equal(baitTaken(), false);
});
