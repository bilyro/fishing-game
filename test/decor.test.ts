import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { Mesh, Vector3 } from "three";
import { Decor } from "../src/three/decor";
import { BACK } from "../src/three/creatures";
import { BED_Y } from "../src/three/projection";

for (const loc of ["dock", "reef", "channel", "ice"] as const) {
  test(`${loc}: nothing tall stands in front of a swimming creature`, () => {
    const d = new Decor(), v = new Vector3();
    d.show(loc);
    let worst = -Infinity;
    d.group.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const p = o.geometry.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        assert.ok(v.y < -20, "scenery breaks the surface");
        if (v.y > BED_Y + 62) worst = Math.max(worst, v.z);
      }
    });
    assert.ok(worst < BACK, `reaches z ${worst.toFixed(0)}`);
  });
}
