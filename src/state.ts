import { HATS, COATS } from "./outfits";
import {
  CONFIG, BAITS, blankStats,
  SEASON_SPRING_TINT, SEASON_SUMMER_TINT, SEASON_AUTUMN_TINT, SEASON_WINTER_TINT,
  LOCATIONS
} from "./config";
import { initSeed, rand, mixHex } from "./util";
import type { GameState, Phase, HudScale, SeasonName, Location, LogTab } from "./types";

// The only three steps the HUD text-scale setting may take — state.settings.hudScale
// is restricted to this list everywhere it's set (the settings overlay's pill
// row, screen-menus.ts) or validated (loadSave(), storage.ts), so render code
// never has to guard against an arbitrary multiplier.
export const HUD_SCALE_STEPS: HudScale[] = [0.85, 1, 1.2];

/* ------------------------------- STATE ---------------------------------- */
// One object holds everything. render() reads it and never writes it.
// setPhase() is the only function that assigns state.phase.

// Seeded before anything else in the module graph can call rng()/rand() —
// this state object's own `phantomIn` field below is the first such call.
initSeed(CONFIG.SEED);

export const state: GameState = {
  phase: "ready",
  prevPhase: "ready",
  time: 0,                       // seconds since boot, drives ambient animation
  fish: [],
  hook: {
    x: 640, y: CONFIG.WATER_TOP, targetX: 640, targetY: CONFIG.DEFAULT_DEPTH,
    fish: null, castT: 0, jigT: 0, cooldown: 0, stillT: 0, quietT: 0, teased: 0
  },
  cast: { power: 0, dir: 1 },
  reel: null,
  bite: { timer: 0 },
  banner: null,                  // { title, sub, species, landed, t }
  round: {
    timeLeft: CONFIG.ROUND_SECONDS, score: 0, catches: [], before: {},
    endPending: false, started: false, combo: 0,
    bonus: 0, wanted: null, chestIn: null, chest: null,
    bossAt: null, bossLeft: 0
  },
  skills: {},                    // permanent levels, bought in the shop
  skillUses: {},                 // (retired: skills are passive; kept blank for old saves)
  effects: { grip: 0, saves: 0, chumIn: 0 },   // live passive-skill state
  best: 0,
  heaviest: 0,
  heaviestName: "",
  coins: 0,
  upgrades: {},
  unlocks: { reef: false, channel: false, ice: false },   // the places paid for
  baitId: BAITS[0]!.id,          // Tackle Box pick, session-only — starts neutral
  earned: 0,                     // coins banked by the round just finished
  shopTab: "gear",
  newRecord: false,
  logOpen: false,                // L overlay — the logbook, also freezes the round
  logTab: "creatures",           // which logbook tab is showing — resets on every open
  logPage: 0,
  stats: blankStats(),           // lifetime record of everything landed
  achieved: {},                  // achievement id -> true
  unlockQueue: [],               // achievements waiting to be toasted
  // This sitting: reset every time the page loads, counted against the lifetime
  // record so you can see what today added.
  session: {
    n: 1, started: Date.now(), lastPlayed: 0, rounds: 0, catches: 0, points: 0, kg: 0,
    heaviest: 0,          // heaviest single catch landed this session
    tierCatches: {},      // tier name -> count landed this session
    speciesSeen: {},      // species id -> count landed this session
    bestAt: {},           // best score of a round in each place this session
    challenges: []        // two for this place, set by visitGoals()
  },
  particles: [],
  popups: [],
  pulses: [],                    // jig rings
  ink: 0,                        // screen-darkening from a squid, 0..1
  needsRotate: false,            // portrait: the game is unplayable, ask for a turn
  phantomIn: rand(CONFIG.PHANTOM_MIN_GAP, CONFIG.PHANTOM_MAX_GAP),  // seconds to the next Phantom
  weather: "clear",               // flipped clear/storm by tickWeather(), update.ts
  weatherT: rand(CONFIG.STORM_MIN_GAP, CONFIG.STORM_MAX_GAP),  // seconds to the next weather flip
  rainAlpha: 0,                   // eased 0..1 storm-visual intensity, see tickWeather()
  titleEnterT: 0,                 // plays the title's fade/drop-in once, right from boot
  coinFlyT: 999,                  // high so no fly/count-up renders before the first game-over
  comboPopT: 999,                 // high so the combo readout renders flat until the first pop
  shakeMag: 0,                    // camera-shake offset, virtual px — decays every frame
  rodBend: 0,                     // eased 0..1 rod-bend amount, see update.ts's updateRig()
  location: "dock",               // fishing spot pick, session-only — starts on the default lake
  // (nextLocation() below cycles this through only what state.unlocks allows)
  fishingMode: "auto",            // day/night pick, session-only — see dayFrac() below
  settings: { colorblind: false, reduceShake: false, hudScale: 1, muteMusic: false, noVibration: false },  // accessibility/audio prefs, persisted — see types.ts
  rodCosmetic: "classic",         // selected rod/line color, persisted — see ROD_COSMETICS, config.ts
  wardrobe: { owned: {}, hat: HATS[0]!.id, coat: COATS[0]!.id },
  pets: { owned: {}, out: "" },
  daily: { day: "", got: 0, done: false },
  trophies: {},
  guided: true,                   // boot.ts puts the saved answer here; a new player's is false
  guide: null,
  goalsT: 0,
  treasure: null,
  settingsOpen: false             // ⚙ SETTINGS overlay — session-only, never persisted, see types.ts
};

