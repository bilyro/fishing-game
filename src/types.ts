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
  SEASON_SECONDS: number;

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
  INTEREST_DELAY: number; APPROACH: number; APPROACH_MIN: number; CURIOUS_SECONDS: number; CURIOUS_RADIUS: number; TEASE_BITE: number;
  REACT_WINDOW: number;
  NIGHT_BITE_BONUS: number;

  JIG_RADIUS: number;
  JIG_COOLDOWN: number;
  JIG_SPOOK_CHANCE: number;
  SHY_SECONDS: number;
  STILL_SECONDS: number;
  STILL_NOTICE: number;
  SPOOK_SECONDS: number;

  PHANTOM_MIN_GAP: number;
  PHANTOM_MAX_GAP: number;
  PHANTOM_FLEE_RADIUS: number;
  PHANTOM_LIFETIME: number;

  STORM_MIN_GAP: number;
  STORM_MAX_GAP: number;
  STORM_MIN_DURATION: number;
  STORM_MAX_DURATION: number;
  STORM_BITE_BONUS: number;
  STORM_FIGHT_MULT: number;
  STORM_FADE_RATE: number;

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
  HAUL_SECONDS: number;
  SNAP_SECONDS: number;
  BANNER_TAP: number;
  MIN_TOUCH_PX: number;

  GOALS_SECONDS: number;
  GOALS_NEWS_SECONDS: number;

  CHANNEL_COST: number;
  ICE_COST: number;
  REEF_COST: number;

  HIDE_FISH: boolean;


  JUNK_CHANCE: number;
}

/* ------------------------------ SPECIES ----------------------------------- */

export type CreatureShape =
  | "fish" | "jelly" | "crab" | "puffer" | "squid"
  | "shark" | "marlin" | "ray" | "angler" | "boot" | "can";

export type Trait = "none" | "pinch" | "inflate" | "ink" | "lunge" | "dark" | "glide" | "thrash";

export type Tier = "Easy" | "Fair" | "Tricky" | "Tough" | "Brutal" | "Monstrous" | "Abyssal";

/** The three fishing locations, in title-screen toggle order — declared once
    here (matching SeasonName/Weather/HudScale/Tier's pattern above) instead
    of being independently inlined as the same literal union in state.ts,
    config.ts and render-scene.ts. */
export type Location = "dock" | "reef" | "channel" | "ice";
/** The places that have been paid for; the Dock is free. */
export type Unlocks = Record<Exclude<Location, "dock">, boolean>;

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
  /** Which location this species belongs to — a strict partition, not an
      additive filter: every species (including junk) is reachable from
      exactly one location, and pickSpecies() (spawn.ts) only draws from
      the currently-selected one. Junk species (`boot`, `can`) still carry
      a tag for type uniformity, but pickSpecies() ignores it for them —
      junk is a wasted-cast punishment, not a catch to gate by location. */
  location: Location;
  /** Typical points for a mid-weight example — computed once, right after
      the SPECIES array literal, by config.ts. Present on every entry by the
      time any other module can observe it. */
  points: number;
}

/* The Phantom is not a SPECIES entry (see config.ts) — it shares only the
   handful of fields the creature models actually read. */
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

/** The subset of a live creature that the creature drawing code actually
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
  /** How fast it goes now and usually; missing for one on the line. */
  speed?: number;
  cruise?: number;
  bodyPhase?: number;
  /** Legacy fallback drawCreature() still checks for; nothing in the current
      codebase ever sets it, kept only because the read is still there. */
  wobblePhase?: number;
  finPhase?: number;
  puff?: number;
  look?: Look | null;
  blinkT?: number;
  jet?: number;
  phantom?: boolean;
  /** Idle personality tells, all optional here since one-off drawables (banner,
      reel panel, logbook, title roster) never set them — see FishBase, where a
      real swimming Fish always carries them, and config.ts's "IDLE PERSONALITY
      & REACTION TUNING" banner for what drives each one. */
  flinchT?: number;
  /** Seconds left of coming about, while it hardly moves. */
  turnT?: number;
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
  /** Seconds it goes on ignoring the lure, after looking and leaving. */
  shyT: number;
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
  look: Look | null;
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
  | "biting" | "reeling" | "resolving" | "paused" | "shop" | "over"
  | "treasure";

