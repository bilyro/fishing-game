import {
  CONFIG, SPECIES, PHANTOM, rollWeight, rollGoldenWeight, sizeFactor,
  RIPPLE_RING_COUNT, RIPPLE_GAP, RIPPLE_START_R, RIPPLE_LIFE,
  SPARKLE_COLOR, SPARKLE_LIFE, SPARKLE_RISE_MIN, SPARKLE_RISE_MAX, SPARKLE_DRIFT,
  SEASON_TIER_MULT, DAY_NIGHT_TIER_MULT, JUNK_SPAWN_CHANCE
} from "./config";
import { state, currentSeason, isNight } from "./state";
import { currentBait } from "./gear";
import { MASTERED_LUCK, lookFor } from "./rares";
import { mastered } from "./mastery";
import { rng, rand } from "./util";
import type { Species, RoamingFish, PhantomFish, Particle } from "./types";

/* ------------------------------- SPAWN ---------------------------------- */

// Rolls a weighted pick from any pool whose entries carry an effective
// `rarity` — shared by both branches of pickSpecies() below (fix-channel-
// junk-dominance) so the "roll then walk the cumulative weight" logic
// exists in exactly one place.
function weightedPick<T extends { rarity: number }>(pool: T[]): T {
  let total = 0;
  for (const s of pool) total += s.rarity;
  let roll = rng() * total;
  for (const s of pool) {
    roll -= s.rarity;
    if (roll <= 0) return s;
  }
  return pool[0]!;
}

/* Picks either a junk catch or a real species, in that order.
   Junk: gated by JUNK_SPAWN_CHANCE[state.location] (fix-junk-fight-
   throughput), decided before any location/tier weighting runs and
   independent of season, day/night, or the Tackle Box bait pick. Junk
   used to share the same rarity-weighted pool as real species, but its
   fixed rarity (tuned against the Dock roster's scale) became
   disproportionately dominant against Reef's and especially Channel's much
   lower real rarities (fix-channel-junk-dominance fixed that — a flat
   10% base). A second mechanism then surfaced: junk's fast fight (pull)
   let it complete more catches per minute than a slow-fighting location's
   roster even at a flat spawn share, so JUNK_SPAWN_CHANCE now also scales
   that base down per location (see config.ts) rather than reading
   CONFIG.JUNK_CHANCE directly everywhere.
   Real species: drawn only from the currently-selected location's own
   roster — species are a strict partition across locations
   (add-location-tiers): each one belongs to exactly Dock, Reef, or Channel,
   never more than one, so picking a location narrows the pool to just its
   own tier band. Lives here (not util.ts) because it needs both SPECIES
   (config.ts) and live location state (state.ts) — util.ts stays a
   dependency-free leaf so it can seed the RNG before either of those
   modules runs its own top-level code.
   Each species' rarity is also scaled by the current Tackle Box pick's
   tierMult for that species' Tier (see BAITS, config.ts) — a missing tier
   entry multiplies by 1, i.e. no change from plain rarity-weighted pick.
   The current ambient season (see currentSeason(), state.ts) chains in the
   exact same way, one more small multiplier on top via SEASON_TIER_MULT
   (config.ts) — a gentle nudge, not a replacement for the bait pick.
   Day/night chains in the same way too, via DAY_NIGHT_TIER_MULT — a bigger
   swing than the season's, since night is meant to read as the deliberately
   harder/heavier/more-varied session rather than a subtle mood nudge. */
export function pickSpecies() {
  if (rng() < JUNK_SPAWN_CHANCE[state.location]) {
    return weightedPick(SPECIES.filter(s => s.junk));
  }
  const pool = SPECIES.filter(s => !s.junk && s.location === state.location);
  const bait = currentBait();
  const season = SEASON_TIER_MULT[currentSeason().name];
  const dayNightMult = DAY_NIGHT_TIER_MULT[isNight() ? "night" : "day"];
  const weighted = pool.map(s => ({
    s, rarity: s.rarity * (bait.tierMult[s.tier] ?? 1) * (season[s.tier] ?? 1) * (dayNightMult[s.tier] ?? 1)
  }));
  return weightedPick(weighted).s;
}

/* Rolls the direction, x, and y a freshly spawned fish enters at. When
   `offscreen` is false the fish can appear anywhere within its species'
   horizontal range (stockLake()'s initial fill only); every other spawn —
   including every phantom — swims in from beyond an edge of the screen. One
   that lives far out always comes from the open side, not from under the dock. */
function rollEntry(range: [number, number], depth: [number, number], length: number, offscreen: boolean): { dir: number; x: number; y: number } {
  const dir = rng() < 0.5 && !(offscreen && range[0] > 0.1) ? 1 : -1;
  const xMin = range[0] * CONFIG.VW, xMax = range[1] * CONFIG.VW;
  const x = offscreen ? (dir === 1 ? -length - rand(20, 140)
                                    : CONFIG.VW + length + rand(20, 140))
                       : rand(xMin, xMax);
  const y = rand(depth[0], depth[1]);
  return { dir, x, y };
}

