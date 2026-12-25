import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { Mesh } from "three";
import { Built, type Steps } from "../src/three/steps";
import { Decor } from "../src/three/decor";

test("a thing is built once, in steps or on the spot", () => {
  let made = 0;
  function* three(k: string): Steps<string> { yield; yield; made++; return k + "!"; }
  const b = new Built<string, string>(three);
  assert.equal(b.step("a"), true);
  assert.deepEqual([...b.all()], [], "half-built things stay out of sight");
  assert.equal(b.get("a"), "a!", "asking early finishes it");
  assert.equal(b.step("a"), false);
  assert.equal(b.get("b"), "b!");
  let n = 0;
  while (b.step("c")) n++;
  assert.equal(n, 3);
  assert.equal(b.get("c"), "c!");
  assert.equal(made, 3);
});

test("a place prepared in steps is the same place, and hidden until it is visited", () => {
  const points = (d: Decor) => {
    const out: number[][] = [];
    d.group.traverse((o) => { if (o instanceof Mesh) out.push([...o.geometry.getAttribute("position").array, ...o.geometry.getAttribute("color").array]); });
    return out;
  };
  for (const loc of ["dock", "reef", "channel", "ice"] as const) {
    const at = new Decor(), ahead = new Decor(), early = new Decor();
    at.show(loc);
    while (ahead.prepare(loc)) { /* one part at a time */ }
    assert.equal(ahead.group.children[0]!.visible, false);
    for (let i = 0; i < 10; i++) early.prepare(loc);
    early.show(loc);
    assert.deepEqual(points(ahead), points(at));
    assert.deepEqual(points(early), points(at));
    ahead.show(loc);
    assert.equal(ahead.group.children[0]!.visible, true);
  }
});
