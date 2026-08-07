/* ------------------------------- TYPES -----------------------------------
   Shared type definitions for the whole game. Nothing in this file has any
   runtime behavior — it exists purely so every module can describe the same
   shapes (CONFIG, SPECIES, the live GameState, saves, ...) instead of
   agreeing on them implicitly the way the old global-scope files did.
   ========================================================================= */

/* ------------------------------ CONFIG ---------------------------------- */

export interface Config {
  SEED: number;
  VW: number;
  VH: number;
  WATER_TOP: number;
  ROD_X: number;
  ROD_Y: number;
  ROUND_SECONDS: number;
  FISH_COUNT: number;
  DAY_SECONDS: number;

  CAST_MIN_X: number;
  CAST_MAX_X: number;
  CHARGE_SPEED: number;
  CAST_SECONDS: number;

  SINK_SPEED: number;
  DEPTH_SPEED: number;
  REEL_SPEED: number;
  DEFAULT_DEPTH: number;

  BITE_RADIUS: number;
  STRIKE_DISTANCE: number;
  INTEREST_DELAY: number;
  REACT_WINDOW: number;
  NIGHT_BITE_BONUS: number;

  JIG_RADIUS: number;
  JIG_COOLDOWN: number;
  JIG_SPOOK_CHANCE: number;
  SPOOK_SECONDS: number;

  PHANTOM_MIN_GAP: number;
  PHANTOM_MAX_GAP: number;
  PHANTOM_FLEE_RADIUS: number;
  PHANTOM_LIFETIME: number;

  REEL_LIFT: number;
  REEL_GRAVITY: number;
  REEL_DAMP: number;
  PROGRESS_RATE: number;
  STRAIN_RATE: number;
  STRAIN_RECOVER: number;

  COMBO_STEP: number;
  COMBO_MAX: number;
  CLEAN_CATCH_MULT: number;
  BANNER_SECONDS: number;
  MIN_TOUCH_PX: number;

  CHALLENGE_REWARD: number;

  CHANNEL_COST: number;

  HIDE_FISH: boolean;

  GOLDEN_CHANCE: number;
  GOLDEN_MULT: number;
}

/* ------------------------------ SPECIES ----------------------------------- */

export type CreatureShape =
  | "fish" | "jelly" | "crab" | "puffer" | "squid"
  | "shark" | "marlin" | "ray" | "angler" | "boot" | "can";

export type Trait = "none" | "pinch" | "inflate" | "ink" | "lunge" | "dark" | "glide" | "thrash";

export type Tier = "Easy" | "Fair" | "Tricky" | "Tough" | "Brutal" | "Monstrous" | "Abyssal";

export interface Species {
  id: string;
  name: string;
  shape: CreatureShape;
  rarity: number;
  weight: [number, number];
  ptsPerKg: number;
  length: number;
  color: string;
  accent: string;
  speed: number;
  depth: [number, number];
  range: [number, number];
  bitePower: number;
  zoneWidth: number;
  zoneSpeed: number;
  pull: number;
  grip: number;
  lungeEvery: number;
  trait: Trait;
  tier: Tier;
  junk: boolean;
  locked?: boolean;
  /** Typical points for a mid-weight example — computed once, right after
      the SPECIES array literal, by config.ts. Present on every entry by the
      time any other module can observe it. */
  points: number;
}

/* The Phantom is not a SPECIES entry (see config.ts) — it shares only the
   handful of fields drawCreature()/drawShadow() actually read. */
export interface PhantomSpecies {
  id: "phantom";
  shape: CreatureShape;
  length: number;
  color: string;
  accent: string;
  speed: number;
  range: [number, number];
  depth: [number, number];
}

export type AnySpecies = Species | PhantomSpecies;

/** Anything with a weight and a species, for the shared weight/points math
    (sizeFactor, pointsFor) — deliberately looser than Fish/RoamingFish so
    config.ts does not need to import the creature-instance types below. */
export interface Weighed {
  kg: number;
  species: Species;
}

/* ------------------------------ CREATURES --------------------------------- */

export type Mood = "roam" | "interested" | "spooked";

/** The subset of a live creature that drawCreature()/drawShadow() actually
    read. Real Fish instances satisfy this; several render call sites also
    build one-off objects just to reuse the same art (the reel panel, the
    catch banner, the title-screen roster, the logbook) and only ever fill in
    this much. */
export interface CreatureDrawable {
  x: number;
  y: number;
  dir: number;
  species: AnySpecies;
  angle?: number;
  sizeT?: number;
  bodyPhase?: number;
  /** Legacy fallback drawCreature() still checks for; nothing in the current
      codebase ever sets it, kept only because the read is still there. */
  wobblePhase?: number;
  finPhase?: number;
  puff?: number;
  golden?: boolean;
  blinkT?: number;
  jet?: number;
  phantom?: boolean;
  /** Idle personality tells, all optional here since one-off drawables (banner,
      reel panel, logbook, title roster) never set them — see FishBase, where a
      real swimming Fish always carries them, and config.ts's "IDLE PERSONALITY
      & REACTION TUNING" banner for what drives each one. */
  flinchT?: number;
  idleTicT?: number;
  idleSpin?: number;
}