export function setPhase(next: Phase): void {
  if (state.phase === next) return;
  state.prevPhase = state.phase;
  state.phase = next;
  if (next === "ready") state.titleEnterT = 0;   // replay the entrance each time it reappears
  if (next === "over") state.coinFlyT = 0;       // start the coin fly/count-up for this screen
}

/** True while a round is under way: the phases that can be paused. */
export const inRound = (): boolean =>
  !["ready", "shop", "over", "paused", "treasure"].includes(state.phase);
/** True from the first cast until the round is over, held or not. */
export const roundOn = (): boolean => inRound() || state.phase === "paused" || state.phase === "treasure";
/** True while a new fish is being shown, full screen. */
/** A catch is on its way up, or a line is breaking: no card yet, and the clock waits. */
export const hauling = (): boolean => state.phase === "resolving" && (state.banner?.t ?? 0) < 0;
export const revealing = (): boolean => state.phase === "resolving" && !!state.banner?.reveal;
/** False while a message would cover the fish being fought. Messages wait until it is true. */
export const toastFits = (): boolean => !revealing() && state.phase !== "biting" && state.phase !== "reeling" && state.phase !== "paused" && state.phase !== "over";
/** True while a menu, not the lure, takes the input. */
export const menuOpen = (): boolean => state.logOpen || state.settingsOpen || !inRound();

export function openLog(tab: LogTab): void { state.logOpen = true; state.logTab = tab; state.logPage = 0; }

export const comboMult = (): number => Math.min(CONFIG.COMBO_MAX, 1 + state.round.combo * CONFIG.COMBO_STEP);

// 0..1 fraction of a full day/night cycle, independent of round/phase — drifts
// across rounds rather than resetting with each one, unless the player has
// pinned state.fishingMode away from "auto" (title-screen toggle) — then this
// returns a fixed reading instead, so every consumer (isNight() and
// dayNight()'s lighting curve below, plus the NIGHT_BITE_BONUS check in
// gear.ts) stays consistent with the chosen mode for the whole session.
// state.time itself keeps advancing either way — the season/weather clocks
// read it independently and must keep drifting regardless of fishingMode.
export const dayFrac = (): number => {
  if (state.fishingMode === "day") return 0.25;   // dayNight() peak daylight
  if (state.fishingMode === "night") return 0.75; // dayNight() peak night, center of isNight()'s band
  return (state.time / CONFIG.DAY_SECONDS) % 1;
};

// Matches the darkest stretch of the sky and water colours (see
// palette.ts's dayNight() curve) — dusk sits at dayFrac 0 and 0.5, full
// night at 0.75, so this band is centred on 0.75.
export const isNight = (): boolean => { const t = dayFrac(); return t > 0.55 && t < 0.95; };

