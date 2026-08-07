import {
  CONFIG, SPECIES, PHANTOM, rollWeight, rollGoldenWeight, sizeFactor,
  RIPPLE_RING_COUNT, RIPPLE_GAP, RIPPLE_START_R, RIPPLE_LIFE
} from "./config";
import { state } from "./state";
import { rng, rand } from "./util";
import type { RoamingFish, PhantomFish, Particle } from "./types";

/* ------------------------------- SPAWN ---------------------------------- */

/* Weighted random pick from SPECIES, skipping anything Deep-Channel-locked
   until state.unlocks.channel is bought. Lives here (not util.ts) because it
   needs both SPECIES (config.ts) and live unlock state (state.ts) — util.ts
   stays a dependency-free leaf so it can seed the RNG before either of those
   modules runs its own top-level code. */
export function pickSpecies() {
  const pool = SPECIES.filter(s => !s.locked || state.unlocks.channel);
  let total = 0;
  for (const s of pool) total += s.rarity;
  let roll = rng() * total;
  for (const s of pool) { roll -= s.rarity; if (roll <= 0) return s; }
  return pool[0]!;
}

export function spawnFish(offscreen: boolean): RoamingFish {
  const s = pickSpecies();
  const golden = !s.junk && rng() < CONFIG.GOLDEN_CHANCE;
  const dir = rng() < 0.5 ? -1 : 1;
  const xMin = s.range[0] * CONFIG.VW, xMax = s.range[1] * CONFIG.VW;
  const x = offscreen ? (dir === 1 ? xMin - s.length - rand(20, 260)
                                   : xMax + s.length + rand(20, 260))
                      : rand(xMin, xMax);
  const y = rand(s.depth[0], s.depth[1]);
  const f: RoamingFish = {
    species: s,
    kg: golden ? rollGoldenWeight(s) : rollWeight(s),
    golden: golden,
    sizeT: 0,
    x: x, y: y,
    angle: dir === 1 ? 0 : Math.PI,   // heading, radians — fish turn, never snap
    dir: dir,                         // sign of cos(angle), kept for the art
    speed: s.speed * rand(0.82, 1.18),
    cruise: s.speed * rand(0.82, 1.18),
    burst: 0,                         // extra speed from a dart or a startle
    wanderX: x, wanderY: y,           // the point it is currently swimming toward
    wanderT: rand(0.5, 3),            // seconds until it picks a new one
    bodyPhase: rand(0, Math.PI * 2),  // travelling wave along the body
    finPhase: rand(0, Math.PI * 2),
    blink: rand(2, 7),                // seconds until the next eye blink
    blinkT: 0,
    jet: 0,                           // squid pulse-jet impulse
    mood: "roam",                     // roam | interested | spooked
    interestT: 0,
    spookT: 0,
    puff: 0,                          // pufferfish inflation, 0..1
    flinchT: 0,                       // seconds left of an exaggerated spook-flinch
    idleTicT: 0,                      // seconds left of a species idle personality tic
    idleSpin: 0                       // slow ambient rotation accumulator (e.g. jellies)
  };
  f.sizeT = sizeFactor(f);
  f.cruise *= 1 - 0.22 * f.sizeT;    // heavy things are not quick
  return f;
}

/* The rare, uncatchable "big one" — see PHANTOM in config.ts. Always enters
   from offscreen like a distant migrant, never rolls a weight (nothing ever
   weighs it), and carries its own lifetime so a missed one doesn't linger. */
export function spawnPhantom(): PhantomFish {
  const s = PHANTOM;
  const dir = rng() < 0.5 ? -1 : 1;
  const xMin = s.range[0] * CONFIG.VW, xMax = s.range[1] * CONFIG.VW;
  const x = dir === 1 ? xMin - s.length - rand(20, 260) : xMax + s.length + rand(20, 260);
  const y = rand(s.depth[0], s.depth[1]);
  return {
    species: s,
    phantom: true,
    phantomLife: CONFIG.PHANTOM_LIFETIME,
    sizeT: 0,
    x: x, y: y,
    angle: dir === 1 ? 0 : Math.PI,
    dir: dir,
    speed: s.speed,
    cruise: s.speed,
    burst: 0,
    wanderX: x, wanderY: y,
    wanderT: rand(0.5, 3),
    bodyPhase: rand(0, Math.PI * 2),
    finPhase: rand(0, Math.PI * 2),
    blink: rand(2, 7),
    blinkT: 0,
    jet: 0,
    mood: "roam",
    interestT: 0,
    spookT: 0,
    puff: 0,
    flinchT: 0,
    idleTicT: 0,
    idleSpin: 0
  };
}

export function stockLake(): void {
  state.fish.length = 0;
  for (let i = 0; i < CONFIG.FISH_COUNT; i++) state.fish.push(spawnFish(false));
}

export function addSplash(x: number, y: number, count: number, power: number): void {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: x, y: y, vx: rand(-power, power), vy: rand(-power * 1.4, -power * 0.3),
      life: rand(0.35, 0.8), max: 0.8, r: rand(2, 5), color: "#cfeeff"
    });
  }
}

export function addBubbles(x: number, y: number, count: number): void {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: x + rand(-14, 14), y: y, vx: rand(-8, 8), vy: rand(-70, -30),
      life: rand(0.5, 1.1), max: 1.1, r: rand(1.5, 4), color: "#bfe7ff", float: true
    } satisfies Particle);
  }
}

/* A few concentric rings, offset in starting radius so they read as one
   expanding ripple rather than a single ring — grown and faded by the `ring`
   branches in updateEffects() (update.ts) and drawEffects() (render-hud.ts).
   Called wherever addSplash() already fires at the water's surface. */
export function addRipple(x: number, y: number): void {
  for (let i = 0; i < RIPPLE_RING_COUNT; i++) {
    state.particles.push({
      x: x, y: y, vx: 0, vy: 0,
      life: RIPPLE_LIFE, max: RIPPLE_LIFE,
      r: RIPPLE_START_R + i * RIPPLE_GAP,
      color: "rgba(214, 241, 255, 0.85)",
      ring: true
    } satisfies Particle);
  }
}

export const addPopup = (x: number, y: number, text: string, color: string): void => {
  state.popups.push({ x, y, text, color, t: 0, life: 1.4 });
};
