import { CONFIG } from "../config";

/* ----------------------------- PROJECTION --------------------------------
   The game's rules live on a flat 1280x720 plane. In 3D that plane is z = 0,
   and an off-axis ("window") camera keeps it pinned to the 2D overlay: moving
   the eye shifts everything in front of and behind the plane, never the plane
   itself. That is what lets HUD markers and taps stay exact.
   World units are virtual pixels: x right, y up from the waterline, z toward
   the viewer.                                                              */

export const EYE_Z = 1100;
export const NEAR = 200;
export const FAR = 9000;
export const BED_Y = -470;

export const toWorldX = (vx: number): number => vx - CONFIG.VW / 2;
export const toWorldY = (vy: number): number => CONFIG.WATER_TOP - vy;

export interface ViewRect { left: number; right: number; top: number; bottom: number; }

/** The virtual-space rectangle the whole canvas shows. */
export function visibleRect(
  view: { scale: number; offX: number; offY: number }, width: number, height: number
): ViewRect {
  const left = -view.offX / view.scale, top = -view.offY / view.scale;
  return { left, top, right: left + width / view.scale, bottom: top + height / view.scale };
}

/** Near-plane frustum for an eye at (eyeX, eyeY, EYE_Z) looking straight at z = 0. */
export function frustumFor(rect: ViewRect, eyeX: number, eyeY: number): ViewRect {
  const k = NEAR / EYE_Z;
  return {
    left:   (toWorldX(rect.left)   - eyeX) * k,
    right:  (toWorldX(rect.right)  - eyeX) * k,
    top:    (toWorldY(rect.top)    - eyeY) * k,
    bottom: (toWorldY(rect.bottom) - eyeY) * k
  };
}

/** Slides a plane point to depth z along the eye's own ray, so it still shows
    at exactly the same place on screen. */
export function placeOnRay(
  x: number, y: number, z: number, eyeX: number, eyeY: number
): { x: number; y: number } {
  const k = (EYE_Z - z) / EYE_Z;
  return { x: eyeX + (x - eyeX) * k, y: eyeY + (y - eyeY) * k };
}

/** The furthest-back z at which a plane height y still clears `floorY`. */
export function backLimit(y: number, floorY: number, eyeY: number): number {
  if (y >= eyeY) return -Infinity;
  return EYE_Z * (1 - (floorY - eyeY) / (y - eyeY));
}
