import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG, JUMP_SECONDS, REVEAL_SECONDS, REVEAL_TURN, SPECIES, speciesById } from "../src/config";
import { state, setPhase, toastFits } from "../src/state";
import { input } from "../src/input";
import { planRuns } from "../src/runs";
import { planJump } from "../src/jumps";
import { medal, medalKg } from "../src/medals";
import { spawnFish } from "../src/spawn";
import { resolveCatch, startRound, update } from "../src/update";
import { odds } from "./bot";
import type { Reel, Species } from "../src/types";

const sp = (id: string): Species => speciesById(id)! as Species;
const step = (seconds: number): void => { for (let i = 0; i < Math.round(seconds * 60); i++) update(1 / 60); };
const fresh = (): void => { state.guided = true; state.guide = null; state.location = "dock"; startRound(); state.round.bossAt = null; state.round.chestIn = null; };
const land = (id: string, kg: number): void => resolveCatch(sp(id), true, "Landed!", "", 40, kg, false, false, 5);
const press = (): void => { input.pressed = input.justPressed = true; update(1 / 60); };

function leap(hold: boolean): Reel {
  fresh();
  const f = spawnFish(true, sp("bluegill"));
  state.hook.fish = f; state.hook.x = 800; state.hook.y = state.hook.targetY = 500;
  state.bite.timer = 1; setPhase("biting"); press();
  const r = state.reel!;
  r.progress = 0.5; r.strain = 0.3; input.pressed = hold;
  update(1 / 60);
  assert.ok(r.jump, "it leaps at this point of the fight");
  return r;
}

test("jumpers leap once, after at most one run, and never in the guide", () => {
  const plan = (id: string): [number, boolean] => { const r = {} as Reel; planRuns(r, sp(id)); planJump(r, sp(id)); return [r.runsAt?.length ?? 0, r.jumpAt !== undefined]; };
  state.guide = null;
  assert.deepEqual(plan("sardine"), [0, false]); assert.deepEqual(plan("bluegill"), [0, true]);
  assert.deepEqual(plan("marlin"), [1, true]); assert.deepEqual(plan("northern_pike"), [2, false]);
  state.guide = { step: "reel", t: 0 }; assert.deepEqual(plan("marlin"), [0, false]); state.guide = null;
});

test("the bars hold still for a leap; letting go helps, holding on costs nothing", () => {
  for (const hold of [false, true]) {
    const r = leap(hold), zone = r.zone, marker = r.marker;
    let top = 1e9;
    for (let i = 0; i < JUMP_SECONDS * 60 - 3; i++) { update(1 / 60); top = Math.min(top, state.hook.y); }
    assert.ok(top < CONFIG.WATER_TOP - 100, "clear of the water");
    assert.deepEqual([r.zone, r.marker], [zone, marker]);
    assert.ok(hold ? r.progress === 0.5 && r.strain === 0.3 : r.progress > 0.5 && r.strain < 0.3);
    let was = state.hook.y;
    for (let i = 0; i < 30; i++) { update(1 / 60); assert.ok(Math.abs(state.hook.y - was) < 30, "no sudden move"); was = state.hook.y; }
    assert.equal(r.jump, null); input.pressed = false;
  }
});

test("leaps leave the odds much the same, answered or not", () => {
  for (const id of ["marlin", "trout", "ray"]) {
    const yes = odds(id, 150).win, no = odds(id, 150, 0, 200, false).win;
    assert.ok(Math.abs(yes - no) < 0.15, id + " " + yes + " " + no);
  }
});

test("a new fish stops the clock, then goes straight back to casting", () => {
  state.stats.species = {}; fresh(); land("clown", 0.5);
  assert.ok(state.banner!.reveal); assert.equal(toastFits(), false);
  const left = state.round.timeLeft; step(CONFIG.HAUL_SECONDS + REVEAL_SECONDS - 0.1);
  assert.equal(state.round.timeLeft, left); assert.equal(state.phase, "resolving");
  step(0.2); assert.equal(state.phase, "aiming");
  land("clown", 0.4); assert.ok(!state.banner!.reveal, "only the first time");
});

test("the first tap shows the fish, a later one moves on", () => {
  state.stats.species = {}; fresh(); input.pressed = false; land("clown", 0.5); step(0.2);
  press(); assert.ok(state.banner!.t < 0, "it is still coming up"); step(CONFIG.HAUL_SECONDS);
  press(); assert.ok(state.banner!.t >= REVEAL_TURN); press(); assert.equal(state.phase, "resolving");
  step(1.5); press(); assert.equal(state.phase, "aiming"); assert.equal(input.pressed, false);
});

test("the guide and junk keep the small card", () => {
  state.stats.species = {}; fresh(); state.guide = { step: "reel", t: 0 }; land("clown", 0.5);
  assert.ok(!state.banner!.reveal); state.guide = null;
  land("boot", 0.5); assert.ok(!state.banner!.reveal && !state.banner!.medal);
});

test("size medals come from the best weight, and the weight shown wins the medal", () => {
  assert.equal(medal(sp("trout"), undefined), 0);
  for (const s of SPECIES.filter((q) => !q.junk)) {
    const of = (heaviest: number): number => medal(s, { count: 1, heaviest, kg: heaviest });
    assert.equal(of(s.weight[0]), 1, s.id); assert.equal(of(s.weight[1]), 3, s.id);
    for (const m of [2, 3]) { assert.equal(of(medalKg(s, m)), m, s.id); assert.ok(of(medalKg(s, m) - 0.01) < m, s.id); }
  }
});

test("the card names a medal only when it is newly won", () => {
  state.stats.species = {}; fresh(); const s = sp("trout");
  land("trout", s.weight[0]); assert.equal(state.banner!.medal, 1);
  land("trout", medalKg(s, 3)); assert.equal(state.banner!.medal, 3);
  land("trout", s.weight[1]); assert.equal(state.banner!.medal, undefined); assert.equal(state.banner!.news, "biggest");
});

test("award messages wait while something covers them", () => {
  fresh(); state.unlockQueue = [{ kind: "challenge", a: { name: "a", desc: "b" }, t: 0 }];
  state.phase = "over"; step(5); assert.equal(state.unlockQueue.length, 1); assert.equal(state.unlockQueue[0]!.t, 0);
  state.phase = "ready"; step(5); assert.equal(state.unlockQueue.length, 0);
});
