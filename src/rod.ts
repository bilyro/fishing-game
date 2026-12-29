import { CONFIG, ROD_BEND_MAX_ANGLE, ROD_BEND_STRETCH } from "./config";

/* --------------------------------- ROD -----------------------------------
   Where the rod tip is, in virtual units. The 3D rod and the 2D line both
   read this, so they can never come apart.                                 */

/** The rod curve's control point. It sits near the grip and never moves. */
export const ROD_CTRL = { x: 255, y: CONFIG.ROD_Y - 46 };

/** Tip position and the direction the line leaves in, for a bend of 0..1. At 0
    the tip is exactly CONFIG.ROD_X/ROD_Y, which is where the cast begins. */
export function getRodTip(bend: number): { x: number; y: number; dirX: number; dirY: number } {
  const baseX = CONFIG.ROD_X - ROD_CTRL.x, baseY = CONFIG.ROD_Y - ROD_CTRL.y;
  const angle = bend * ROD_BEND_MAX_ANGLE, c = Math.cos(angle), s = Math.sin(angle);
  const rx = baseX * c - baseY * s, ry = baseX * s + baseY * c;
  const len = Math.hypot(rx, ry) || 1, stretch = 1 + bend * ROD_BEND_STRETCH;
  return { x: ROD_CTRL.x + rx * stretch, y: ROD_CTRL.y + ry * stretch, dirX: rx / len, dirY: ry / len };
}

/** The lure's ring, where the line is tied, is this far above the lure's own position. */
export const LURE_RING = 16;
/** Where that ring hangs between casts: the bait stays just clear of the water. */
export const LURE_HANG = CONFIG.WATER_TOP - 54;

/** The float's middle, and how far it leans: it rocks on the water and ducks at a bite. */
export const floatPose = (t: number, biting: boolean): { y: number; tilt: number } =>
  ({ y: CONFIG.WATER_TOP - 8 + (biting ? Math.sin(t * 30) * 6 : Math.sin(t * 2.2) * 2), tilt: biting ? Math.sin(t * 21) * 0.35 : Math.sin(t * 1.6) * 0.12 });
/** How far its top and its foot are from its middle. */
export const FLOAT_TOP = 19.5, FLOAT_FOOT = 9.5;

/** Where the mouth of the hooked creature is on screen this frame. three/creatures.ts sets it; `on` is false when it has none. */
export const mouth = { x: 0, y: 0, on: false };
/** The line along the rod: off the reel, then every ring up to the tip. three/dock.ts sets it. */
export const rodLine: { x: number; y: number }[] = [];
