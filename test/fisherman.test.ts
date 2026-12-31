import "./browser";
import test from "node:test";
import assert from "node:assert/strict";
import { Mesh, SkinnedMesh, Vector3 } from "three";
import type { Bone } from "three";
import { COATS, HATS } from "../src/outfits";
import { COAT_IDS, HAT_IDS, Man } from "../src/three/man";
import { Poser, wish } from "../src/three/man-pose";
import type { Moment } from "../src/three/man-pose";
import { CONFIG } from "../src/config";
import { rodShape, swing, swingRod } from "../src/rod";

const QUIET: Moment = { time: 0, phase: "waiting", strain: 0, heft: 0.5, winding: false, run: 0, leaping: false, power: 0, cast: 0, jig: false, end: null, since: 0, look: { x: 500, y: -200 } };
const man = new Man(), FPS = 60;

/** Plays a scene and hands every frame to `see`. The reel sits a little up the rod and under it, as in three/dock.ts. */
function play(seconds: number, at: (s: number) => Partial<Moment>, see: (s: number, p: Poser, off: { rod: number; reel: number }) => void): void {
  const po = new Poser(); Object.assign(swing, { s: 0, v: 0, tip: 0, tv: 0, from: -1 });
  for (let i = 0; i <= seconds * FPS; i++) {
    const s = i / FPS, m: Moment = { ...QUIET, ...at(s), time: 20 + s };
    swingRod(1 / FPS, m.phase === "aiming" && m.power > 0 ? 0.3 + 0.7 * m.power : 0, m.phase === "casting" ? m.cast * CONFIG.CAST_SECONDS : null); m.swing = swing.s; po.update(m);
    const [x, y, z] = po.hand(), q = rodShape(0), cx = q.cx - 196 - po.now.arch * 0.7 - x, cy = CONFIG.WATER_TOP - 34 - q.cy + po.now.arch - y, l = Math.hypot(cx, cy), dx = cx / l, dy = cy / l, reel = { x: x + dx * 12.5 + dy * 8.3, y: y + dy * 12.5 - dx * 8.3, z: 5.5 + po.now.hz, r: 5.1 };
    const pose = po.pose(m, { dx, dy }, reel); man.pose(pose);
    const r = pose.reelHand.at;
    see(s, po, { rod: Math.hypot(man.grip.x - x, man.grip.y - y, man.grip.z - z), reel: Math.hypot(man.wind.x - r[0], man.wind.y - r[1], man.wind.z - r[2]) });
  }
}
const fight = (heft: number, strain: number, more: Partial<Moment> = {}) => (s: number): Partial<Moment> => s < 0.5 ? { phase: "biting", heft } : { phase: "reeling", heft, strain, winding: true, ...more };

test("there is a model for every hat and coat, and each can be worn", () => {
  assert.deepEqual(HAT_IDS, HATS.map((h) => h.id)); assert.deepEqual(COAT_IDS, COATS.map((c) => c.id));
  let points = 0;
  for (let i = 0; i < 5; i++) { man.dress(HAT_IDS[i]!, COAT_IDS[i]!); points = 0; man.group.traverse((o) => { if (!(o instanceof Mesh)) return; const p = o.geometry.getAttribute("position"); points += p.count; for (const v of [...p.array, ...o.geometry.getAttribute("normal").array]) if (!Number.isFinite(v)) assert.fail("a broken number"); }); }
  assert.ok(points < 100000, "too heavy: " + points);
});

test("his hands stay on the rod and the reel, whatever happens", () => {
  const scenes: Record<string, (s: number) => Partial<Moment>> = {
    waiting: (s) => ({ jig: s % 1 < 0.2 }), cast: (s) => s < 1.5 ? { phase: "aiming", power: s / 1.5 } : { phase: "casting", power: 1, cast: Math.min(1, (s - 1.5) / CONFIG.CAST_SECONDS) },
    small: fight(0.05, 0.1), big: fight(1, 0.5), breaking: fight(1, 1), away: fight(0.8, 0.6, { run: 1 }), home: fight(0.8, 0.6, { run: -1 }), leap: fight(0.6, 0.4, { leaping: true })
  };
  for (const [name, at] of Object.entries(scenes)) play(6, at, (s, _, off) => { assert.ok(off.rod < 0.6, `${name} at ${s.toFixed(2)}: rod hand off by ${off.rod.toFixed(1)}`); assert.ok(off.reel < 2.5, `${name} at ${s.toFixed(2)}: reel hand off by ${off.reel.toFixed(1)}`); });
});

test("the heavier the fish and the tighter the line, the further he leans back", () => {
  const most = (heft: number, strain: number): number => { let l = -9; play(6, fight(heft, strain), (s, p) => { if (s > 2) l = Math.max(l, p.now.lean); }); return l; };
  const small = most(0.05, 0.1), mid = most(0.5, 0.4), big = most(1, 0.8);
  assert.ok(small + 0.08 < mid && mid + 0.08 < big, [small, mid, big].join());
});

