import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG, speciesById } from "../src/config";
import { state, setPhase } from "../src/state";
import { input } from "../src/input";
import { isBoss } from "../src/bosses";
import { spawnFish } from "../src/spawn";
import { loadSave, persist, SAVE_KEY } from "../src/storage";
import { goTo, pauseRound, quitRound, startRound, update } from "../src/update";
import type { Species } from "../src/types";

const tick = (n = 1): void => { for (let i = 0; i < n; i++) update(1 / 60); };

test("a save still being fetched from the phone's own storage is never written over", async () => {
  const box = window.localStorage, mirror = "CapacitorStorage." + SAVE_KEY, kept = JSON.stringify({ coins: 4321, stats: { rounds: 9 } });
  box.setItem(SAVE_KEY, ""); box.setItem(mirror, kept);
  const loading = loadSave();
  persist();                                               // the app is hidden while it waits
  assert.equal(box.getItem(SAVE_KEY), "");
  assert.equal((await loading).coins, 4321); assert.equal(box.getItem(mirror), kept);
  state.coins = 77; persist();
  assert.equal(JSON.parse(box.getItem(SAVE_KEY)!).coins, 77, "and it saves again afterwards");
});

test("the lake does not fill up as the wanted fish comes and goes", () => {
  state.guided = true; state.location = "channel";
  for (let k = 0; k < 12; k++) {
    startRound(); state.round.bossAt = null; let over = 0;
    for (let i = 0; i < 85 * 60; i++) {
      tick(); if (state.phase !== "aiming") continue;
      over = Math.max(over, state.fish.filter((f) => !f.phantom && !isBoss(f.species)).length);
      assert.ok(state.fish.some((f) => f.species.id === state.round.wanted!.id), "the wanted fish is always there");
    }
    assert.ok(over <= CONFIG.FISH_COUNT + 2, "held " + over);
  }
});

test("one long swipe at the lit ghost is never also a wrong answer", () => {
  state.guided = true; state.guide = null; state.location = "channel"; startRound();
  Object.assign(state.round, { bossAt: null, chestIn: null }); state.weather = "clear"; state.weatherT = 1e9;
  state.hook.fish = spawnFish(true, speciesById("lantern_ghost")! as Species); state.hook.x = 800; state.hook.y = state.hook.targetY = 450;
  state.bite.timer = 1; setPhase("biting"); input.justPressed = true; tick(); input.pressed = false;
  state.reel!.progress = 0.55; tick();
  const m = state.reel!.feat!, way = m.dir; tick(40);
  for (let i = 0; i < 30; i++) { input.swipe = way; tick(); }        // half a second of thumb, all one way
  assert.equal(m.step, 1); assert.equal(m.doneT, null, "still open");
  tick(15); input.swipe = -way; tick();
  assert.equal(m.ok, true);
});

test("no message from the lake is left over a menu", () => {
  state.location = "dock"; startRound(); state.popups.push({ x: 0, y: 0, text: "SOMETHING HUGE IS HERE!", color: "#fff", t: 0, life: 2.8 });
  pauseRound(); quitRound(); assert.equal(state.popups.length, 0);
  setPhase("ready"); state.weather = "clear"; state.weatherT = 0.01; tick(3);
  assert.equal(state.weather, "storm"); assert.equal(state.popups.length, 0);
  state.weather = "clear"; state.weatherT = 1e9;
});

test("a swipe made while the phone is held upright is not kept for the fight", () => {
  startRound(); state.needsRotate = true; input.swipe = 1; input.swipeY = -1; tick(); state.needsRotate = false;
  assert.equal(input.swipe, 0); assert.equal(input.swipeY, 0);
});

test("choosing a place brings its own fish into the water at once", () => {
  setPhase("ready"); goTo("dock");
  for (const place of ["ice", "reef", "dock"] as const) {
    goTo(place);
    assert.ok(state.fish.every((f) => (f.species as Species).junk || (f.species as Species).location === place), place);
  }
});
