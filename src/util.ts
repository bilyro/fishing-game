/* ------------------------------- UTIL -----------------------------------
   Pure helpers with no dependency on any other module — the seeded RNG and
   basic numeric helpers everything else in the game builds on. `initSeed`
   is called once, by state.ts, before anything else in the module graph can
   possibly call rng()/rand() (the old script-order equivalent of util.js
   loading before state.js).                                                */

let _seed = 0;

export function initSeed(seed: number): void {
  _seed = (seed || (Date.now() % 2147483647)) >>> 0;
}

export function rng(): number {                    // seeded LCG — reproducible runs
  _seed = (_seed * 1664525 + 1013904223) >>> 0;
  return _seed / 4294967296;
}

export const rand = (a: number, b: number): number => a + rng() * (b - a);
export const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
