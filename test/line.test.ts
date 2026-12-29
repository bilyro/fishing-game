import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG } from "../src/config";
import { getRodTip, mouth } from "../src/rod";
import { setPhase, state } from "../src/state";
import { onLine, settleLine } from "../src/render-line";
import { spawnFish } from "../src/spawn";
import { startRound } from "../src/update";

const near = (a: { x: number; y: number }, b: { x: number; y: number }, by = 0.01): void => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < by, JSON.stringify([a, b]));

test("the line starts at the rod's tip and rests on the water while you wait", () => {
  startRound(); setPhase("waiting"); Object.assign(state.hook, { x: 900, targetX: 900, y: 430, targetY: 430, jigT: 0 }); state.time += 9; settleLine();
  near(onLine(1), getRodTip(state.rodBend)); assert.ok(Math.abs(onLine(0).x - 900) < 4);
  for (let i = 0; i <= 40; i++) assert.ok(onLine(i / 40).y <= CONFIG.WATER_TOP, "above the water");
});

test("it runs into the mouth of a hooked fish, and pulls straight as the strain grows", () => {
  startRound(); state.hook.fish = spawnFish(true); setPhase("reeling"); Object.assign(state.hook, { x: 800, y: 450 }); Object.assign(mouth, { x: 806, y: 441, on: true });
  const sag = (strain: number): number => {
    state.reel = { strain } as typeof state.reel; state.time += 9; settleLine();
    const a = onLine(0), m = onLine(0.5), b = onLine(1); near(a, mouth); near(b, getRodTip(state.rodBend)); return m.y - (a.y + b.y) / 2;
  };
  const loose = sag(0), tight = sag(0.34);
  assert.ok(loose > 15 && tight < loose * 0.7 && tight >= 0, `${loose} ${tight}`);
  mouth.on = false; settleLine(); near(onLine(0), state.hook);
  state.hook.fish = null; state.reel = null;
});