/* -------------------------------- WEATHER ----------------------------------- */
// Independent of the day/night cycle (see state.ts's dayFrac()/isNight()) — an
// occasional storm band that raises the bite chance but fights back harder.

export type Weather = "clear" | "storm";

/* -------------------------------- SEASON ------------------------------------ */
// Independent of both the day/night cycle above and the storm system — a much
// slower cycle (state.ts's seasonFrac()/currentSeason()) that retints the sky
// and water and gently nudges spawn weights. Purely a function of state.time,
// so nothing here is ever stored on GameState.

export type SeasonName = "spring" | "summer" | "autumn" | "winter";

/* -------------------------------- INPUT ------------------------------------ */

export interface InputState {
  pressed: boolean;
  justPressed: boolean;
  justReleased: boolean;
  dx: number;
  dy: number;
  /** A sideways swipe of the pressing finger this frame, -1 or 1. */
  swipe: number;
  /** The same, upwards (-1) or down (1). */
  swipeY: number;
  /** Where the last press landed, in lake units; null for a key. */
  at: { x: number; y: number } | null;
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
}

/* ----------------------------- TACKLE BOX ---------------------------------- */

/** A per-round bait flavor, freely picked in the shop (state.baitId) — a
    different, orthogonal idea from the leveled "bait" GEAR upgrade above
    (Live Bait): this is never leveled and never bought, just chosen fresh
    each round. `tierMult` multiplies a species' spawn weight in
    pickSpecies() (spawn.ts) by its Tier; an omitted tier reads as 1 (no
    change). `goldMult`, if present, multiplies the golden odds (rares.ts) in
    spawnFish() (spawn.ts) instead of touching tier weighting. */
export interface Bait {
  id: string;
  name: string;
  /** What hangs on the hook: a picture from art/tackle.ts. */
  picture: string;
  /** Short effect summary shown on the chip, matching the terse style of
      Upgrade's `blurb` (e.g. "favors Tough+", "no effect"). */
  tag: string;
  blurb: string;
  tierMult: Partial<Record<Tier, number>>;
  goldMult?: number;
}

/* ---------------------------- LOGBOOK / STATS ------------------------------ */

export interface SpeciesRecord {
  count: number;
  heaviest: number;
  kg: number;
  /** Fights lost to it since the last one landed: each makes the next a little easier. */
  missed?: number;
  /** How many were landed in each rare colour. */
  looks?: Partial<Record<Look, number>>;
}

/** A rare colour (rares.ts). */
export type Look = "golden" | "albino" | "midnight" | "rainbow";
/** The long goals each place has (mastery.ts). */
export type PlaceGoalId = "find" | "many" | "gold" | "rare" | "score" | "giant";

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
  /** Best score of a round in each place. */
  bestAt: Partial<Record<Location, number>>;
  /** Place goals paid for, as "reef-find". */
  placeGoals: Partial<Record<string, boolean>>;
  species: Partial<Record<string, SpeciesRecord>>;
}

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  test: (s: Stats) => boolean;
  /** How far along it is, as [have, need], for those that count something. */
  goal?: (s: Stats) => [number, number];
}

/** A cosmetic-only rod/line color pair, unlocked by landing a specific
    achievement — no mechanical effect, just a visible trophy for something
    the logbook already only shows as a checkmark. See config.ts's
    ROD_COSMETICS and currentRodCosmetic(), and state.rodCosmetic below. */
export interface RodCosmetic {
  id: string;
  /** The Achievement.id (above) that must be unlocked (state.achieved[id])
      to select this cosmetic, or null for the always-available default. */
  achievementId: string | null;
  name: string;
  rodColor: string;
  lineColor: string;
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
  /** How many of each landed this visit. */
  speciesSeen: Partial<Record<string, number>>;
  /** Best score of a round in each place, this visit. */
  bestAt: Partial<Record<Location, number>>;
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
  /** Coins it pays. */
  pays: number;
}

/* ------------------------------- GAME STATE -------------------------------- */

