import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { BOSSES, PHANTOM, SPECIES, ROD_COSMETICS, BAITS } from "../src/config";
import { LAKE_PICTURES, MAN_PICTURES, PET_PICTURES, PROP_PICTURES, RODS, TACKLE_PICTURES } from "../src/outfits";
import { ART } from "../src/three/art-data";
import { frameAt, pictureFor, puffScale, turnToward } from "../src/three/sprites";

const sizes = (id: string) => {
  const b = Buffer.from(ART[id]!.png, "base64");
  assert.equal(b.toString("latin1", 1, 4), "PNG");
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};

for (const s of [...SPECIES, ...BOSSES]) {
  test(`${s.id} has its own picture`, () => {
    assert.equal(pictureFor(s, true), s.id);
    const a = ART[s.id]!, png = sizes(s.id);
    assert.equal(a.n, 8);
    assert.deepEqual(png, { w: a.w * a.n, h: a.h });
    // About one unit long, so `length` in SPECIES still sets its size in the lake.
    const longest = Math.max(a.w, a.h) / a.ppl;
    assert.ok(longest > 0.8 && longest < 1.6, "size " + longest);
    assert.ok(Math.hypot(a.x, a.y) < 0.35, "off centre");
  });
}

test("every picture in art/ belongs to something", () => {
  const known = new Set([...[...SPECIES, ...BOSSES].map((s) => s.id), "trophy_board", ...BOSSES.map((b) => "trophy_" + b.id), "puffer_big", "shadow", "shadow_big", "chest", "chest_open", "seat", ...MAN_PICTURES, ...TACKLE_PICTURES, ...PET_PICTURES, ...PROP_PICTURES, ...LAKE_PICTURES]);
  assert.deepEqual(Object.keys(ART).filter((id) => !known.has(id)), []);
});

test("hidden creatures give nothing away", () => {
  for (const b of BOSSES) assert.equal(pictureFor(b, false), b.id);      // a giant has a shape of its own
  // Fish of one place with the same shadow: never a shape only one of them has.
  for (const s of SPECIES) {
    const shape = pictureFor(s, false, 1);
    if (/^shadow(_big)?$/.test(shape)) continue;
    assert.ok(!s.junk && SPECIES.filter((o) => o.location === s.location && pictureFor(o, false) === shape).length > 1, s.id);
  }
  for (const s of [...SPECIES.filter((x) => x.junk), PHANTOM]) assert.match(pictureFor(s, false), /^shadow(_big)?$/);
  const a = ART.shadow!, b = ART.shadow_big!;
  assert.ok(Math.abs(a.w / a.ppl / (b.w / b.ppl) - 1) < 0.05 && Math.abs(a.h / a.ppl / (b.h / b.ppl) - 1) < 0.08);
});

test("only a pufferfish switches picture when it swells", () => {
  for (const s of SPECIES) assert.equal(pictureFor(s, true, 1), s.id === "puffer" ? "puffer_big" : s.id);
  for (const s of SPECIES) if (s.shape !== "puffer") assert.equal(puffScale(s, 1), 1);
});

test("frames loop for any phase", () => {
  for (const p of [0, 1, 6.28318, -0.01, -400, 12345.6]) {
    const f = frameAt(p, 8);
    assert.ok(Number.isInteger(f) && f >= 0 && f < 8, p + " -> " + f);
  }
});

test("turning round finishes and never goes invisible", () => {
  let f = 1;
  for (let i = 0; i < 120; i++) { f = turnToward(f, -1, 0.11); assert.ok(Math.abs(f) >= 0.12); }
  assert.ok(f < -0.98);
});

test("3D code never draws from the seeded game RNG", () => {
  for (const f of fs.readdirSync("src/three")) {
    const src = fs.readFileSync("src/three/" + f, "utf8");
    for (const m of src.matchAll(/import \{([^}]*)\} from "\.\.\/util"/g)) assert.doesNotMatch(m[1]!, /\b(rng|rand|initSeed)\b/, f);
  }
});

test("every rod in the logbook has its own picture", () => {
  assert.deepEqual([...RODS], ROD_COSMETICS.map((c) => c.id));
});

test("every bait looks different on the hook", () => {
  for (const b of BAITS) assert.ok(ART[b.picture], b.name);
  assert.equal(new Set(BAITS.map((b) => b.picture)).size, BAITS.length);
});