// The three fishing locations, in title-screen toggle order — add-location-tiers.
// Dock is always unlocked; the others require the matching one-time shop
// purchase (state.unlocks). Species themselves are strictly partitioned across
// these three by pickSpecies() (spawn.ts), so which one is selected controls
// what can turn up, not just an optional bonus layered on top.
export const isLocationUnlocked = (loc: Location): boolean =>
  loc === "dock" || state.unlocks[loc];

// Cycles the title-screen location toggle through only the locations the
// player has actually bought — Dock is always reachable; the others need
// their unlock. Wraps around; returns the current location unchanged if
// nothing else is unlocked yet (a harmless no-op click).
export function nextLocation(): Location {
  let i = LOCATIONS.indexOf(state.location);
  for (let k = 0; k < LOCATIONS.length; k++) {
    i = (i + 1) % LOCATIONS.length;
    if (isLocationUnlocked(LOCATIONS[i]!)) return LOCATIONS[i]!;
  }
  return state.location;
}

// Independent of dayFrac()/isNight() above — a separate on/off band flipped by
// tickWeather() (update.ts) rather than drifting off state.time on its own.
export const isStorm = (): boolean => state.weather === "storm";

/* ------------------------------- SEASONS --------------------------------- */
// A third ambient cycle, independent of both dayFrac()/isNight() above and
// isStorm()'s storm band — much longer than either (CONFIG.SEASON_SECONDS),
// and continuous/cyclic rather than on/off: it never snaps between seasons,
// only ever crossfades. Nothing here is stored on GameState — like dayFrac(),
// it's a pure function of state.time, so there is nothing to save and nothing
// that can ever desync from it.

// The four seasons the cycle blends between, in order — spring starts at
// seasonFrac() 0, then each gets an even quarter. Tint colors are CONFIG's,
// same "all the tuning lives in one place" idea as SKY_DAY/SKY_DUSK/SKY_NIGHT
// (render-scene.ts) being colors while dayNight() is just the math.
const SEASON_ORDER: { name: SeasonName; tint: string }[] = [
  { name: "spring", tint: SEASON_SPRING_TINT },
  { name: "summer", tint: SEASON_SUMMER_TINT },
  { name: "autumn", tint: SEASON_AUTUMN_TINT },
  { name: "winter", tint: SEASON_WINTER_TINT }
];

// 0..1 fraction of a full season cycle — the exact same shape as dayFrac()
// above, just off a much longer period, so it drifts continuously across
// rounds and sittings rather than resetting or ever standing still.
export const seasonFrac = (): number => (state.time / CONFIG.SEASON_SECONDS) % 1;

// Maps seasonFrac() onto the 4-season order above and smoothly blends toward
// whichever season comes next, so there is never a hard cut at a quarter
// boundary — only a slow crossfade, the same continuous idea dayNight() (see
// render-scene.ts) already uses for dawn/dusk. `t` is 0..1 progress through
// the current season (0 = just began, nearing 1 = about to fully become the
// next one) — exposed in case a caller wants it beyond the tint itself.
export function currentSeason(): { name: SeasonName; tint: string; waterTint: string; t: number } {
  const frac = seasonFrac();
  // Non-negative modulo: even if state.time (and thus frac) ever ends up
  // negative, this keeps idx in [0, 3] instead of indexing SEASON_ORDER
  // out of bounds (frac's sign is otherwise preserved by JS's % operator).
  const safeFrac = ((frac % 1) + 1) % 1;
  const idx = Math.floor(safeFrac * 4) % 4;
  const t = (safeFrac * 4) % 1;
  const cur = SEASON_ORDER[idx]!;
  const next = SEASON_ORDER[(idx + 1) % 4]!;
  const tint = mixHex(cur.tint, next.tint, t);
  // One blended tint serves both sky and water — subtle enough (mixed in at
  // CONFIG.SEASON_TINT_MIX by render-scene.ts) that a single mood color reads
  // fine in both, the same way STORM_TINT is one color used across the sky.
  return { name: cur.name, tint, waterTint: tint, t };
}
