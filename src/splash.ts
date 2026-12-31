import { state } from "./state";
import { clamp } from "./util";

/* -------------------------------- WATER ----------------------------------
   A crown of water where something heavy goes in or comes out: a thin sheet
   that opens as it climbs, tears into fingers, and falls back as drops, with
   a last spout from the middle. render-splash.ts draws it.                 */

export interface Crown { x: number; at: number; size: number; seed: number }
export const crowns: Crown[] = [];
export const CROWN_SECONDS = 1.05;

/** `size` 1 is a good fish leaping. */
export function addCrown(x: number, size: number): void {
  while (crowns.length && (state.time - crowns[0]!.at > CROWN_SECONDS || state.time < crowns[0]!.at || crowns.length > 5)) crowns.shift();
  crowns.push({ x, at: state.time, size: clamp(size, 0.25, 2), seed: x * 0.37 + state.time * 3.1 });
}