export interface Hook {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  fish: RoamingFish | null;
  castT: number;
  jigT: number;
  cooldown: number;
  /** Seconds since the lure last moved. */
  stillT: number;
  /** Seconds it has been worked with nobody interested, and how many turned away since the last bite. */
  quietT: number;
  teased: number;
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
  /** How far reeled in it will next run across the lake, and the run under way (runs.ts). */
  runsAt?: number[];
  run?: { t: number; dir: number; fromX: number; toX: number; turned: boolean } | null;
  /** The same for its one leap (jumps.ts). */
  jumpAt?: number;
  jump?: Jump | null;
  /** Its one move (moves.ts), the same way. */
  moveAt?: number;
  move?: Move | null;
  /** Its own feat (feats.ts), the same way. */
  featAt?: number;
  feat?: Feat | null;
  /** After either: the lure eases back to its depth, with no strain for a moment. */
  settle?: boolean;
  grace?: number;
  /** Set for a giant: runs made, seconds left of the run and rest, and its
      own zone speed, width and place on the lake. See bosses.ts. */
  boss?: { runs: number; t: number; speed: number; width: number; x: number };
}

export interface BiteState {
  timer: number;
}

/** A leap out of the water: which way it goes, where it began and comes up, and what the thumb did. */
export interface Jump { t: number; dir: number; fromX: number; fromY: number; upX: number; held: boolean; calm: boolean; }

/** A crab, ray, squid or puffer doing its own thing: where it goes, the taps or seconds held, and whether it was answered. */
export interface Move { kind: "crab" | "ray" | "squid" | "puffer"; t: number; fromX: number; fromY: number; toX: number; toY: number; count: number; ok: boolean; }

export type FeatKind = "spark" | "dark" | "shake" | "dive" | "fade" | "mud" | "gulp" | "wave" | "freeze"
  | "wriggle" | "hole" | "pulse" | "sting" | "chew" | "ghost" | "snap" | "roll" | "circle" | "sleep" | "charge";
/** A feat under way: when the last swipe or tap counted and how many have, the way it pulls,
    seconds held or on the mark (or the last beat used up), how and when it ended, and where the lure was and how tight the line. */
export interface Feat { kind: FeatKind; t: number; stepT: number; step: number; dir: number; count: number; ok: boolean; doneT: number | null; x: number; y: number; fromX: number; fromY: number; strain: number; }

export interface Banner {
  title: string;
  sub: string;
  species: AnySpecies | null;
  landed: boolean;
  /** Seconds since the card came up. Below 0 the catch is still being hauled in, or the line is breaking. */
  t: number;
  /** Seconds it stays up, when not the usual time. */
  stay?: number;
  kg?: number;
  look?: Look | null;
  points?: number;
  /** The combo multiplier these points were paid at. */
  mult?: number;
  clean?: boolean;
  /** Extra coins paid because this was the wanted fish. */
  wanted?: number;
  /** The first of its kind, or the heaviest yet. */
  news?: "new" | "biggest";
  /** The first of its kind in this rare colour. */
  newLook?: boolean;
  /** The size medal it newly won, 1 to 3 (medals.ts). */
  medal?: number;
  /** Shown as a new fish, full screen, with the clock held (render-reveal.ts). */
  reveal?: boolean;
  /** A giant: the coins it paid, and whether it is a new trophy. */
  boss?: { prize: number; record: boolean };
}

export interface CatchRecord {
  speciesId: string;
  name: string;
  points: number;
  landed: boolean;
  kg?: number;
}

/** The fish that pays extra this round. */
export interface Wanted { id: string; reward: number; done: boolean; }

/** Three closed chests: what is in each, which was picked, and seconds since that changed. */
export interface Treasure { prizes: number[]; pick: number | null; t: number; }

/** What the fisherman owns and wears: see outfits.ts. */
export interface Wardrobe { owned: Partial<Record<string, boolean>>; hat: string; coat: string; }

/** What lives on the dock beside the fisherman: see pets.ts. `out` is "" when none is. */
export interface Pets { owned: Partial<Record<string, boolean>>; out: string; }

/** Today's goal: see daily.ts. `day` is the player's own date, as 2026-12-24. */
export interface Daily { day: string; got: number; done: boolean; }

/** The guided first round: see guide.ts. */
export interface Guide { step: string; t: number; }

