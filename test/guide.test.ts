import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG } from "../src/config";
import { endGuide, guideFish } from "../src/guide";
import { press, release, input } from "../src/input";
import { state, setPhase } from "../src/state";
import { loadSave } from "../src/storage";
import { pauseRound, quitRound, replayGuide, resumeRound, startRound, update } from "../src/update";

const DT = 1 / 60;
const run = (seconds: number): void => { for (let t = 0; t < seconds; t += DT) update(DT); };
function until(done: () => boolean, seconds = 40): boolean {
  for (let t = 0; t < seconds && !done(); t += DT) update(DT);
  return done();
}
const step = (): string | undefined => state.guide?.step;
const tap = (): void => { press(); release(); update(DT); };
function cast(power = 0.6): void {
  press(); run(power / CONFIG.CHARGE_SPEED); release(); update(DT);
  assert.ok(until(() => state.phase === "waiting"));
}
function fresh(): void {
  input.dx = input.dy = 0; release(); setPhase("ready");
  state.guided = false; state.location = "dock"; startRound(); update(DT);
}

test("a new player gets the guided round, with nothing extra and the clock held", () => {
  fresh();
  assert.equal(step(), "cast");
  state.weatherT = 0.1; state.phantomIn = 0.1;
  cast(); run(3);
  assert.equal(state.round.timeLeft, CONFIG.ROUND_SECONDS);
  assert.equal(state.round.wanted, null);
  assert.equal(state.round.chest, null); assert.equal(state.round.chestIn, null);
  assert.equal(state.weather, "clear");
  assert.ok(!state.fish.some((f) => f.phantom));
  assert.equal(step(), "move");
});

test("others get a normal round", () => {
  state.guided = true; startRound(); run(1);
  assert.equal(state.guide, null);
  assert.ok(state.round.wanted);
});

test("a player who only casts and taps the strike still lands it, at any distance", () => {
  for (const power of [0.05, 0.3, 0.6, 1]) {
    fresh();
    cast(power);
    assert.ok(until(() => state.phase === "biting", 45), "bite, power " + power);
    run(30);                                              // the strike waits
    assert.equal(state.phase, "biting"); assert.equal(step(), "bite");
    tap();
    assert.equal(step(), "reel");
    assert.ok(until(() => state.phase === "resolving", 90), "landed, power " + power);
    assert.equal(state.banner!.landed, true);
    update(DT);
    assert.equal(step(), "done"); assert.equal(state.guided, true);
    assert.equal(state.round.timeLeft, CONFIG.ROUND_SECONDS);
    assert.ok(until(() => state.guide === null));
    assert.equal(state.phase, "aiming");
    assert.ok(state.round.wanted);
    run(1);
    assert.ok(state.round.timeLeft < CONFIG.ROUND_SECONDS - 0.9);
  }
});

test("holding all through the fight cannot snap the line", () => {
  fresh(); cast();
  assert.ok(until(() => state.phase === "biting", 45));
  tap(); press();
  for (let i = 0; i < 60 * 30 && state.phase === "reeling"; i++) { update(DT); assert.ok((state.reel?.strain ?? 0) <= 0.6); }
  release();
  assert.ok(until(() => state.phase !== "reeling", 90));
  assert.equal(state.banner!.landed, true);
});

test("moving to the fish, jigging and the bite follow in order, and jigging cannot spook it", () => {
  fresh(); cast();
  const f = guideFish()!;
  assert.equal(step(), "move");
  input.dx = Math.sign(f.x - state.hook.x);
  assert.ok(until(() => step() === "jig", 5));
  input.dx = 0;
  run(2); assert.equal(step(), "jig");                    // it does not bite uncalled
  tap(); run(0.1);
  assert.equal(step(), "wait");
  for (let i = 0; i < 40 && state.phase === "waiting"; i++) { run(0.5); if (state.phase === "waiting") { tap(); assert.notEqual(f.mood, "spooked"); } }
  assert.ok(state.phase === "biting" || state.phase === "reeling");   // a tap on the very frame strikes
});

test("a jig done early skips straight ahead", () => {
  fresh(); cast();
  const f = guideFish()!;
  f.x = state.hook.x + 190; f.y = state.hook.y;
  state.hook.cooldown = 0; tap();
  assert.equal(step(), "wait");
});

test("reeling all the way back goes to casting again", () => {
  fresh(); cast(0.05);
  input.dx = -1;
  assert.ok(until(() => state.phase === "aiming", 10));
  input.dx = 0; update(DT);
  assert.equal(step(), "cast");
});

test("pause and the logbook hold the guide", () => {
  fresh(); cast(); run(1);
  const t = state.guide!.t;
  pauseRound(); run(30);
  assert.equal(state.guide!.t, t); assert.equal(state.phase, "paused");
  resumeRound(); state.logOpen = true; run(30);
  assert.equal(state.guide!.t, t);
  state.logOpen = false; state.needsRotate = true; run(30);
  assert.equal(state.guide!.t, t);
  state.needsRotate = false;
});

test("quitting part way offers it again", () => {
  fresh(); cast(); pauseRound(); quitRound();
  assert.equal(state.guide, null); assert.equal(state.guided, false);
  startRound();
  assert.equal(step(), "cast");
});

test("skipping ends it for good and the round goes on as usual", async () => {
  fresh(); cast(); endGuide();
  assert.equal(state.guide, null); assert.equal(state.guided, true);
  assert.equal((await loadSave()).guided, true);
  assert.ok(state.round.wanted);
  run(1); assert.ok(state.round.timeLeft < CONFIG.ROUND_SECONDS - 0.9);
});

test("it can be played again between rounds, and gives the place back after", () => {
  state.guided = true; state.unlocks.reef = true; state.location = "reef"; startRound(); cast(); pauseRound();
  replayGuide();
  assert.equal(state.guide, null); assert.equal(state.phase, "paused"); assert.equal(state.location, "reef");   // never ends a round
  quitRound(); state.logOpen = true; replayGuide();
  assert.equal(state.logOpen, false); assert.equal(step(), "cast"); assert.equal(state.location, "dock");
  assert.equal(state.phase, "aiming");
  endGuide(); assert.equal(state.location, "dock");
  quitRound(); assert.equal(state.location, "reef");
  startRound(); quitRound(); assert.equal(state.location, "reef");
  state.location = "dock";
});
