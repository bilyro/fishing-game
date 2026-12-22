import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SPECIES } from "../src/config";
import { creatureGeometry, hasOwnModel, hiddenGeometry } from "../src/three/creature-models";

for (const s of SPECIES) {
  test(`${s.id} builds a sound model`, () => {
    assert.ok(hasOwnModel(s.id), "falls back to a generic shape");
    const g = creatureGeometry(s), p = g.getAttribute("position");
    for (const name of ["position", "color", "aMove", "aExtra", "normal"]) {
      const a = g.getAttribute(name);
      assert.equal(a.count, p.count, name);
      assert.ok(Array.from(a.array).every(Number.isFinite), name + " has a bad number");
    }
    const b = g.boundingBox!, size = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z);
    assert.ok(size > 0.7 && size < 1.25, "size " + size);
    assert.ok(p.count / 3 < 3000, "triangles " + p.count / 3);
  });
}

test("hidden creatures share one model", () => assert.equal(hiddenGeometry(), hiddenGeometry()));

test("3D code never draws from the seeded game RNG", () => {
  for (const f of fs.readdirSync("src/three")) {
    const src = fs.readFileSync("src/three/" + f, "utf8");
    for (const m of src.matchAll(/import \{([^}]*)\} from "\.\.\/util"/g)) assert.doesNotMatch(m[1]!, /\b(rng|rand|initSeed)\b/, f);
  }
});