export interface RoundState {
  timeLeft: number;
  score: number;
  catches: CatchRecord[];
  endPending: boolean;
  started: boolean;
  combo: number;
  /** The logbook as the round began, to tell what is new. */
  before: Partial<Record<string, SpeciesRecord>>;
  /** Coins from chests and the wanted fish, on top of the score. */
  bonus: number;
  wanted: Wanted | null;
  chestIn: number | null;
  chest: { x: number; t: number } | null;
  /** When the giant swims in, in seconds from the start, and how long it has left. */
  bossAt: number | null;
  bossLeft: number;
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
  size?: number;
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

export type LogTab = "creatures" | "tank" | "goals" | "achievements" | "howto";
export type ShopTab = "gear" | "skills" | "bait" | "places" | "clothes" | "pets";

/* ---------------------------- ACCESSIBILITY -------------------------------- */
// A player-facing preferences bundle, distinct from baitId/location above:
// those are session-only round/game-flavor picks, but accessibility
// preferences are exactly the kind of thing worth remembering across visits — see
// SaveData.settings, storage.ts, below. hudScale is restricted to three known
// steps (see state.ts's HUD_SCALE_STEPS) rather than any number, so a corrupted
// or hand-edited save can never hand render code a wild multiplier.
export type HudScale = 0.85 | 1 | 1.2;

export interface Settings {
  /** Swaps TIER_COLOR for TIER_COLOR_CB (render-scene.ts's tierColor()) and the
      reel panel's strain/zone colors (drawFight(), render-hud.ts) for a
      blue/orange-leaning pair that does not rely on red-vs-green alone. */
  colorblind: boolean;
  /** Scales state.shakeMag down at its render-time read site (render.ts) rather
      than touching where it's set (update.ts) or decayed — see shakeMag's own
      doc comment on GameState below. */
  reduceShake: boolean;
  /** Multiplies the size of the words and numbers in the HUD, render-hud.ts.
      One of HUD_SCALE_STEPS, state.ts. */
  hudScale: HudScale;
  /** Silences only the ambient background music (the drone/blips started by
      audio.ts's startAmbience()) — read by scheduleMutePoll()/scheduleBlip()
      alongside audio.muted, the "M"-key master mute. Sound effects (tone()
      and every sfx* function built on it) are gated by audio.muted only and
      stay audible when this is on. */
  muteMusic: boolean;
  /** No buzzing: see haptics.ts. */
  noVibration: boolean;
}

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
  best: number;
  heaviest: number;
  heaviestName: string;
  coins: number;
  upgrades: Partial<Record<string, number>>;
  unlocks: Unlocks;
  /** Current Tackle Box pick (see Bait, above) — session-only, never saved,
      defaults to BAITS[0]'s (neutral) id. Set on the
      shop's Bait tab; read by currentBait(), gear.ts. */
  baitId: string;
  earned: number;
  /** Which page of the shop is showing. */
  shopTab: ShopTab;
  newRecord: boolean;
  logOpen: boolean;
  logTab: LogTab;
  /** Page within the logbook tab, from 0. */
  logPage: number;
  stats: Stats;
  achieved: Partial<Record<string, boolean>>;
  unlockQueue: UnlockQueueItem[];
  session: SessionState;
  particles: Particle[];
  popups: Popup[];
  pulses: Pulse[];
  ink: number;
  needsRotate: boolean;
  phantomIn: number;
  /** "clear" | "storm" — flipped by tickWeather(), update.ts, whenever
      weatherT counts down to 0. See state.ts's isStorm(). */
  weather: Weather;
  /** Seconds remaining in the current weather state (clear or storm), counted
      down in tickWeather(), update.ts, then re-rolled from whichever
      CONFIG.STORM_* range matches the state just entered — same countdown/
      re-roll shape as phantomIn above, but for a persistent on/off flag
      rather than a one-shot spawn. */
  weatherT: number;
  /** Eased 0..1 storm-visual intensity, chased toward isStorm() ? 1 : 0 in
      tickWeather(), update.ts — same "ease toward a target, never snap"
      pattern as rodBend below. Drives drawRain()'s fade and the sky/water
      darkening tie-in in render-scene.ts. */
  rainAlpha: number;
  /** Seconds since the title screen last became visible — drives its
      one-time fade/drop-in. Reset to 0 by setPhase() whenever the phase
      becomes "ready"; see drawTitle(), screen-menus.ts. */
  titleEnterT: number;
  /** Seconds since the game-over coin award last started animating — drives
      the coin-fly/count-up on the "Coins banked" line. Reset to 0 by
      setPhase() whenever the phase becomes "over"; see drawRoundOver(),
      screen-menus.ts. */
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
  /** Eased 0..1 rod-bend amount — see getRodTip() in rod.ts and
      updateRig() in update.ts. Persists across state.reel going null so the
      rod can relax back to its resting curve instead of snapping straight. */
  rodBend: number;
  /** Which fishing spot is selected — session-only, never saved, same pattern
      as baitId above. Defaults to "dock" (free, the starting location).
      "reef", "channel" and "ice" require the matching state.unlocks flag to have
      been bought in the shop first — see nextLocation() below, which the
      title-screen button cycles through, skipping anything not
      yet unlocked. Read by pickSpecies() (spawn.ts) — species are now a
      strict partition across locations, not an additive filter — and by
      palette.ts for the water tint. Switching
      it only takes effect the next time the lake is (re)stocked — see
      stockLake(), spawn.ts, called from startRound(), update.ts. */
  location: Location;
  /** Day/night pick — session-only, never saved, same pattern as location
      above. "auto" (default) leaves dayFrac() drifting off state.time as it
      always has; "day"/"night" pin dayFrac() to a fixed reading for the
      whole session (see dayFrac(), state.ts), keeping lighting, the
      NIGHT_BITE_BONUS bite check (gear.ts), and DAY_NIGHT_TIER_MULT spawn
      weighting (spawn.ts) all consistent with the chosen mode. Toggled on
      the title screen, cycling auto → day → night → auto. */
  fishingMode: "auto" | "day" | "night";
  /** Accessibility preferences — persisted (see SaveData.settings below),
      unlike baitId/location above. Defaults set in state.ts. */
  settings: Settings;
  /** Selected cosmetic rod/line color (config.ts's ROD_COSMETICS, by id) —
      persisted (see SaveData.rodCosmetic below), unlike baitId/location
      above: a cosmetic pick is tied to lifetime achievement progress, so a
      player would expect it to stick around, the same way gear/skill
      purchases persist. Defaults to ROD_COSMETICS[0]'s (neutral,
      always-unlocked) id. Read by currentRodCosmetic() (config.ts) at the two
      hardcoded-color sites it replaces: three/dock.ts and
      drawLineAndHook() (render-line.ts). Set on the
      logbook's Awards tab, only for entries whose achievement is
      already unlocked. */
  rodCosmetic: string;
  wardrobe: Wardrobe;
  pets: Pets;
  daily: Daily;
  /** The heaviest of each boss landed, by id: see bosses.ts. */
  trophies: Partial<Record<string, number>>;
  /** True once the guided first round has been played or skipped. */
  guided: boolean;
  /** Set only while the guided first round is being played. */
  guide: Guide | null;
  /** Seconds the goal pills have left on screen: see daily.ts. */
  goalsT: number;
  /** The chest being opened, during phase "treasure". */
  treasure: Treasure | null;
  /** The ⚙ SETTINGS overlay's own open/closed flag — same "own boolean,
      frozen underneath, closes only on an explicit control" shape as
      logOpen above, but never persisted (it's just which screen is
      showing, not a preference). Opened from the title and the pause menu. */
  settingsOpen: boolean;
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
  unlocks: Unlocks;
  /** Persisted accessibility preferences — see GameState.settings above and
      the Settings interface for what each field does. Defensively validated,
      field by field, in loadSave() (storage.ts) the same way every other
      save field is. */
  settings: Settings;
  /** Persisted cosmetic rod/line color pick — see GameState.rodCosmetic above
      and config.ts's ROD_COSMETICS for what each id means. Defensively
      validated in loadSave() (storage.ts): the id must both match a defined
      entry AND have its achievement already present in the same load's
      `achieved` map, so a hand-edited or stale save can never grant an
      unearned cosmetic — falls back to ROD_COSMETICS[0]'s id otherwise. */
  rodCosmetic: string;
  wardrobe: Wardrobe;
  pets: Pets;
  daily: Daily;
  trophies: Partial<Record<string, number>>;
  guided: boolean;
}

export interface View {
  scale: number;
  offX: number;
  offY: number;
}
