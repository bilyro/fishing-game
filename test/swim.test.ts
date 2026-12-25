import test from "node:test";
import assert from "node:assert/strict";
import { BOSSES, SPECIES } from "../src/config";
import { pictureFor } from "../src/three/looks";
import { newGait, styleOf, swim } from "../src/three/swim";
import type { Bend, Style, Swimmer } from "../src/three/swim";

const who = (style: Style, o: Partial<Swimmer> = {}): Swimmer => ({ style, length: 60, seed: 1, yaw: 0, tilt: 0, effort: 1, fight: null, ...o });
const STYLES: Style[] = ["fish", "shark", "long", "ray", "jelly", "squid", "crab", "still"];
const film = (m: Swimmer, seconds: number, dt = 1 / 60): Bend[] => { const g = newGait(m.seed, 0, 0), out: Bend[] = []; for (let t = 0; t < seconds; t += dt) out.push(swim(g, m, dt)); return out; };

test("nothing moves while the game is stopped", () => {
  for (const s of STYLES) { const g = newGait(2, 0, 0), m = who(s, { yaw: Math.PI, tilt: 0.4 }); swim(g, m, 0.1); const was = { ...g }, a = swim(g, m, 0), b = swim(g, m, 0); assert.deepEqual(g, was); assert.deepEqual(a, b); }
});

test("bodies bend smoothly and never wildly, at any speed or strain", () => {
  for (const s of STYLES) for (const fight of [null, 0, 1]) for (const effort of [0, 1, 6]) {
    const f = film(who(s, { fight, effort, tilt: 1.2 }), 12);
    f.forEach((b, i) => {
      for (const v of Object.values(b)) assert.ok(Number.isFinite(v));
      assert.ok(b.side >= 0 && b.side < 0.25 && Math.abs(b.bow) < 0.62 && b.wide > 0.7 && b.wide < 1.3 && b.tall > 0.7 && b.tall < 1.3 && Math.abs(b.lift) < 0.2, s);
      if (i) assert.ok(Math.abs(b.wide - f[i - 1]!.wide) < 0.06 && Math.abs(b.lift - f[i - 1]!.lift) < 0.05, s + " jumps");
    });
  }
});

test("a turn starts at the head, the tail follows, and it finishes", () => {
  for (const s of ["fish", "shark", "ray"] as const) for (const length of [30, 250]) {
    const g = newGait(1, 0, 0), m = who(s, { yaw: Math.PI, length });
    for (let i = 0; i < 6; i++) swim(g, m, 1 / 60);
    assert.ok(g.yawHead > g.yawTail && g.yawTail > 0);
    for (let i = 0; i < 480; i++) swim(g, m, 1 / 60);
    assert.ok(Math.PI - g.yawTail < 0.05, s);
  }
});

test("fish beat and glide, sharks never stop, a hooked fish never rests", () => {
  const least = (m: Swimmer): number => Math.min(...film(m, 8).slice(60).map((b) => b.side)), most = (m: Swimmer): number => Math.max(...film(m, 8).map((b) => b.side));
  assert.ok(least(who("fish")) < most(who("fish")) * 0.35);
  assert.ok(least(who("shark")) > most(who("shark")) * 0.9);
  assert.ok(least(who("fish", { fight: 0.3 })) > most(who("fish")));
});

test("a jellyfish shuts much faster than it opens", () => {
  const f = film(who("jelly"), 8); let shutting = 0, opening = 0;
  f.forEach((b, i) => { if (i) { if (b.wide < f[i - 1]!.wide) shutting++; else opening++; } });
  assert.ok(opening > shutting * 2.5, opening + " " + shutting);
});

test("a hidden creature moves like its shadow, whatever it is", () => {
  const looks = new Map<string, Style>();
  for (const s of SPECIES) { const p = pictureFor(s, false), w = styleOf(s, p); assert.equal(looks.get(p) ?? w, w, s.id); looks.set(p, w); }
  for (const s of [...SPECIES, ...BOSSES]) assert.ok(STYLES.includes(styleOf(s, s.id)));
});
