import test from "node:test";
import assert from "node:assert/strict";
import { LEVELS, QualityGovernor } from "../src/three/quality";

const feed = (g: QualityGovernor, ms: (level: number) => number, seconds: number) => {
  for (let t = 0; t < seconds * 1000;) { const m = ms(g.level); g.sample(m); t += m; }
};

test("a fast device keeps full quality", () => {
  const g = new QualityGovernor(); feed(g, () => 16.7, 20); assert.equal(g.level, 0);
});
test("a slow device steps down until it is smooth, then stays", () => {
  const g = new QualityGovernor(); feed(g, (l) => [40, 30, 24, 17, 14][l]!, 40); assert.equal(g.level, 3);
});
test("a very slow device ends at the lowest level", () => {
  const g = new QualityGovernor(); feed(g, (l) => 90 - l * 12, 60); assert.equal(g.level, LEVELS.length - 1);
});
test("a display capped at 30 Hz gets its quality back", () => {
  const g = new QualityGovernor(); feed(g, () => 33.3, 40); assert.equal(g.level, 0);
});
test("a long stall is ignored", () => {
  const g = new QualityGovernor(); feed(g, () => 16.7, 3); g.sample(5000); feed(g, () => 16.7, 3); assert.equal(g.level, 0);
});

const run = (g: QualityGovernor, seconds: number, msAt: (level: number) => number) => {
  for (let t = 0; t < seconds * 1000;) { const ms = msAt(g.level); g.sample(ms); t += ms; }
};

test("a busy start-up does not cost detail for good", () => {
  const g = new QualityGovernor();
  run(g, 12, (l) => 60 - l * 8);
  assert.ok(g.level > 1);
  run(g, 120, () => 16.7);
  assert.equal(g.level, 0);
});

test("a level that proved too slow is not tried again", () => {
  const g = new QualityGovernor(), seen: number[] = [];
  run(g, 240, (l) => { if (seen[seen.length - 1] !== l) seen.push(l); return l < 2 ? 30 - l * 4 : 16; });
  assert.deepEqual(seen, [0, 1, 2, 1, 2]);
});
