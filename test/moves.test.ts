import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { MOVERS, MOVE_SECONDS, SPECIES, speciesById } from "../src/config";
import { state, setPhase } from "../src/state";
import { input } from "../src/input";
import { planMove } from "../src/moves";
import { spawnFish } from "../src/spawn";
import { startRound, update } from "../src/update";
import { odds } from "./bot";
import type { Reel, Species } from "../src/types";

const sp = (id: string): Species => speciesById(id)! as Species;
const tick = (): void => update(1 / 60);

/** Hooks one and brings it to its move. `thumb` runs before every tick; returns the reel once the move is over. */
function play(id: string, thumb: (t: number) => void): Reel {
  state.guided = true; state.guide = null; state.location = sp(id).location; startRound();
  Object.assign(state.round, { bossAt: null, chestIn: null });
  const f = spawnFish(true, sp(id));
  state.hook.fish = f; state.hook.x = 800; state.hook.y = state.hook.targetY = 500;
  state.bite.timer = 1; setPhase("biting"); input.justPressed = true; tick();
  const r = state.reel!;
  r.progress = 0.5; r.strain = 0.3; input.pressed = false; tick();
  assert.ok(r.move, id); const { zone, marker } = r, dur = MOVE_SECONDS[r.move!.kind];
  for (let i = 0; i < dur * 60 + 5 && r.move; i++) { thumb(r.move.t); tick(); if (r.move) assert.deepEqual([r.zone, r.marker], [zone, marker]); }
  assert.ok(!r.move, "it ends"); input.pressed = false; input.at = null;
  let was = state.hook.y;
  for (let i = 0; i < 30; i++) { tick(); assert.ok(Math.abs(state.hook.y - was) < 30, "no sudden move"); was = state.hook.y; }
  return r;
}
const helped = (id: string, thumb: (t: number) => void): boolean => {
  let seen = false;
  play(id, (t) => { thumb(t); seen ||= !!state.reel!.move!.ok; });
  return seen;
};
const tapAt = (at: number[], where: () => { x: number; y: number } | null = () => null) => (t: number): void => {
  const hit = at.some((a) => t >= a && t < a + 1 / 60); input.pressed = hit; if (hit) { input.justPressed = true; input.at = where(); }
};

test("every mover is a real creature, and none move in the guide", () => {
  for (const id of Object.keys(MOVERS)) assert.ok(SPECIES.some((s) => s.id === id), id);
  const r = {} as Reel; state.guide = { step: "reel", t: 0 }; planMove(r, sp("crab")); assert.equal(r.moveAt, undefined);
  state.guide = null; planMove(r, sp("trout")); assert.equal(r.moveAt, undefined); planMove(r, sp("crab")); assert.ok(r.moveAt);
});

test("a crab is shaken off with three taps, not by holding", () => {
  assert.ok(helped("crab", tapAt([0.5, 0.8, 1.1]))); assert.ok(!helped("crab", tapAt([0.5, 0.8]))); assert.ok(!helped("crab", () => { input.pressed = true; }));
});

test("a ray is peeled up by holding, not by letting go", () => {
  assert.ok(helped("stingray", () => { input.pressed = true; })); assert.ok(!helped("stingray", (t) => { input.pressed = t % 0.5 < 0.4; }));
});

test("a squid must be tapped near where it comes out, but Space always finds it", () => {
  const near = (): { x: number; y: number } => ({ x: state.hook.x + 40, y: state.hook.y }), far = (): { x: number; y: number } => ({ x: state.hook.x - 400, y: 300 });
  assert.ok(helped("squid", tapAt([1.2], near))); assert.ok(helped("squid", tapAt([1.2])));
  assert.ok(!helped("squid", tapAt([1.2], far))); assert.ok(!helped("squid", tapAt([0.4], near)), "still in the ink");
});

test("a puffer wants the line let go", () => {
  assert.ok(helped("puffer", () => { input.pressed = false; })); assert.ok(!helped("puffer", () => { input.pressed = true; }));
});

test("moves leave the odds much the same, answered or not", () => {
  const was = { ...MOVERS };
  for (const id of ["crab", "stingray", "squid", "puffer"]) {
    const yes = odds(id, 100).win, no = odds(id, 100, 0, 200, false).win;
    delete MOVERS[id]; const without = odds(id, 100).win; MOVERS[id] = was[id];
    assert.ok(Math.abs(yes - without) < 0.15 && Math.abs(no - without) < 0.15, [id, yes, no, without].join(" "));
  }
});
