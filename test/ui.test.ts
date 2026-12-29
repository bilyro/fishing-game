import test from "node:test";
import assert from "node:assert/strict";
import { fitUi, nextInDirection, pageCount, pageOf, swimmer, UI_MIN_H, UI_MIN_W } from "../src/ui-layout";
import { ACHIEVEMENTS, LOCATIONS, PLACE_GOAL_IDS, SPECIES, blankStats } from "../src/config";

test("menus always have room, on any screen shape", () => {
  for (const [w, h] of [[932, 409], [667, 375], [1024, 768], [1280, 720], [3440, 1440], [568, 320]] as const) {
    const u = fitUi(w, h);
    assert.ok(u.W >= UI_MIN_W - 1e-6 && u.H >= UI_MIN_H - 1e-6, w + "x" + h);
    assert.ok(Math.abs(u.W * u.scale - w) < 1e-6 && Math.abs(u.H * u.scale - h) < 1e-6);
  }
});

const grid = [0, 1, 2, 3, 4, 5].map((i) => ({ x: (i % 3) * 260, y: Math.floor(i / 3) * 104, w: 250, h: 94 }));
test("arrow keys walk a grid of cards", () => {
  assert.equal(nextInDirection(grid, 0, 1, 0), 1); assert.equal(nextInDirection(grid, 1, 0, 1), 4);
  assert.equal(nextInDirection(grid, 5, -1, 0), 4); assert.equal(nextInDirection(grid, 3, 0, -1), 0);
});
test("arrow keys stop at the edge", () => {
  assert.equal(nextInDirection(grid, 2, 1, 0), 2); assert.equal(nextInDirection(grid, 0, 0, -1), 0);
});
test("arrow keys reach a button that is out of line", () => {
  assert.equal(nextInDirection([...grid, { x: 540, y: 220, w: 230, h: 54 }], 3, 0, 1), 6);
});
test("pages hold every creature once", () => {
  const seen = Array.from({ length: pageCount(SPECIES.length, 12) }, (_, p) => pageOf(SPECIES, p, 12)).flat();
  assert.deepEqual(seen, SPECIES); assert.equal(pageCount(0, 12), 1); assert.equal(pageCount(12, 12), 1);
});

test("an award's progress is full exactly when it is won", () => {
  const none = blankStats(), all = blankStats();
  for (const k of Object.keys(all) as (keyof typeof all)[]) if (typeof all[k] === "number") (all as unknown as Record<string, number>)[k] = 1e6;
  for (const s of SPECIES) all.species[s.id] = { count: 1, heaviest: 1, kg: 1, looks: { golden: 1, albino: 1, midnight: 1, rainbow: 1 } };
  for (const l of LOCATIONS) for (const id of PLACE_GOAL_IDS) all.placeGoals[l + "-" + id] = true;
  for (const a of ACHIEVEMENTS) if (a.goal) for (const s of [none, all]) {
    const [have, need] = a.goal(s);
    assert.ok(need > 0, a.id); assert.equal(have >= need, a.test(s), a.id);
  }
  assert.ok(ACHIEVEMENTS.filter((a) => !a.goal).length <= 1);
});
test("one part of a set is not enough for its award", () => {
  const s = blankStats(); s.species.crab = { count: 3, heaviest: 1, kg: 1 };
  const a = ACHIEVEMENTS.find((x) => x.id === "crabs")!;
  assert.equal(a.test(s), false); assert.deepEqual(a.goal!(s), [1, 2]);
});

test("fish in the tank never overlap, however many there are", () => {
  for (let n = 1; n <= 40; n++) for (let t = 0; t < 300; t += 7.3) {
    const all = Array.from({ length: n }, (_, i) => swimmer(i, n, t, 772, 222));
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => assert.ok(
      Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2, `${n} fish at ${t}`)));
  }
});