test("nothing makes him jump: every change is eased", () => {
  let last: Record<string, number> | null = null;
  play(12, (s) => s < 1 ? { phase: "aiming", power: s } : s < 1 + CONFIG.CAST_SECONDS ? { phase: "casting", cast: (s - 1) / CONFIG.CAST_SECONDS } : s < 3 ? {} : s < 3.6 ? { phase: "biting" } : s < 8 ? { phase: "reeling", heft: 1, strain: (s - 3.6) / 4.4, winding: s % 1 < 0.7, run: s > 5 && s < 6 ? 1 : 0 } : { phase: "resolving", end: s % 2 < 9 ? "won" : null, since: s - 8 },
    (s, p) => { const n = { ...p.now }; if (last) { assert.ok(Math.abs(n.lean - last.lean!) < 0.055, "lean at " + s); assert.ok(Math.hypot(n.hx - last.hx!, n.hy - last.hy!) < 3, "hand at " + s); assert.ok(Math.abs(n.turn - last.turn!) < 0.08, "head at " + s); } last = n; });
});

test("he winds in, lets line run out, and keeps the reel still otherwise", () => {
  const turned = (at: Partial<Moment>): number => { const p = new Poser(); let a = 0; for (let i = 0; i <= 240; i++) { p.update({ ...QUIET, ...at, time: 5 + i / 60 }); if (i === 60) a = p.handle; } return p.handle - a; };
  assert.ok(turned({ phase: "reeling", winding: true }) < -10); assert.ok(turned({ phase: "reeling", run: 1 }) > 10);
  assert.equal(turned({}), 0); assert.ok(Math.abs(turned({ phase: "reeling" })) < 0.1);
});

test("he cheers a catch, hangs his head at a loss, and then sits as before", () => {
  const end = (e: Moment["end"], since: number) => wish({ ...QUIET, phase: "resolving", end: e, since }, 0), calm = wish({ ...QUIET, phase: "resolving" }, 0);
  assert.ok(end("won", 0.8).free > 0.9 && end("won", 0.8).fy > 90); assert.ok(end("lost", 1.6).nod < calm.nod - 0.2);
  for (const e of ["won", "lost", "odd"] as const) { const w = end(e, 4); for (const k of ["lean", "nod", "turn", "hy", "shrug"] as const) assert.ok(Math.abs(w[k] - calm[k]) < 0.02, e + " " + k); assert.ok(w.free < 0.02); }
});

test("his wrists stay nearly straight and his skins follow their bones without tearing", () => {
  const scenes: Record<string, (s: number) => Partial<Moment>> = {
    waiting: () => ({}), big: fight(1, 0.6), away: fight(0.8, 0.6, { run: 1 }), cast: (s) => s < 1.5 ? { phase: "aiming", power: s / 1.5 } : { phase: "casting", power: 1, cast: Math.min(1, (s - 1.5) / CONFIG.CAST_SECONDS) },
    won: (s) => ({ phase: "resolving", end: "won", since: s }), lost: (s) => ({ phase: "resolving", end: "lost", since: s })
  };
  const skins: SkinnedMesh[] = []; man.group.traverse((o) => { if (o instanceof SkinnedMesh) skins.push(o); });
  assert.equal(skins.length, 5);
  for (const m of skins) { const w = m.geometry.getAttribute("skinWeight"); for (let i = 0; i < w.count; i++) assert.ok(Math.abs(w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i) - 1) < 1e-5, "shares that do not add up"); }
  const a = new Vector3(), b = new Vector3(), up = new Vector3(), last = new Map<string, Vector3>();
  for (const [name, at] of Object.entries(scenes)) {
    last.clear();
    play(4, at, (s) => {
      man.group.updateMatrixWorld(true);
      skins.filter((m) => m.skeleton.bones.length === 2 && m.skeleton.boneInverses[1]!.elements[13] === 0).forEach((m, k) => {
        const [fore, hand] = m.skeleton.bones as [Bone, Bone], t = up.set(0, 1, 0).applyQuaternion(fore.quaternion).angleTo(b.set(0, 1, 0).applyQuaternion(hand.quaternion));
        assert.ok(t < 0.95, `${name} at ${s.toFixed(2)}: ${k ? "rod" : "reel"} wrist bent ${t.toFixed(2)}`);
        const now = new Vector3(0, 1, 0).applyQuaternion(hand.quaternion), was = last.get(m.uuid); if (was) assert.ok(was.angleTo(now) < 0.35, `${name} at ${s.toFixed(2)}: a hand spun round`); last.set(m.uuid, now);
      });
      if (Math.round(s * 60) % 30) return;
      // No edge of a skin is pulled out long.
      for (const m of skins) { const P = m.geometry.getAttribute("position"), I = m.geometry.index!; m.skeleton.update(); for (let i = 0; i < I.count; i += 33) { const p = I.getX(i), q = I.getX(i + 1), was = a.fromBufferAttribute(P, p).distanceTo(b.fromBufferAttribute(P, q)); m.getVertexPosition(p, a); m.getVertexPosition(q, b); assert.ok(a.distanceTo(b) < was * 1.6 + 0.6, `${name} at ${s.toFixed(2)}: a skin tore`); } }
    });
  }
});
