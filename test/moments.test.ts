import "./steady";
import "./browser";
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONFIG, TREASURE_SHOW, speciesById } from "../src/config";
import { spawnFish } from "../src/spawn";
import { input } from "../src/input";
import { setPhase, state } from "../src/state";
import { broken, flying, getRodTip, swing } from "../src/rod";
import { crowns } from "../src/splash";
import { loseFish, resolveCatch, startRound, update } from "../src/update";
import { leaveTreasure, openChest } from "../src/bonus";
import { initSeed } from "../src/util";

/* The moments between the phases: striking, hauling a catch up, a line that breaks, winding in, a chest. */

const DT = 1 / 60;
const step = (seconds: number, each: () => void = () => {}): void => { for (let i = 0; i < Math.round(seconds * 60); i++) { update(DT); each(); } };
const fresh = (): void => { initSeed(4); state.guided = true; state.guide = null; state.location = "dock"; startRound(); Object.assign(state.round, { bossAt: null, chestIn: null }); step(0.5); input.pressed = input.justPressed = false; input.dx = 0; };
const out = (x: number, y: number): void => { setPhase("waiting"); Object.assign(state.hook, { x, y, targetX: x, targetY: y }); step(0.2); };
const known = (id: string): void => { state.stats.species[id] = { count: 3, kg: 900, heaviest: 900 } as never; };

test("a catch is hauled up out of the water before its card, with the clock held", () => {
  fresh(); known("tigershark"); out(800, 430); state.reel = null;
  resolveCatch(speciesById("tigershark")!, true, "Landed!", "", 40, 150, false, null, 5);
  setPhase("resolving"); crowns.length = 0;
  const left = state.round.timeLeft; let bow = 0;
  assert.ok(state.banner!.t < 0);
  step(CONFIG.HAUL_SECONDS - 0.05, () => { bow = Math.max(bow, swing.bow); });
  assert.ok(state.banner!.t < 0, "no card yet"); assert.equal(state.round.timeLeft, left);
  step(0.5, () => { bow = Math.max(bow, swing.bow); });
  assert.ok(state.hook.y < CONFIG.WATER_TOP, "it is out of the water"); assert.equal(crowns.length, 1, "with one splash"); assert.ok(bow > 0.6, `the rod bends under a heavy one: ${bow}`);
});

test("a small fish hardly bends the rod, and splashes less", () => {
  fresh(); known("sardine"); out(800, 430);
  resolveCatch(speciesById("sardine")!, true, "Landed!", "", 40, 0.2, false, null, 5); setPhase("resolving"); crowns.length = 0;
  let bow = 0; step(1.2, () => { bow = Math.max(bow, swing.bow); });
  assert.ok(bow < 0.35, `${bow}`); assert.ok(crowns[0]!.size < 0.45);
});

test("a line that breaks springs the rod up, and a new bait is let down after", () => {
  fresh(); out(800, 430); state.hook.fish = spawnFish(true, speciesById("tigershark")!);
  const rest = getRodTip(0).y; let high = rest;
  loseFish(speciesById("tigershark")!, "Line snapped!", "", true);
  assert.ok(broken.on && state.banner!.t < 0);
  step(0.6, () => { high = Math.min(high, getRodTip(state.rodBend).y); });
  assert.ok(high < rest - 30, `up ${rest - high}`); assert.equal(swing.fresh, 0);
  step(3); assert.equal(state.phase, "aiming"); assert.ok(!broken.on); assert.equal(swing.fresh, 1);
});

test("a new line thrown before it was let right down brings the next catch in as usual", () => {
  fresh(); out(800, 430); state.hook.fish = spawnFish(true, speciesById("trout")!);
  loseFish(speciesById("trout")!, "Line snapped!", "", true); step(0.2); state.banner = null; out(1100, 300); known("trout");
  resolveCatch(speciesById("trout")!, true, "Landed!", "", 40, 1, false, null, 5); setPhase("resolving");
  let x = state.hook.x; step(1, () => { assert.ok(Math.abs(state.hook.x - x) < 26, `it jumps from ${x} to ${state.hook.x}`); x = state.hook.x; });
});

test("only a snapped line is broken", () => {
  fresh(); out(800, 430); state.hook.fish = spawnFish(true, speciesById("trout")!);
  loseFish(speciesById("trout")!, "It got away", "", false); assert.ok(!broken.on); assert.equal(state.banner!.t, 0);
});

test("wound all the way in, the float lifts out of the water and up to the tip, without a jump", () => {
  fresh(); out(330, 420); input.dx = -1; let was: { x: number; y: number } | null = null, up = CONFIG.WATER_TOP, seen = 0;
  step(2, () => {
    if (state.phase === "aiming") input.dx = 0;
    if (!flying.on) { was = null; return; }
    seen++; if (was) assert.ok(Math.hypot(flying.x - was.x, flying.y - was.y) < 12, "it moves smoothly");
    was = { x: flying.x, y: flying.y }; up = Math.min(up, flying.y);
  });
  assert.equal(state.phase, "aiming"); assert.ok(seen > 25, `${seen} frames`); assert.ok(up < CONFIG.WATER_TOP - 25, `up to ${up}`); assert.ok(!flying.on);
});

test("striking and jigging lift the rod, and it settles again", () => {
  fresh(); out(800, 430); const rest = getRodTip(state.rodBend).y; let jig = 0;
  input.pressed = input.justPressed = true; step(0.3, () => { jig = Math.max(jig, rest - getRodTip(state.rodBend).y); }); input.pressed = false;
  assert.ok(jig > 8 && jig < 60, `a jig: ${jig}`);
  step(1); assert.ok(Math.abs(swing.s) < 0.01);
  state.hook.fish = spawnFish(true, speciesById("trout")!); state.bite.timer = 1; setPhase("biting"); update(DT);
  let strike = 0; input.pressed = input.justPressed = true; step(0.3, () => { strike = Math.max(strike, swing.s); });
  assert.equal(state.phase, "reeling"); assert.ok(strike > 0.18, `a strike: ${strike}`);
});

test("the coins come out once the lid is up, and you may leave", () => {
  fresh(); state.treasure = { prizes: [60, 120, 250], pick: null, t: 1 }; setPhase("treasure");
  const left = state.round.timeLeft; openChest(2); assert.equal(state.round.bonus, 250);
  step(TREASURE_SHOW.others + 0.5); assert.equal(state.round.timeLeft, left); leaveTreasure(); assert.equal(state.phase, "waiting");
});
