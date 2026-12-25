import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { chestY, CHEST_FOOT, claimWanted, leaveTreasure, missingWanted, openChest, pickWanted, shuffledPrizes, tickChest, wantedReward } from "../src/bonus";
import { CONFIG, SPECIES, TREASURE_PRIZES } from "../src/config";
import { COATS, HATS } from "../src/outfits";
import { setPhase, state } from "../src/state";
import { loadSave, persist, SAVE_KEY } from "../src/storage";
import { startRound, quitRound, wear } from "../src/update";
import type { Location } from "../src/types";

const PLACES: Location[] = ["dock", "reef", "channel", "ice"];

test("the wanted fish lives where you fish, pays, and changes every round", () => {
  for (const loc of PLACES) for (let i = 0, last: string | null = null; i < 60; i++) {
    const w = pickWanted(loc, last), s = SPECIES.find((x) => x.id === w.id)!;
    assert.ok(!s.junk && s.location === loc && w.id !== last && w.reward >= 50 && w.reward % 10 === 0);
    last = w.id;
  }
});

test("a round always starts with the wanted fish in the lake", () => {
  for (const loc of PLACES) for (let i = 0; i < 20; i++) {
    state.location = loc; startRound();
    assert.equal(missingWanted(), null);
    assert.ok(state.fish.some((f) => f.species.id === state.round.wanted!.id));
    assert.equal(state.fish.length, CONFIG.FISH_COUNT);
  }
  state.location = "dock";
});

test("the wanted fish pays once", () => {
  startRound();
  const w = state.round.wanted!;
  assert.equal(claimWanted("not-it"), 0);
  assert.equal(claimWanted(w.id), wantedReward(SPECIES.find((s) => s.id === w.id)!));
  assert.equal(claimWanted(w.id), 0);
  assert.equal(state.round.bonus, w.reward);
});

test("a chest opens when the lure reaches it, stops the clock and pays once", () => {
  startRound(); setPhase("waiting");
  state.round.chestIn = 0.01; tickChest(0.02);
  const c = state.round.chest!;
  assert.ok(c.x > 400 && c.x < CONFIG.CAST_MAX_X);
  state.hook.x = c.x; state.hook.y = CONFIG.VH - 26;            // as deep as the lure goes
  tickChest(1); assert.equal(state.phase, "waiting");           // still sinking
  tickChest(2); assert.equal(state.phase, "treasure");
  leaveTreasure(); assert.equal(state.phase, "treasure");       // pick one first
  openChest(1); openChest(2);
  assert.equal(state.round.bonus, state.treasure!.prizes[1]);
  leaveTreasure(); assert.equal(state.phase, "waiting");
  assert.equal(chestY(99), CHEST_FOOT);
});

test("prizes are only shuffled, never changed", () => {
  for (const loc of PLACES) assert.deepEqual(shuffledPrizes(loc).sort((a, b) => a - b), [...TREASURE_PRIZES[loc]]);
});

test("bonus coins are paid out but do not count as score", () => {
  startRound(); state.coins = 10; state.best = 500; state.round.score = 100; state.round.bonus = 450;
  quitRound();
  assert.equal(state.coins, 560); assert.equal(state.best, 500);
});

test("clothes are paid for once and need the coins", () => {
  state.wardrobe = { owned: {}, hat: "straw", coat: "check" }; state.coins = HATS[1]!.cost;
  assert.equal(wear("hat", HATS[2]!), false); assert.equal(state.wardrobe.hat, "straw");
  assert.equal(wear("hat", HATS[1]!), true); assert.equal(state.coins, 0);
  assert.equal(wear("hat", HATS[0]!), true); assert.equal(wear("hat", HATS[1]!), true);
  assert.equal(state.coins, 0); assert.equal(state.wardrobe.hat, HATS[1]!.id);
});

test("clothes are saved, and an old or edited save cannot wear what was not bought", async () => {
  state.wardrobe = { owned: { cap: true }, hat: "cap", coat: "check" }; persist();
  assert.deepEqual((await loadSave()).wardrobe, state.wardrobe);
  const put = (d: object): void => window.localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 2, coins: 77, ...d }));
  put({}); const old = await loadSave();
  assert.equal(old.coins, 77); assert.deepEqual(old.wardrobe, { owned: {}, hat: HATS[0]!.id, coat: COATS[0]!.id });
  put({ wardrobe: { owned: { nonsense: true }, hat: "crown", coat: 7 } });
  assert.deepEqual((await loadSave()).wardrobe, old.wardrobe);
});
