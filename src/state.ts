import { CONFIG, blankStats } from "./config";
import { initSeed, rand } from "./util";
import type { GameState, Phase } from "./types";

/* ------------------------------- STATE ---------------------------------- */
// One object holds everything. render() reads it and never writes it.
// setPhase() is the only function that assigns state.phase.

// Seeded before anything else in the module graph can call rng()/rand() —
// this state object's own `phantomIn` field below is the first such call.
initSeed(CONFIG.SEED);

export const PROMPTS: Record<Phase, string> = {
  ready:     "Press SPACE or tap to start fishing",
  aiming:    "HOLD to charge your cast — RELEASE to send it",
  casting:   "Casting…",
  sinking:   "Line is sinking…",
  waiting:   "◀ ▶ reel  ·  ▲ ▼ depth  ·  TAP to jig the lure and pull fish in",
  biting:    "STRIKE NOW!",
  reeling:   "HOLD to pull up, RELEASE to let out — keep the marker on your catch",
  resolving: "",
  paused:    "Paused — click back in to keep fishing",
  shop:      "◀ ▶ ▲ ▼ choose  ·  SPACE buys  ·  pick GO FISHING to start",
  over:      "SPACE / tap to see the shop"
};

export const state: GameState = {
  phase: "ready",
  prevPhase: "ready",
  time: 0,                       // seconds since boot, drives ambient animation
  fish: [],
  hook: {
    x: 640, y: CONFIG.WATER_TOP, targetX: 640, targetY: CONFIG.DEFAULT_DEPTH,
    fromX: CONFIG.ROD_X, fish: null, castT: 0, jigT: 0, cooldown: 0
  },
  cast: { power: 0, dir: 1 },
  reel: null,
  bite: { timer: 0 },
  banner: null,                  // { title, sub, species, landed, t }
  round: {
    timeLeft: CONFIG.ROUND_SECONDS, score: 0, catches: [],
    endPending: false, started: false, combo: 0
  },
  skills: {},                    // permanent levels, bought in the shop
  skillUses: {},                 // (retired: skills are passive; kept blank for old saves)
  effects: { grip: 0, saves: 0, chumIn: 0 },   // live passive-skill state
  skillFlash: {},                // id -> seconds of "just fired" highlight
  best: 0,
  heaviest: 0,
  heaviestName: "",
  coins: 0,
  upgrades: {},
  unlocks: { channel: false },   // one-time shop unlocks, e.g. the Deep Channel
  earned: 0,                     // coins banked by the round just finished
  shopSel: 0,
  newRecord: false,
  helpOpen: false,               // H overlay — freezes the round while it is up
  logOpen: false,                // L overlay — the logbook, also freezes the round
  logTab: "creatures",           // which logbook tab is showing — resets on every open
  stats: blankStats(),           // lifetime record of everything landed
  achieved: {},                  // achievement id -> true
  unlockQueue: [],               // achievements waiting to be toasted
  // This sitting: reset every time the page loads, counted against the lifetime
  // record so you can see what today added.
  session: {
    n: 1, started: Date.now(), lastPlayed: 0, rounds: 0, catches: 0, points: 0, kg: 0,
    heaviest: 0,          // heaviest single catch landed this session
    tierCatches: {},      // tier name -> count landed this session
    speciesSeen: {},      // species id -> true, landed this session
    challenges: []        // two picked at boot by pickSessionChallenges()
  },
  particles: [],
  popups: [],
  pulses: [],                    // jig rings
  ink: 0,                        // screen-darkening from a squid, 0..1
  scenery: [],                   // lakebed plants and rocks, placed once at boot
  needsRotate: false,            // portrait: the game is unplayable, ask for a turn
  phantomIn: rand(CONFIG.PHANTOM_MIN_GAP, CONFIG.PHANTOM_MAX_GAP),  // seconds to the next Phantom
  titleEnterT: 0,                 // plays the title's fade/drop-in once, right from boot
  coinFlyT: 999,                  // high so no fly/count-up renders before the first game-over
  comboPopT: 999,                 // high so the combo readout renders flat until the first pop
  shakeMag: 0,                    // camera-shake offset, virtual px — decays every frame
  rodBend: 0                      // eased 0..1 rod-bend amount, see update.ts's updateRig()
};

export function setPhase(next: Phase): void {
  if (state.phase === next) return;
  state.prevPhase = state.phase;
  state.phase = next;
  if (next === "ready") state.titleEnterT = 0;   // replay the entrance each time it reappears
  if (next === "over") state.coinFlyT = 0;       // start the coin fly/count-up for this screen
}

export const comboMult = (): number => Math.min(CONFIG.COMBO_MAX, 1 + state.round.combo * CONFIG.COMBO_STEP);

// 0..1 fraction of a full day/night cycle, independent of round/phase — drifts
// across rounds rather than resetting with each one.
export const dayFrac = (): number => (state.time / CONFIG.DAY_SECONDS) % 1;

// Matches the darkest stretch of the drawSky()/drawWater() gradient (see
// render-scene.ts's dayNight() curve) — dusk sits at dayFrac 0 and 0.5, full
// night at 0.75, so this band is centred on 0.75.
export const isNight = (): boolean => { const t = dayFrac(); return t > 0.55 && t < 0.95; };
