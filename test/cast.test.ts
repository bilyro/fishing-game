import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG } from "../src/config";
import { input } from "../src/input";
import { onLine, settleLine } from "../src/render-line";
import { LURE_RING, flying, getRodTip, swing } from "../src/rod";
import { state } from "../src/state";
import { startRound, update } from "../src/update";
import { lerp } from "../src/util";

const TAU = Math.PI * 2;
const turn = (a: number, b: number): number => Math.abs(((a - b + Math.PI) % TAU + TAU) % TAU - Math.PI);

/** Charges the meter for `hold` seconds, lets go, and hands every frame to `see` until the lure is down. */
function cast(hold: number, fps: number, see: (t: number) => void = () => {}): { power: number; took: number } {
  startRound(); state.guide = null; state.round.chestIn = state.round.bossAt = null; Object.assign(swing, { s: 0, v: 0, tip: 0, tv: 0, from: -1, hold: 0, hv: 0 });
  const dt = 1 / fps, step = (t: number): void => { state.fish.length = 0; update(dt); settleLine(); see(t); };
  for (let i = 0; i < fps; i++) step(-9);
  input.pressed = true;
  for (let i = 0; i < hold * fps; i++) step(-1);
  input.pressed = false; input.justReleased = true;
  const power = state.cast.power; let took = 0;
  step(0); assert.equal(state.phase, "casting");
  while (state.phase === "casting" && took < 5) step(took += dt);
  const landed = state.hook.x; for (let i = 0; i < fps; i++) step(took);
  assert.ok(Math.abs(landed - lerp(CONFIG.CAST_MIN_X, CONFIG.CAST_MAX_X, power)) < 0.01, "lands where the ring was: " + landed);
  return { power, took };
}

test("a cast lands on its mark, takes the same time however far it goes, and no number breaks", () => {
  for (const fps of [20, 60, 120]) for (const hold of [0.1, 0.4, 0.8]) {
    const { took } = cast(hold, fps, () => {
      for (const v of [swing.s, swing.tip, state.hook.x, state.hook.y, ...[0, 0.3, 0.7, 1].flatMap((k) => Object.values(onLine(k)))]) if (!Number.isFinite(v)) assert.fail("a broken number at " + fps);
      if (flying.on && !(Number.isFinite(flying.tilt) && Number.isFinite(flying.x + flying.y))) assert.fail("a broken float at " + fps);
    });
    assert.ok(Math.abs(took - CONFIG.CAST_SECONDS) < 2 / fps + 0.01, String(took));
  }
});

test("he draws the rod back further for a longer cast, whips it over, and is back at rest after", () => {
  const back = (hold: number): number => { let top = 0; cast(hold, 60, (t) => { if (t < 0) top = Math.max(top, swing.s); }); return top; };
  const short = back(0.15), long = back(0.8); assert.ok(short > 0.1 && long > short + 0.25, [short, long].join());
  for (let i = 0; i < 120; i++) { state.fish.length = 0; update(1 / 60); }
  const tip = getRodTip(0); assert.ok(Math.hypot(tip.x - CONFIG.ROD_X, tip.y - CONFIG.ROD_Y) < 0.5, JSON.stringify(tip));
});

test("the lure hangs from the tip until he lets go, and nothing jumps from one frame to the next", () => {
  for (const hold of [0.15, 0.8]) {
    let last: { x: number; y: number; tip: { x: number; y: number }; tilt: number | null } | null = null;
    cast(hold, 60, (t) => {
      const h = state.hook, tip = getRodTip(0), at = `${hold} at ${t.toFixed(2)}`;
      assert.ok(Math.hypot(onLine(1).x - tip.x, onLine(1).y - tip.y) < 0.01, "the line has left the tip, " + at);
      if ((state.phase === "aiming" && t > -9) || (state.phase === "casting" && !flying.on)) assert.ok(Math.hypot(h.x - tip.x, h.y - LURE_RING - tip.y) < 34, "the lure has left the rod, " + at);
      const now = { x: h.x, y: h.y, tip, tilt: flying.on ? flying.tilt : null };
      if (last) {
        assert.ok(Math.hypot(now.x - last.x, now.y - last.y) < 40, `the lure jumped ${Math.hypot(now.x - last.x, now.y - last.y).toFixed(0)}, ${at}`);
        assert.ok(Math.hypot(tip.x - last.tip.x, tip.y - last.tip.y) < 48, `the tip jumped ${Math.hypot(tip.x - last.tip.x, tip.y - last.tip.y).toFixed(0)}, ${at}`);
        if (now.tilt !== null && last.tilt !== null) assert.ok(turn(now.tilt, last.tilt) < 0.5, "the float spun, " + at);
      }
      last = now;
    });
  }
});