interface FishBase extends CreatureDrawable {
  sizeT: number;
  angle: number;
  dir: number;
  speed: number;
  cruise: number;
  burst: number;
  wanderX: number;
  wanderY: number;
  wanderT: number;
  bodyPhase: number;
  finPhase: number;
  blink: number;
  blinkT: number;
  jet: number;
  mood: Mood;
  interestT: number;
  spookT: number;
  puff: number;
  flinchT: number;
  idleTicT: number;
  idleSpin: number;
}

/** A real, catchable creature swimming in the lake. */
export interface RoamingFish extends FishBase {
  species: Species;
  phantom?: false;
  kg: number;
  golden: boolean;
}

/** The rare, oversized, uncatchable shadow — see config.ts's PHANTOM. */
export interface PhantomFish extends FishBase {
  species: PhantomSpecies;
  phantom: true;
  phantomLife: number;
}

export type Fish = RoamingFish | PhantomFish;

/* -------------------------------- PHASE ------------------------------------ */

export type Phase =
  | "ready" | "aiming" | "casting" | "sinking" | "waiting"
  | "biting" | "reeling" | "resolving" | "paused" | "shop" | "over";

/* -------------------------------- INPUT ------------------------------------ */

export interface InputState {
  pressed: boolean;
  justPressed: boolean;
  justReleased: boolean;
  hitTitleShop: boolean;
  dx: number;
  dy: number;
  btn: number;
  px: number;
  py: number;
  stepX: number;
  stepY: number;
}

export interface Pad {
  x: number;
  y: number;
  s: number;
  gap: number;
  base: number;
}

export interface PadButton {
  id: string;
  dx: number;
  dy: number;
  cx: number;
  cy: number;
  glyph: string;
}

/* -------------------------------- AUDIO ------------------------------------ */

export interface AudioState {
  ctx: AudioContext | null;
  muted: boolean;
}

/* ------------------------------- GEAR/SKILLS ------------------------------- */

export type GearIcon =
  | "hook" | "line" | "reel" | "lure" | "nerve" | "bait"
  | "chum" | "trophy" | "grip" | "haul";

export interface Upgrade {
  id: string;
  name: string;
  icon: GearIcon;
  blurb: string;
  detail: (lv: number) => string;
}

export interface Skill {
  id: string;
  name: string;
  icon: GearIcon;
  blurb: string;
  detail: (lv: number) => string;
  help: string;
}

/* ---------------------------- LOGBOOK / STATS ------------------------------ */

export interface SpeciesRecord {
  count: number;
  heaviest: number;
  kg: number;
}

export interface Stats {
  rounds: number;
  catches: number;
  lost: number;
  junk: number;
  trophies: number;
  cleanCatches: number;
  totalKg: number;
  totalPoints: number;
  bestRound: number;
  bestCombo: number;
  heaviest: number;
  heaviestName: string;
  goldenCatches: number;
  bestCatchPoints: number;
  bestCatchName: string;
  longestFight: number;
  longestFightName: string;
  fastestClean: number;
  fastestCleanName: string;
  phantomsSpooked: number;
  challengesCompleted: number;
  species: Partial<Record<string, SpeciesRecord>>;
}

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  test: (s: Stats) => boolean;
}

/* ------------------------------- CHALLENGES -------------------------------- */

export interface SessionState {
  n: number;
  started: number;
  lastPlayed: number;
  rounds: number;
  catches: number;
  points: number;
  kg: number;
  heaviest: number;
  tierCatches: Partial<Record<string, number>>;
  speciesSeen: Partial<Record<string, boolean>>;
  challenges: SessionChallenge[];
}

export interface Challenge {
  id: string;
  text: string;
  target: number;
  test: (s: SessionState) => boolean;
}

export interface SessionChallenge extends Challenge {
  done: boolean;
}

/* ------------------------------- GAME STATE -------------------------------- */

export interface Hook {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  fromX: number;
  fish: RoamingFish | null;
  castT: number;
  jigT: number;
  cooldown: number;
}

export interface CastState {
  power: number;
  dir: 1 | -1;
}

export interface Reel {
  marker: number;
  vel: number;
  zone: number;
  /** Always ±1 in practice, but flipped with `*= -1` (creatureTrait's lunges,
      the reeling loop's random reversal), so it is typed loosely rather than
      as a `1 | -1` literal union that compound assignment cannot narrow. */
  zoneDir: number;
  zoneWidth: number;
  baseWidth: number;
  zoneSpeed: number;
  baseSpeed: number;
  pull: number;
  grip: number;
  progress: number;
  strain: number;
  inZoneT: number;
  lungeIn: number;
  lungeT: number;
  flash: number;
  neverStrained: boolean;
  fightTime: number;
}

