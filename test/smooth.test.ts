import "./steady";
import "./browser";
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONFIG, SPECIES } from "../src/config";
import { spawnFish } from "../src/spawn";
import { input } from "../src/input";
import { setPhase, state } from "../src/state";
import { Creatures } from "../src/three/creatures";
import { EYE_Z } from "../src/three/projection";
import { startRound, update } from "../src/update";
import { initSeed } from "../src/util";

/* Whatever happens to a creature, its picture never jumps: it is hooked, runs, leaps, is landed or gets away
   in one unbroken movement, and none comes or goes in plain sight. */

interface Seen { x: number; y: number; r: number; k: number; fade: number; id: string; }
type Live = Map<object, { model: { id: string; mesh: any } | null }>;
const EYE_Y = 60, DT = 1 / 60;

/** Plays a round, badly at times, and gives every sudden change of a creature's picture. */
function jumps(place: "dock" | "reef" | "channel" | "ice", seed: number, seconds: number): string[] {
  initSeed(seed); state.guided = true; state.location = place;
  for (const s of SPECIES) state.stats.species[s.id] = { count: 3, kg: 9, heaviest: 1 } as never;
  startRound();
  const c = new Creatures(), was = new Map<object, Seen>(), out: string[] = [];
  let hooked = 0, landed = 0;
  for (let i = 0; i < 60 * seconds && state.phase !== "over"; i++) {
    const h = state.hook, r = state.reel, tap = (): void => { input.justPressed = true; input.at = null; };
    if (state.phase === "aiming") { setPhase("waiting"); Object.assign(h, { x: 700, y: 420, targetX: 700, targetY: 420 }); }
    else if (state.phase === "waiting") { const f = state.fish[(i >> 9) & 7]; if (f && f.x > 420 && f.x < 1150) { h.targetX = f.x; h.targetY = f.y; } if (i % 90 === 0) tap(); }
    else if (state.phase === "biting") { if (i % 14 === 0) tap(); }
    else if (state.phase === "treasure") { if (i % 50 === 0) tap(); }
    else if (r) { const hold = r.marker + r.vel * 0.12 < r.zone && i % 3000 < 2400; if (hold && !input.pressed) tap(); input.pressed = hold; if (r.run && !r.run.turned && r.run.t > 0.45) input.swipe = -r.run.dir; }
    else input.pressed = false;
    const before = state.phase as string;
    update(DT); c.update(DT, 0, EYE_Y);
    if (before !== state.phase) { if (state.phase === "reeling") hooked++; if (state.banner?.landed && state.phase === "resolving") landed++; }
    const live = (c as unknown as { live: Live }).live, bodies = new Set<object>(live.values());
    for (const b of live.values()) {
      if (!b.model) continue;
      const m = b.model.mesh, near = EYE_Z / (EYE_Z - m.position.z), o = was.get(b), at = `${place} ${seed} frame ${i} ${b.model.id} ${before}>${state.phase}`;
      const now: Seen = { x: m.position.x * near, y: EYE_Y + (m.position.y - EYE_Y) * near, r: m.rotation.z, k: m.scale.x, fade: m.material.uniforms.uFade.value, id: b.model.id };
      const inView = Math.abs(now.x) < CONFIG.VW / 2 - 60 && now.fade > 0.3;
      if (!o) { if (i > 2 && inView) out.push(`${at}: appears`); }
      else {
        const moved = Math.hypot(now.x - o.x, now.y - o.y), long = Math.max(30, now.k, o.k);
        if (moved > Math.max(32, long * 0.25)) out.push(`${at}: moves ${moved.toFixed(0)}`);
        if (Math.abs(now.r - o.r) > 0.3) out.push(`${at}: tilts ${(now.r - o.r).toFixed(2)}`);
        if (o.id === now.id && Math.abs(now.k - o.k) > Math.max(14, long * 0.3)) out.push(`${at}: size ${o.k.toFixed(0)} to ${now.k.toFixed(0)}`);
        if (Math.abs(now.fade - o.fade) > 0.4) out.push(`${at}: fades`);
      }
      was.set(b, now);
    }
    for (const [b, o] of was) if (!bodies.has(b)) { was.delete(b); if (o.fade > 0.3 && Math.abs(o.x) < CONFIG.VW / 2 - 60) out.push(`${place} ${seed} frame ${i} ${o.id}: vanishes`); }
  }
  assert.ok(hooked >= 2 && landed >= 1, `${place}: only ${hooked} hooked, ${landed} landed`);
  return out;
}

for (const place of ["dock", "reef", "channel", "ice"] as const)
  test(`no creature ever jumps on the screen: ${place}`, () => { assert.deepEqual(jumps(place, 3, 80), []); });

test("only one creature takes the lure, though two reach it in the same instant", () => {
  initSeed(5); state.location = "dock"; startRound(); setPhase("waiting");
  const h = state.hook; Object.assign(h, { x: 700, y: 420, targetX: 700, targetY: 420 });
  const pair = SPECIES.filter((s) => s.location === "dock" && !s.junk && s.shape === "fish").slice(0, 2);
  const all = state.fish.length;
  let bites = 0;
  for (let n = 0; n < 60 && !bites; n++) {
    state.fish.forEach((f, i) => { if (i < 2) Object.assign(f, { species: pair[i], x: 700, y: 420, mood: "interested", interestT: 5, shyT: 0 }); else f.shyT = 9; });
    const two = state.fish.slice(0, 2); update(DT);
    if (h.fish) { bites++; assert.equal(two.filter((f) => state.fish.includes(f)).length, 1, "the other one is still there"); }
  }
  assert.equal(bites, 1); assert.ok(state.fish.length >= all - 1); assert.ok(spawnFish(true));
});