// Every field spawnFish() and spawnPhantom() initialize identically —
// factored out so a new idle-animation field only needs adding once, not
// remembered in both places (a past source of silent phantom/real-fish
// drift risk, since a missed field here doesn't error, it just leaves the
// other spawn path with a stale default).
function makeFishBase(x: number, y: number, dir: number) {
  return {
    sizeT: 0,
    x: x, y: y,
    angle: dir === 1 ? 0 : Math.PI,   // heading, radians — fish turn, never snap
    dir: dir,                         // sign of cos(angle), kept for the art
    burst: 0,                         // extra speed from a dart or a startle
    wanderX: x, wanderY: y,           // the point it is currently swimming toward
    wanderT: rand(0.5, 3),            // seconds until it picks a new one
    bodyPhase: rand(0, Math.PI * 2),  // travelling wave along the body
    finPhase: rand(0, Math.PI * 2),
    blink: rand(2, 7),                // seconds until the next eye blink
    blinkT: 0,
    jet: 0,                           // squid pulse-jet impulse
    mood: "roam" as const,            // roam | interested | spooked
    interestT: 0,
    spookT: 0,
    shyT: 0,
    puff: 0,                          // pufferfish inflation, 0..1
    flinchT: 0,                       // seconds left of an exaggerated spook-flinch
    idleTicT: 0,                      // seconds left of a species idle personality tic
    idleSpin: 0                       // slow ambient rotation accumulator (e.g. jellies)
  };
}

export function spawnFish(offscreen: boolean, s: Species = pickSpecies()): RoamingFish {
  // The Gold Spinner multiplies the golden odds, a mastered place all of them.
  const look = s.junk ? null : lookFor(rng(), currentBait().goldMult ?? 1, mastered(s.location) ? MASTERED_LUCK : 1);
  const { dir, x, y } = rollEntry(s.range, s.depth, s.length, offscreen);
  const f: RoamingFish = {
    species: s,
    kg: look === "golden" ? rollGoldenWeight(s) : rollWeight(s),
    look,
    speed: s.speed * rand(0.82, 1.18),
    cruise: s.speed * rand(0.82, 1.18),
    ...makeFishBase(x, y, dir)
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
  const { dir, x, y } = rollEntry(s.range, s.depth, s.length, true);
  return {
    species: s,
    phantom: true,
    phantomLife: CONFIG.PHANTOM_LIFETIME,
    speed: s.speed,
    cruise: s.speed,
    ...makeFishBase(x, y, dir)
  };
}

/** Fills the lake, starting with `first` when a fish must be in it. */
export function stockLake(first: Species | null = null): void {
  state.fish.length = 0;
  if (first) state.fish.push(spawnFish(false, first));
  while (state.fish.length < CONFIG.FISH_COUNT) state.fish.push(spawnFish(false));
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
   Called wherever addSplash() already fires at the water's surface.
   `scale` (default 1, every existing call site) stretches the starting radii
   so resolveCatch() (update.ts) can make a heavy fish's ripple visibly wider
   without touching any other caller's behavior. */
export function addRipple(x: number, y: number, scale: number = 1): void {
  for (let i = 0; i < RIPPLE_RING_COUNT; i++) {
    state.particles.push({
      x: x, y: y, vx: 0, vy: 0,
      life: RIPPLE_LIFE, max: RIPPLE_LIFE,
      r: (RIPPLE_START_R + i * RIPPLE_GAP) * scale,
      color: "rgba(214, 241, 255, 0.85)",
      ring: true
    } satisfies Particle);
  }
}

/* Celebratory gold flecks for a golden catch — same shape as addBubbles()
   (rising, `float: true`) but brighter, slower to fade, and drifting instead
   of shooting straight up, so it reads as sparkle rather than another splash.
   Called only from resolveCatch() (update.ts) when the landed fish has a rare colour. */
export function addSparkle(x: number, y: number, count: number): void {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: x + rand(-16, 16), y: y + rand(-10, 10),
      vx: rand(-SPARKLE_DRIFT, SPARKLE_DRIFT), vy: rand(-SPARKLE_RISE_MAX, -SPARKLE_RISE_MIN),
      life: SPARKLE_LIFE, max: SPARKLE_LIFE, r: rand(1.5, 3.5), color: SPARKLE_COLOR, float: true
    } satisfies Particle);
  }
}

export const addPopup = (x: number, y: number, text: string, color: string): void => {
  state.popups.push({ x, y, text, color, t: 0, life: 1.4 });
};
