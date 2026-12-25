import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { ART } from "../src/three/art-data";
import { buildPlace } from "../src/three/pier";
import { Horizon } from "../src/three/horizon";
import { makeRandom } from "../src/three/geo";
import { toWorldX } from "../src/three/projection";
import { PROP_PICTURES } from "../src/outfits";
import { LOCATIONS, PLACE_COSTS, SPECIES } from "../src/config";
import { state, isLocationUnlocked, nextLocation } from "../src/state";
import { loadSave, SAVE_KEY } from "../src/storage";
import { buyPlace } from "../src/update";

const DECK = 34;                         // three/dock.ts

test("every prop has its picture", () => {
  for (const id of PROP_PICTURES) assert.ok(ART[id], id);
});

for (const loc of ["dock", "reef", "channel", "ice"] as const) {
  const p = buildPlace(loc, DECK).getAttribute("position"), v = new Vector3();
  const points = Array.from({ length: p.count }, (_, i) => v.fromBufferAttribute(p, i).clone());

  test(`${loc}: there is deck under the fisherman and all his things`, () => {
    for (let vx = 0; vx <= 280; vx += 20) {
      const x = toWorldX(vx);
      assert.ok(points.some((q) => Math.abs(q.x - x) < 26 && Math.abs(q.y - DECK) < 4 && q.z > 30), "no deck at " + vx);
    }
  });

  test(`${loc}: nothing stands up in front of the deck, and the bait hangs clear`, () => {
    for (const q of points) {
      if (q.z > 0 && q.x > toWorldX(0)) assert.ok(q.y < DECK + 12, `front reaches ${q.y.toFixed(0)}`);
      if (q.z > -4 && q.y > 0 && q.y < 70) assert.ok(q.x < toWorldX(302), `behind the bait: x ${q.x.toFixed(0)} z ${q.z.toFixed(0)}`);
    }
  });

  test(`${loc}: the far shore stays far off`, () => {
    const h = new Horizon(makeRandom(7)), u = new Vector3();
    for (const { mesh } of h.show(loc)) {
      const a = mesh.geometry.getAttribute("position");
      for (let i = 0; i < a.count; i++) assert.ok(u.fromBufferAttribute(a, i).z < -1500);
    }
  });
}

test("a place is paid for once, stays open, and an old save still loads without it", async () => {
  state.unlocks = { reef: true, channel: true, ice: false }; state.location = "channel";
  assert.equal(nextLocation(), "dock");
  state.coins = PLACE_COSTS.ice - 1;
  assert.equal(buyPlace("ice"), false); assert.equal(isLocationUnlocked("ice"), false);
  state.coins = PLACE_COSTS.ice + 5;
  assert.equal(buyPlace("ice"), true); assert.equal(buyPlace("ice"), false); assert.equal(state.coins, 5);
  assert.equal(nextLocation(), "ice");
  assert.deepEqual((await loadSave()).unlocks, { reef: true, channel: true, ice: true });
  window.localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 2, coins: 7, unlocks: { reef: true } }));
  assert.deepEqual((await loadSave()).unlocks, { reef: true, channel: false, ice: false });
});

test("every place has fish, and each costs more than the last", () => {
  for (const l of LOCATIONS) assert.ok(SPECIES.filter((s) => !s.junk && s.location === l).length >= 6, l);
  LOCATIONS.slice(1).forEach((l, i) => assert.ok(PLACE_COSTS[l] > PLACE_COSTS[LOCATIONS[i]!]));
});
