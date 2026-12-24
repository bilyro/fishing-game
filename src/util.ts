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

// Accepts either "#rrggbb" or this same module's own mixHex() output
// ("rgb(r,g,b)") — render-scene.ts's storm/reef/season tint mix-ins each
// re-mix an already-mixed sky/water stop (e.g. mixHex(mixHex(...), tint, ...)),
// so the first argument is not always a literal hex string. Shared by
// render-scene.ts (sky/water gradients) and state.ts (season tint), which
// previously each kept their own near-identical copy of this pair.
export function parseColor(c: string): [number, number, number] {
  if (c[0] === "#") {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }
  const m = c.match(/\d+/g)!;
  return [+m[0]!, +m[1]!, +m[2]!];
}

export function mixHex(hexA: string, hexB: string, t: number): string {
  const [ra, ga, ba] = parseColor(hexA);
  const [rb, gb, bb] = parseColor(hexB);
  return "rgb(" + Math.round(lerp(ra, rb, t)) + "," + Math.round(lerp(ga, gb, t)) + "," + Math.round(lerp(ba, bb, t)) + ")";
}
/** 0 to 1, easing in and out. */
export const smooth = (k: number): number => { const t = clamp(k, 0, 1); return t * t * (3 - 2 * t); };
