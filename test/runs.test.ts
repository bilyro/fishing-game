import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { BAITS, CONFIG, speciesById } from "../src/config";
import { state, setPhase, toastFits } from "../src/state";
import { input } from "../src/input";
import { gear } from "../src/gear";
import { planRuns } from "../src/runs";
import { resolveCatch, startRound, update } from "../src/update";
import { affordableTab } from "../src/screen-over";
import { odds } from "./bot";
import type { Reel } from "../src/types";

const planned = (id: string): number => { const r = {} as Reel; planRuns(r, speciesById(id)!); return r.runsAt?.length ?? 0; };
const step = (n: number): void => { for (let i = 0; i < n; i++) update(1 / 60); };
const fresh = (): void => { state.guided = true; state.guide = null; state.location = "dock"; startRound(); state.round.bossAt = null; };
const land = (kg: number): void => resolveCatch(speciesById("trout")!, true, "Landed!", "", 40, kg, false, false, 5);

test("only strong fish run, and never in the guided round", () => {
  state.guide = null;
  assert.equal(planned("sardine"), 0); assert.equal(planned("trout"), 1); assert.equal(planned("northern_pike"), 2);
  state.guide = { step: "reel", t: 0 }; assert.equal(planned("northern_pike"), 0);
  state.guide = null;
});

test("missing a run costs little, and turning it helps little", () => {
  for (const id of ["marlin", "northern_pike", "trout"]) {
    const yes = odds(id, 150).win, no = odds(id, 150, 0, 200, false).win;
    assert.ok(Math.abs(yes - no) < 0.15, id + " " + yes + " " + no);
  }
});

test("a lure left alone goes dull until it moves", () => {
  fresh(); state.hook.stillT = 0;
  const near = gear.biteRadius();
  state.hook.stillT = CONFIG.STILL_SECONDS + 0.1;
  assert.equal(gear.biteRadius(), near * CONFIG.STILL_NOTICE);
  setPhase("waiting"); input.dx = 1; step(1); input.dx = 0;
  assert.equal(gear.biteRadius(), near);
});

test("a tap closes the catch card, but does not cast", () => {
  fresh(); state.stats.species = { trout: { count: 1, heaviest: 9, kg: 9 } }; land(2); step(6 + Math.ceil(CONFIG.HAUL_SECONDS * 60));
  input.pressed = input.justPressed = true; step(1);
  assert.equal(state.phase, "resolving");                      // too soon
  step(30); input.pressed = input.justPressed = true; step(1);
  assert.equal(state.phase, "aiming"); assert.equal(input.pressed, false);
});

test("the card says what is new, and the round remembers what was known", () => {
  state.stats.species = {}; fresh();
  land(2); assert.equal(state.banner!.news, "new");
  land(1); assert.equal(state.banner!.news, undefined);
  land(3); assert.equal(state.banner!.news, "biggest");
  assert.equal(state.round.before.trout, undefined);
  fresh(); assert.equal(state.round.before.trout!.count, 3);
});

test("messages wait for the fight and the result to be over", () => {
  for (const p of ["biting", "reeling", "over"] as const) { state.phase = p; assert.equal(toastFits(), false); }
  state.phase = "aiming"; assert.equal(toastFits(), true);
});

test("the shop opens on something you can pay for", () => {
  state.unlocks = { reef: false, channel: false, ice: false }; state.upgrades = {}; state.skills = {};
  state.coins = CONFIG.REEF_COST; assert.equal(affordableTab(), "places");
  state.coins = 520; assert.equal(affordableTab(), "gear");
  state.coins = 320; assert.equal(affordableTab(), "skills");
});

test("every bait but the worm changes who comes, in every place", () => {
  for (const id of ["light", "heavy"]) {
    const m = BAITS.find((b) => b.id === id)!.tierMult;
    for (const [a, b] of [["Easy", "Fair"], ["Tricky", "Tough"], ["Brutal", "Monstrous"]] as const) assert.ok(Math.max(m[a]! / m[b]!, m[b]! / m[a]!) >= 1.8, id + a);
  }
});
