"use strict";

/* ------------------------------- UTIL ----------------------------------- */

let _seed = (CONFIG.SEED || (Date.now() % 2147483647)) >>> 0;
function rng() {                                   // seeded LCG — reproducible runs
  _seed = (_seed * 1664525 + 1013904223) >>> 0;
  return _seed / 4294967296;
}
const rand  = (a, b) => a + rng() * (b - a);
const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
const lerp  = (a, b, t) => a + (b - a) * t;

function pickSpecies() {
  const pool = SPECIES.filter(s => !s.locked || state.unlocks.channel);
  let total = 0;
  for (const s of pool) total += s.rarity;
  let roll = rng() * total;
  for (const s of pool) { roll -= s.rarity; if (roll <= 0) return s; }
  return pool[0];
}
