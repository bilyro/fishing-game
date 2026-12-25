import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { FEATS, FEAT_UNSEEN_MAX, JUMPERS, MOVERS, RUNNERS, SPECIES, BOSSES, speciesById } from "../src/config";
import { state, setPhase } from "../src/state";
import { input } from "../src/input";
import { beatOf, planFeat } from "../src/feats";
import { FEAT_CARDS, trickOf } from "../src/tricks";
import { spawnFish } from "../src/spawn";
import { startRound, update } from "../src/update";
import { odds } from "./bot";
import type { Feat, Reel, Species } from "../src/types";

const sp = (id: string): Species => speciesById(id)! as Species;
const tick = (): void => update(1 / 60);
type Thumb = (m: Feat, r: Reel) => void;

/** Hooks one, brings it to its feat and plays it with `thumb`. Says how it ended. */
function play(id: string, thumb: Thumb, strain = 0.3): { ok: boolean; before: number; after: number; r: Reel } {
  state.guided = true; state.guide = null; state.location = sp(id).location; startRound();
  Object.assign(state.round, { bossAt: null, chestIn: null }); state.weather = "clear"; state.weatherT = 1e9;
  const f = spawnFish(true, sp(id));
  state.hook.fish = f; state.hook.x = 800; state.hook.y = state.hook.targetY = 450;
  state.bite.timer = 1; setPhase("biting"); input.justPressed = true; tick();
  const r = state.reel!; input.pressed = false; input.dx = input.dy = 0;
  if (r.boss) r.boss.runs = 1;
  r.progress = 0.55; r.strain = strain; state.hook.y = r.boss ? state.hook.y : 450 - 170 * 0.55; tick();
  const m = r.feat!; assert.ok(m, id + " starts");
  const held = m.kind !== "dark" && m.kind !== "fade", bars = [r.zone, r.marker];
  let was = [state.hook.x, state.hook.y], before = r.strain, after = 0;
  for (let i = 0; i < 60 * 9 && r.feat; i++) {
    if (m.doneT === null) { before = r.strain; thumb(m, r); } else { input.pressed = false; if (!held) follow(m, r); }
    r.progress = Math.min(r.progress, 0.7);                // a perfect thumb would land it first
    tick(); if (m.doneT !== null && !after) after = r.strain;
    if (held && r.feat) assert.deepEqual([r.zone, r.marker], bars, id + " bars hold still");
    assert.ok(Math.hypot(state.hook.x - was[0]!, state.hook.y - was[1]!) < 30, id + " moves smoothly"); was = [state.hook.x, state.hook.y];
  }
  assert.ok(!r.feat, id + " ends"); input.pressed = false; input.dx = input.dy = 0;
  for (let i = 0; i < 30; i++) { r.marker = r.zone; tick(); assert.ok(Math.hypot(state.hook.x - was[0]!, state.hook.y - was[1]!) < 30, id + " no jump after"); was = [state.hook.x, state.hook.y]; }
  assert.equal(r.featAt, undefined, "once only");
  return { ok: m.ok, before, after, r };
}
const hold: Thumb = () => { input.pressed = true; }, still: Thumb = () => { input.pressed = false; };
const follow: Thumb = (_, r) => { r.marker = r.zone; r.vel = 0; }, stray: Thumb = (_, r) => { r.marker = r.zone > 0.5 ? 0.02 : 0.98; r.vel = 0; };
const taps = (n: number): Thumb => (m) => { if (m.t > 0.3 && m.t - m.stepT > 0.25 && m.step < n) input.justPressed = true; };
const sides = (...d: number[]): Thumb => (m) => { if (m.t > 0.3 && m.t - m.stepT > 0.3 && d[m.step]) input.swipe = d[m.step]!; };
const back: Thumb = (m) => { if (m.t - m.stepT > 0.4) input.swipe = -m.dir; }, along: Thumb = (m) => { input.swipe = m.dir; };
const onBeat: Thumb = (m) => { if (Math.abs(beatOf(m)!.off) < 0.1 && beatOf(m)!.n > m.count) { input.justPressed = true; input.at = null; } };
const offBeat: Thumb = (m) => { if (Math.abs(beatOf(m)!.off) > 0.34) { input.justPressed = true; input.at = null; } }, mash: Thumb = () => { input.justPressed = true; input.at = null; };
const up: Thumb = (m) => { if (m.t - m.stepT > 0.4) input.swipeY = -1; };
const toLight: Thumb = (m) => { if (m.t - m.stepT > 0.5) input.swipe = m.dir; }, away: Thumb = (m) => { if (m.t - m.stepT > 0.5) input.swipe = -m.dir; };
const touchGhost = (lit: number): Thumb => (m) => { if (m.t - m.stepT > 0.5) { input.justPressed = true; input.at = { x: m.x + lit * m.dir * 130, y: m.y }; } };
const keysBack: Thumb = (m) => { input.dx = -m.dir; };

