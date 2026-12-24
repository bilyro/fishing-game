import test from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { ART } from "../src/three/art-data";
import { buildPlace } from "../src/three/pier";
import { Horizon } from "../src/three/horizon";
import { makeRandom } from "../src/three/geo";
import { toWorldX } from "../src/three/projection";
import { PROP_PICTURES } from "../src/outfits";

const DECK = 34;                         // three/dock.ts

test("every prop has its picture", () => {
  for (const id of PROP_PICTURES) assert.ok(ART[id], id);
});

for (const loc of ["dock", "reef", "channel"] as const) {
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
