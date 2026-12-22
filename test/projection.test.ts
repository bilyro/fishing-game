import test from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import { EYE_Z, FAR, NEAR, backLimit, frustumFor, placeOnRay, toWorldX, toWorldY, visibleRect } from "../src/three/projection";

const near = (a: number, b: number, eps = 1e-3) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);

for (const [w, h] of [[1280, 720], [2560, 1080], [1024, 768], [932, 430]] as const) {
  test(`the game plane lands on the overlay at ${w}x${h}`, () => {
    const scale = Math.min(w / 1280, h / 720);
    const view = { scale, offX: (w - 1280 * scale) / 2, offY: (h - 720 * scale) / 2 };
    for (const [ex, ey] of [[0, 105], [90, 80], [-90, 120]] as const) {
      const f = frustumFor(visibleRect(view, w, h), ex, ey);
      const cam = new PerspectiveCamera();
      cam.position.set(ex, ey, EYE_Z);
      cam.updateMatrixWorld();
      cam.projectionMatrix.makePerspective(f.left, f.right, f.top, f.bottom, NEAR, FAR);
      for (const [vx, vy] of [[0, 0], [1280, 720], [305, 188], [900, 640]] as const) {
        const z = -300, r = placeOnRay(toWorldX(vx), toWorldY(vy), z, ex, ey);
        for (const p of [new Vector3(toWorldX(vx), toWorldY(vy), 0), new Vector3(r.x, r.y, z)]) {
          p.project(cam);
          near((p.x + 1) / 2 * w, vx * scale + view.offX, 0.01);
          near((1 - p.y) / 2 * h, vy * scale + view.offY, 0.01);
        }
      }
    }
  });
}

test("backLimit is the depth where the ray meets the floor", () => {
  const z = backLimit(-440, -460, 105);
  near(placeOnRay(0, -440, z, 0, 105).y, -460);
});