const ANSWERS: Record<string, { right: Thumb[]; wrong: Thumb[] }> = {
  sardine: { right: [taps(2)], wrong: [taps(1), hold] }, minnow: { right: [taps(2)], wrong: [still] }, frost_smelt: { right: [taps(2)], wrong: [still] },
  damsel: { right: [onBeat], wrong: [offBeat, still] }, moray: { right: [onBeat], wrong: [still, offBeat] },
  jelly: { right: [onBeat], wrong: [mash, offBeat] }, abyssal_leviathan: { right: [onBeat], wrong: [still, mash] },
  boxjelly: { right: [still], wrong: [hold] }, spotted_wolffish: { right: [taps(4)], wrong: [taps(3), hold] }, napoleon: { right: [taps(4)], wrong: [taps(3), still] },
  lantern_ghost: { right: [toLight, touchGhost(1), (m) => { input.dx = m.dir; }], wrong: [away, still, touchGhost(-1)] },
  tigershark: { right: [sides(1, -1, 1), sides(-1, 1, -1)], wrong: [sides(1, -1), sides(1, 1, 1)] }, reefshark: { right: [hold], wrong: [still] },
  greenland_shark: { right: [up, () => { input.dy = -1; }], wrong: [still, () => { input.swipeY = 1; }] },
  eel: { right: [still], wrong: [hold] },
  angler: { right: [follow], wrong: [stray] },
  hammer: { right: [back, keysBack], wrong: [along, still] },
  white: { right: [(m) => { if (m.t > 0.4) input.swipeY = -1; }, () => { input.dy = -1; }], wrong: [() => { input.swipeY = 1; }, still] },
  crystal_icefish: { right: [follow], wrong: [stray] },
  old_whiskers: { right: [sides(1, -1), sides(-1, 1)], wrong: [sides(1, 1), still] },
  big_bruno: { right: [hold], wrong: [still, (m) => { input.pressed = m.t % 0.6 < 0.5; }] },
  sea_serpent: { right: [still, (m) => { input.pressed = m.t < 0.7; }], wrong: [hold] },
  old_frostback: { right: [taps(3)], wrong: [taps(2), hold] }
};

test("whoever has one does nothing else, and the four giants all do", () => {
  assert.deepEqual(Object.keys(FEATS).sort(), Object.keys(ANSWERS).sort());
  for (const id of Object.keys(FEATS)) { assert.ok([...SPECIES, ...BOSSES].some((s) => s.id === id), id); assert.ok(!RUNNERS.includes(id) && !JUMPERS.includes(id) && !MOVERS[id], id); }
  assert.ok(BOSSES.every((b) => FEATS[b.id])); for (const s of SPECIES) assert.ok(s.junk || FEATS[s.id] || MOVERS[s.id] || JUMPERS.includes(s.id) || RUNNERS.includes(s.id), s.id + " does something");
  for (const id of FEAT_CARDS) assert.ok(trickOf({ id })!.answer);
  const r = {} as Reel; state.guide = { step: "reel", t: 0 }; planFeat(r, sp("eel")); assert.equal(r.featAt, undefined, "not in the guide"); state.guide = null;
});

test("the right answer helps, the wrong one or none tightens the line", () => {
  for (const [id, { right, wrong }] of Object.entries(ANSWERS)) {
    right.forEach((t, i) => { const p = play(id, t); assert.ok(p.ok, id + " right " + i); assert.ok(p.after < p.before || p.after === 0, id); });
    wrong.forEach((t, i) => { const p = play(id, t); assert.ok(!p.ok, id + " wrong " + i); assert.ok(p.after > 0.3, id); });
  }
});

test("missing one never comes near to snapping the line", () => {
  for (const [id, { wrong }] of Object.entries(ANSWERS)) {
    const p = play(id, wrong[0]!, 0.55); assert.ok(p.after <= FEAT_UNSEEN_MAX + 0.02, id + " " + p.after);
    const q = play(id, still, 0.8); assert.ok(q.after < 0.95, id + " already tight " + q.after); assert.equal(state.phase, "reeling", id);
  }
});

test("feats leave the odds much the same, answered or not", () => {
  const was = { ...FEATS };
  for (const id of Object.keys(was)) {
    const yes = odds(id, 100).win, no = odds(id, 100, 0, 200, false).win;
    delete FEATS[id]; const without = odds(id, 100).win; FEATS[id] = was[id];
    if (process.env.SHOW) console.log(id, "answered", yes, "missed", no, "none", without);
    assert.ok(yes >= without - 0.12 && yes - without < 0.2 && without - no < 0.2, [id, yes, no, without].join(" "));
  }
});
