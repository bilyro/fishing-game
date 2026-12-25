import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG, FEATS, JUMPERS, MOVERS, RUNNERS, SPECIES } from "../src/config";
import { TRICK_CARDS, trickOf } from "../src/tricks";
import { canUpgrade, skillCost, upgradeCost } from "../src/gear";
import { state } from "../src/state";

test("a creature has a trick in the logbook exactly when it has one in a fight", () => {
  for (const s of SPECIES) {
    const real = !!FEATS[s.id] || !!MOVERS[s.id] || JUMPERS.includes(s.id) || RUNNERS.includes(s.id);
    assert.equal(trickOf(s) !== null, real, s.id);
  }
});

test("the help page shows a creature that really does each trick", () => {
  assert.equal(TRICK_CARDS.length, 6);
  for (const c of TRICK_CARDS) assert.equal(trickOf({ id: c.id })?.answer, c.answer, c.id);
});

test("the shop's mark shows only when something useful can be paid for", () => {
  state.unlocks = { reef: false, channel: false, ice: false }; state.upgrades = {}; state.skills = {};
  const cheapest = Math.min(upgradeCost("hook")!, skillCost("chum")!, skillCost("trophy") ?? Infinity, CONFIG.REEF_COST);
  state.coins = 0; assert.equal(canUpgrade(), false);
  state.coins = cheapest; assert.equal(canUpgrade(), true);
});