export interface BiteState {
  timer: number;
}

export interface Banner {
  title: string;
  sub: string;
  species: AnySpecies | null;
  landed: boolean;
  t: number;
  kg?: number;
  golden?: boolean;
}

export interface CatchRecord {
  speciesId: string;
  name: string;
  points: number;
  landed: boolean;
  kg?: number;
}

export interface RoundState {
  timeLeft: number;
  score: number;
  catches: CatchRecord[];
  endPending: boolean;
  started: boolean;
  combo: number;
}

export interface SkillEffects {
  grip: number;
  saves: number;
  chumIn: number;
}

export interface ToastPayload {
  name: string;
  desc: string;
}

export interface UnlockQueueItem {
  a: ToastPayload;
  t: number;
  kind?: "challenge";
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  r: number;
  color: string;
  float?: boolean;
  /** Surface ripple ring (addRipple(), spawn.ts) instead of a drifting dot:
      stays put, grows `r` outward, and is stroked rather than filled — see
      the ring branches in updateEffects() (update.ts) and drawEffects()
      (render-hud.ts). */
  ring?: boolean;
}

export interface Popup {
  x: number;
  y: number;
  text: string;
  color: string;
  t: number;
  life: number;
}

export interface Pulse {
  x: number;
  y: number;
  t: number;
  big?: boolean;
}

export interface SceneryItem {
  key: string;
  plant: boolean;
  x: number;
  y: number;
  scale: number;
  alpha: number;
  sink: number;
  phase: number;
  bend: number;
  flip: boolean;
  depth: number;
}

export type LogTab = "creatures" | "achievements";

export interface GameState {
  phase: Phase;
  prevPhase: Phase;
  time: number;
  fish: Fish[];
  hook: Hook;
  cast: CastState;
  reel: Reel | null;
  bite: BiteState;
  banner: Banner | null;
  round: RoundState;
  skills: Partial<Record<string, number>>;
  /** Retired: skills are passive now; kept blank so old saves still parse. */
  skillUses: Partial<Record<string, number>>;
  effects: SkillEffects;
  skillFlash: Partial<Record<string, number>>;
  best: number;
  heaviest: number;
  heaviestName: string;
  coins: number;
  upgrades: Partial<Record<string, number>>;
  unlocks: { channel: boolean };
  earned: number;
  shopSel: number;
  newRecord: boolean;
  helpOpen: boolean;
  logOpen: boolean;
  logTab: LogTab;
  stats: Stats;
  achieved: Partial<Record<string, boolean>>;
  unlockQueue: UnlockQueueItem[];
  session: SessionState;
  particles: Particle[];
  popups: Popup[];
  pulses: Pulse[];
  ink: number;
  scenery: SceneryItem[];
  needsRotate: boolean;
  phantomIn: number;
  /** Seconds since the title screen last became visible — drives its
      one-time fade/drop-in. Reset to 0 by setPhase() whenever the phase
      becomes "ready"; see drawTitle(), render-panels.ts. */
  titleEnterT: number;
  /** Seconds since the game-over coin award last started animating — drives
      the coin-fly/count-up on the "Coins banked" line. Reset to 0 by
      setPhase() whenever the phase becomes "over"; see drawGameOver(),
      render.ts. */
  coinFlyT: number;
  /** Seconds since the combo multiplier last actually increased — drives its
      punch-scale pop. Reset to 0 in resolveCatch(), update.ts, whenever the
      multiplier ticks up; see drawHUD(), render-hud.ts. */
  comboPopT: number;
  /** Current camera-shake offset, in virtual px — set by a lunge in
      creatureTrait(), update.ts, and decayed every frame. Read only at the
      top of render(), render.ts, as a rendering-time translate; never affects
      any coordinate used for hit-testing or game logic. */
  shakeMag: number;
  /** Eased 0..1 rod-bend amount — see getRodTip() in render-scene.ts and
      updateRig() in update.ts. Persists across state.reel going null so the
      rod can relax back to its resting curve instead of snapping straight. */
  rodBend: number;
}

/* -------------------------------- SAVE DATA -------------------------------- */

export interface SaveData {
  version: number;
  best: number;
  coins: number;
  upgrades: Partial<Record<string, number>>;
  skills: Partial<Record<string, number>>;
  heaviest: number;
  heaviestName: string;
  stats: Stats;
  achieved: Partial<Record<string, boolean>>;
  sessions: number;
  lastPlayed: number;
  unlocks: { channel: boolean };
}

/* -------------------------------- SCENERY ---------------------------------- */

export interface SceneryArt {
  w: number;
  h: number;
  src: string;
  layers: [string, string][];
}

export interface AnglerArt {
  grid: number;
  clipX: number;
  clipY: number;
  body: string;
  head: string;
}

export interface View {
  scale: number;
  offX: number;
  offY: number;
}
