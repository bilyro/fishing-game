import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { BOSSES, PHANTOM, SPECIES, ROD_COSMETICS, BAITS } from "../src/config";
import { MAN_PICTURES, PET_PICTURES, PROP_PICTURES, RODS, TACKLE_PICTURES } from "../src/outfits";
import { ART } from "../src/three/art-data";
import { PHOTOS } from "../src/three/photo-data";
import { DESIGNS } from "../src/three/designs";
import { Parts } from "../src/three/fishkit";
import { SHADOWS, pictureFor, puffScale } from "../src/three/looks";
import { frameAt, tinted } from "../src/three/sprites";

for (const s of [...SPECIES, ...BOSSES]) {
  test(`${s.id} has its own model and photo`, () => {
    assert.equal(pictureFor(s, true), s.id);
    assert.ok(DESIGNS[s.id]);
    const p = PHOTOS[s.id]!, b = Buffer.from(p.webp, "base64");
    assert.equal(b.toString("latin1", 0, 4) + b.toString("latin1", 8, 12), "RIFFWEBP");
    assert.equal(p.n, 1);
    // About one unit long, so `length` in SPECIES still sets its size in the lake.
    const longest = Math.max(p.w, p.h) / p.ppl;
    assert.ok(longest > 0.7 && longest < 1.6, "size " + longest);
    assert.ok(Math.hypot(p.x, p.y) < 0.35, "off centre");
  });
}

test("every picture and design belongs to something", () => {
  const things = new Set(["trophy_board", "chest", "chest_open", ...TACKLE_PICTURES, ...PROP_PICTURES]);
  assert.deepEqual(Object.keys(ART).filter((id) => !things.has(id)), []);
  const animals = new Set([...[...SPECIES, ...BOSSES].map((s) => s.id), "puffer_big"]);
  const models = [...MAN_PICTURES, ...PET_PICTURES];
  for (const id of models) assert.ok(PHOTOS[id], id);
  assert.deepEqual(Object.keys(PHOTOS).filter((id) => !animals.has(id) && !models.includes(id) && !BOSSES.some((b) => id === "trophy_" + b.id)), []);
  assert.deepEqual(Object.keys(DESIGNS).filter((id) => !animals.has(id) && !SHADOWS.includes(id)), []);
  for (const id of [...SHADOWS, "puffer_big"]) assert.ok(DESIGNS[id], id);
  for (const b of BOSSES) assert.ok(PHOTOS["trophy_" + b.id], b.id);
});

test("every design can be built", () => {
  for (const [id, d] of Object.entries(DESIGNS)) {
    const p = new Parts(); d.parts?.(p);
    assert.ok(d.body.length || p.idx.length, id + " is empty");
    for (const v of [...p.pos, ...p.nor, ...p.sway, ...d.body.flat()]) if (!Number.isFinite(v)) assert.fail(id + " has a broken number");
    assert.ok(p.pos.length / 3 < 40000, id + " is too heavy: " + p.pos.length / 3);
  }
});

test("hidden creatures give nothing away", () => {
  for (const b of BOSSES) assert.equal(pictureFor(b, false), b.id);      // a giant has a shape of its own
  // Fish of one place with the same shadow: never a shape only one of them has.
  for (const s of SPECIES) {
    const shape = pictureFor(s, false, 1);
    assert.ok(SHADOWS.includes(shape), s.id);
    if (shape === "shadow") continue;
    assert.ok(!s.junk && SPECIES.filter((o) => o.location === s.location && pictureFor(o, false) === shape).length > 1, s.id);
  }
  for (const s of [...SPECIES.filter((x) => x.junk), PHANTOM]) assert.equal(pictureFor(s, false), "shadow");
});

test("only a pufferfish switches picture when it swells", () => {
  for (const s of SPECIES) assert.equal(pictureFor(s, true, 1), s.id === "puffer" ? "puffer_big" : s.id);
  for (const s of SPECIES) if (s.shape !== "puffer") assert.equal(puffScale(s, 1), 1);
});

test("whatever its colour, a golden one is gold", () => {
  for (const c of [[0.02, 0.1, 0.8], [0.3, 0.02, 0.6], [0.02, 0.6, 0.5], [0.4, 0.4, 0.4], [0.9, 0.95, 1], [0.05, 0.05, 0.06]] as const) {
    const [r, g, b] = tinted("golden", ...c); assert.ok(r > g && g > b, c.join()); assert.ok(r <= 1);
  }
});

test("rare colours are nothing like the usual ones, on any fish", () => {
  for (const c of [[0.02, 0.1, 0.8], [0.3, 0.02, 0.6], [0.02, 0.6, 0.5], [0.05, 0.05, 0.06], [0.9, 0.3, 0.05]] as const) {
    assert.ok(Math.min(...tinted("albino", ...c)) > 0.15, "pale " + c);
    const [r, g, b] = tinted("midnight", ...c); assert.ok(b > r && b > g && g < 0.3, "dark " + c);
    const hues = new Set([-0.4, -0.15, 0.1, 0.35].map((u) => { const q = tinted("rainbow", ...c, u); return q.indexOf(Math.max(...q)); }));
    assert.ok(hues.size > 1, "one colour " + c);
  }
});

test("frames loop for any phase", () => {
  for (const p of [0, 1, 6.28318, -0.01, -400, 12345.6]) {
    const f = frameAt(p, 8);
    assert.ok(Number.isInteger(f) && f >= 0 && f < 8, p + " -> " + f);
  }
});


test("3D code never draws from the seeded game RNG", () => {
  for (const f of fs.readdirSync("src/three", { recursive: true }) as string[]) {
    if (!f.endsWith(".ts")) continue;
    const src = fs.readFileSync("src/three/" + f, "utf8");
    for (const m of src.matchAll(/import \{([^}]*)\} from "(?:\.\.\/)+util"/g)) assert.doesNotMatch(m[1]!, /\b(rng|rand|initSeed)\b/, f);
  }
});

test("every rod in the logbook has its own picture", () => {
  assert.deepEqual([...RODS], ROD_COSMETICS.map((c) => c.id));
});

test("every bait looks different on the hook", () => {
  for (const b of BAITS) assert.ok(ART[b.picture], b.name);
  assert.equal(new Set(BAITS.map((b) => b.picture)).size, BAITS.length);
});
