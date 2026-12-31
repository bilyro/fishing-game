import { CONFIG, ROD_BEND_MAX_ANGLE, ROD_BEND_STRETCH } from "./config";
import { clamp, lerp } from "./util";

/* --------------------------------- ROD -----------------------------------
   Where the rod tip is, in virtual units. The 3D rod and the 2D line both
   read this, so they can never come apart.                                 */

/** The rod curve's control point at rest. It sits near the grip. */
export const ROD_CTRL = { x: 255, y: CONFIG.ROD_Y - 46 };

/** Where his rod hand rests, and where it is with the rod drawn right back over his shoulder. */
const GRIP = { x: 214.5, y: 161.5 }, GRIP_BACK = { x: 207, y: 141 };
const BACK = 2.2;                       // which way the rod points then: radians up from straight ahead

/** The rod in a cast. `s` is how far it is drawn back, 0 to 1; its tip swings after it, `late` or past it, as it bends. */
export const swing = { s: 0, v: 0, tip: 0, tv: 0, from: -1, hold: 0, hv: 0, trail: [] as { x: number; y: number }[] };
/** Seconds of a cast: the rod comes over in WHIP, and lets the lure go at RELEASE. */
export const WHIP = 0.2, RELEASE = 0.125;
/** He stops the rod here, pointing out and up after the lure, and lowers it as the lure comes down. */
const STOP = 0.3;
const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Moves the rod on. `back` is how far he wants it drawn back; `cast` the seconds since he let fly, or null. */
export function swingRod(dt: number, back: number, cast: number | null): void {
  if (dt <= 0) return;
  const w = swing, was = getRodTip(0);
  if (cast !== null && cast < WHIP) {
    // Over and forward, faster and faster. A short cast draws back a little first.
    if (w.from < 0) w.from = w.s;
    const x = clamp((cast + dt) / WHIP, 0, 1), s = w.from + (STOP - w.from) * x ** 1.7 + (1 - w.from) * 0.5 * Math.sin(Math.PI * Math.min(1, x * 1.2)) ** 2 * (1 - x);
    w.v = (s - w.s) / dt; w.s = s;
  } else { w.from = -1; const f = back > 0 ? 11 : 9, want = cast !== null ? STOP * (1 - smooth(0.42, 0.72, cast)) : back; w.v += (f * f * (want - w.s) - 2 * f * w.v) * dt; w.s += w.v * dt; if (cast !== null && cast < WHIP + 0.02) w.v = 0; }
  // The tip is on a spring, and so is the lure under it.
  for (let left = dt; left > 1e-6; left -= 1 / 240) { const h = Math.min(left, 1 / 240); w.tv += (19 * 19 * (w.s - w.tip) - 2 * 0.2 * 19 * w.tv) * h; w.tip += w.tv * h; }
  const now = getRodTip(0), push = clamp((now.x - was.x) / dt, -900, 900);
  w.hv += (-70 * w.hold - 5 * w.hv - push * 0.10) * dt; w.hold = clamp(w.hold + w.hv * dt, -1.5, 1.5);
  if (cast !== null && cast < WHIP * 1.3) w.trail.push({ x: now.x, y: now.y }); else w.trail.shift();
  if (w.trail.length > 9) w.trail.shift();
}

/** The rod's curve past his hand: the point it bends round, and its tip. `bend` is a fight's pull, 0 to 1. At rest
    the tip is exactly CONFIG.ROD_X/ROD_Y. */
export function rodShape(bend: number): { cx: number; cy: number; x: number; y: number } {
  const baseX = CONFIG.ROD_X - ROD_CTRL.x, baseY = CONFIG.ROD_Y - ROD_CTRL.y;
  const angle = bend * ROD_BEND_MAX_ANGLE, c = Math.cos(angle), n = Math.sin(angle), stretch = 1 + bend * ROD_BEND_STRETCH;
  const x = (baseX * c - baseY * n) * stretch, y = (baseX * n + baseY * c) * stretch, { s, tip } = swing, late = clamp((tip - s) * 1.6, -0.62, 0.95);
  if (Math.abs(s) < 1e-4 && Math.abs(late) < 1e-4) return { cx: ROD_CTRL.x, cy: ROD_CTRL.y, x: ROD_CTRL.x + x, y: ROD_CTRL.y + y };
  const k = clamp(s, 0, 1), hx = lerp(GRIP.x, GRIP_BACK.x, k), hy = lerp(GRIP.y, GRIP_BACK.y, k), up = Math.atan2(GRIP.y - ROD_CTRL.y, ROD_CTRL.x - GRIP.x), a = up + (BACK - up) * s, straight = smooth(0, 0.4, s);
  const near = lerp(Math.hypot(ROD_CTRL.x - GRIP.x, ROD_CTRL.y - GRIP.y), 49, straight), far = lerp(Math.hypot(x, y), 52, straight), b = lerp(Math.atan2(-y, x), a, straight) + late, cx = hx + Math.cos(a) * near, cy = hy - Math.sin(a) * near;
  return { cx, cy, x: cx + Math.cos(b) * far, y: cy - Math.sin(b) * far };
}
/** Where the rod's tip is, for a fight's bend of 0..1. */
export const getRodTip = (bend: number): { x: number; y: number } => { const { x, y } = rodShape(bend); return { x, y }; };

/** The lure's ring, where the line is tied, is this far above the lure's own position. */
export const LURE_RING = 16;
/** Where that ring hangs between casts: the bait stays just clear of the water. */
export const LURE_HANG = CONFIG.WATER_TOP - 54;

/** Where the lure's ring hangs from the tip right now: close under it at rest, on a longer line as the rod goes back, swinging. */
export function hangPoint(): { x: number; y: number } {
  const t = getRodTip(0), l = LURE_HANG - CONFIG.ROD_Y + 24 * clamp(swing.s, 0, 1), a = swing.hold * smooth(0, 0.15, Math.abs(swing.s) + Math.abs(swing.hold) * 0.3);
  return { x: t.x + Math.sin(a) * l, y: t.y + Math.cos(a) * l };
}

/** The lure in the air: where it is `u` of the way (0 to 1) from (x, y) to where it lands, the lure's own position. */
export function flight(x: number, y: number, to: number, u: number): { x: number; y: number } {
  const high = 22 + 0.045 * (to - x);
  return { x: x + (to - x) * (1 - Math.max(0, 1 - u) ** 1.15), y: y + (CONFIG.WATER_TOP - y) * u ** 1.8 - high * 4 * u * (1 - u) };
}
/** Where a cast leaves the rod, near enough to show it before he lets go. */
export const LAUNCH = { x: 212, y: 84 };
/** The float as it flies behind the lure: its middle, its lean, and how much of it shows. `on` is false when it is not in the air. */
export const flying = { on: false, x: 0, y: 0, tilt: 0, size: 0, u: 0, fromX: 0, fromY: 0 };
const FLOAT_BACK = 27;
/** Sets the float for a lure at (x, y) heading along (vx, vy). */
export function flyFloat(x: number, y: number, vx: number, vy: number, u: number): void {
  const down = smooth(0.78, 1, u), l = Math.hypot(vx, vy) || 1, dx = vx / l * (1 - down), dy = lerp(vy / l, 1, down), m = Math.hypot(dx, dy) || 1, out = smooth(8, 75, x - flying.fromX), back = lerp(FLOAT_BACK * out, -8, down);
  flying.on = true; flying.u = u; flying.size = out; flying.x = x - dx / m * back; flying.y = y - LURE_RING - dy / m * back; flying.tilt = Math.atan2(dx, dy);
}

/** The float's middle, and how far it leans: it rocks on the water and ducks at a bite. */
export const floatPose = (t: number, biting: boolean): { y: number; tilt: number } =>
  ({ y: CONFIG.WATER_TOP - 8 + (biting ? Math.sin(t * 30) * 6 : Math.sin(t * 2.2) * 2), tilt: biting ? Math.sin(t * 21) * 0.35 : Math.sin(t * 1.6) * 0.12 });
/** How far its top and its foot are from its middle. */
export const FLOAT_TOP = 19.5, FLOAT_FOOT = 9.5;

/** Where the mouth of the hooked creature is on screen this frame. three/creatures.ts sets it; `on` is false when it has none. */
export const mouth = { x: 0, y: 0, on: false };
/** The line along the rod: off the reel, then every ring up to the tip. three/dock.ts sets it; `hid` where he is in front of it. */
export const rodLine: { x: number; y: number; hid?: boolean }[] = [];
