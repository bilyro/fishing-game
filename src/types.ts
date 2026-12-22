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
  MIN_TOUCH_PX: number;

  CHALLENGE_REWARD: number;

  CHANNEL_COST: number;
  REEF_COST: number;

  HIDE_FISH: boolean;

  GOLDEN_CHANCE: number;
  GOLDEN_MULT: number;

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
export type Location = "dock" | "reef" | "channel";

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
  /** Undefined ⇒ 1 (no adjustment). `length` sets the on-screen bounding box
      (see effectiveL(), render-creatures.ts), but a sprite's actual silhouette
      only fills some fraction of that square canvas, and that fraction varies
      per species' art — so equal `length` doesn't mean equal visible size.
      This corrects specific species measured (swim-shadow-scaling) to read
      as smaller than a meaningfully shorter species despite a longer
      `length`; it's a visual-only correction, not a gameplay/hitbox one. */
  visualScale?: number;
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

/* ----------------------------- TACKLE BOX ---------------------------------- */

/** A per-round bait flavor, freely picked in the shop (state.baitId) — a
    different, orthogonal idea from the leveled "bait" GEAR upgrade above
    (Live Bait): this is never leveled and never bought, just chosen fresh
    each round. `tierMult` multiplies a species' spawn weight in
    pickSpecies() (spawn.ts) by its Tier; an omitted tier reads as 1 (no
    change). `goldMult`, if present, multiplies CONFIG.GOLDEN_CHANCE in
    spawnFish() (spawn.ts) instead of touching tier weighting. */
export interface Bait {
  id: string;
  name: string;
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

export type LogTab = "howto" | "creatures" | "tank" | "achievements";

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
      reel panel's strain/zone colors (drawReelUI(), render-hud.ts) for a
      blue/orange-leaning pair that does not rely on red-vs-green alone. */
  colorblind: boolean;
  /** Scales state.shakeMag down at its render-time read site (render.ts) rather
      than touching where it's set (update.ts) or decayed — see shakeMag's own
      doc comment on GameState below. */
  reduceShake: boolean;
  /** Multiplies the font size at a handful of primary HUD readouts (SCORE,
      TIME, the challenge chips, the reel prompt) — see drawHUD()/
      drawChallengeChips(), render-hud.ts. One of HUD_SCALE_STEPS, state.ts. */
  hudScale: HudScale;
  /** Silences only the ambient background music (the drone/blips started by
      audio.ts's startAmbience()) — read by scheduleMutePoll()/scheduleBlip()
      alongside audio.muted, the "M"-key master mute. Sound effects (tone()
      and every sfx* function built on it) are gated by audio.muted only and
      stay audible when this is on. */
  muteMusic: boolean;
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
  unlocks: { reef: boolean; channel: boolean };
  /** Current Tackle Box pick (see Bait, above) — session-only, never saved,
      defaults to BAITS[0]'s (neutral) id. Set directly by a chip click in
      boot.ts's pointerdown handler; read by currentBait(), gear.ts. */
  baitId: string;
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
  /** Which fishing spot is selected — session-only, never saved, same pattern
      as baitId above. Defaults to "dock" (free, the starting location).
      "reef" and "channel" require the matching state.unlocks flag to have
      been bought in the shop first — see nextLocation() below, which the
      title-screen toggle (locationToggleRect(), render-panels.ts; wired in
      boot.ts's pointerdown handler) cycles through, skipping anything not
      yet unlocked. Read by pickSpecies() (spawn.ts) — species are now a
      strict partition across locations, not an additive filter — and by
      drawSky()/drawWater() (render-scene.ts) for the water tint. Switching
      it only takes effect the next time the lake is (re)stocked — see
      stockLake(), spawn.ts, called from startRound(), update.ts. */
  location: Location;
  /** Day/night pick — session-only, never saved, same pattern as location
      above. "auto" (default) leaves dayFrac() drifting off state.time as it
      always has; "day"/"night" pin dayFrac() to a fixed reading for the
      whole session (see dayFrac(), state.ts), keeping lighting, the
      NIGHT_BITE_BONUS bite check (gear.ts), and DAY_NIGHT_TIER_MULT spawn
      weighting (spawn.ts) all consistent with the chosen mode. Toggled on
      the title screen (fishingModeToggleRect(), render-panels.ts; wired in
      boot.ts's pointerdown handler), cycling auto → day → night → auto. */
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
      hardcoded-color sites it replaces: drawDock() (render-scene.ts) and
      drawLineAndHook() (render-creatures.ts). Set by a chip click on the
      logbook's Achievements tab (rodCosmeticChipAt(), render.ts; wired in
      boot.ts's pointerdown handler), only for entries whose achievement is
      already unlocked. */
  rodCosmetic: string;
  /** The ⚙ SETTINGS overlay's own open/closed flag — same "own boolean,
      frozen underneath, closes only on an explicit control" shape as
      helpOpen/logOpen above, but never persisted (it's just which screen is
      showing, not a preference). Opened only from the title screen
      (state.phase === "ready"); see settingsButtonRect(), render-panels.ts,
      and boot.ts's pointerdown/keydown handlers. */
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
  unlocks: { reef: boolean; channel: boolean };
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
}

/* -------------------------------- SCENERY ---------------------------------- */

export interface SceneryArt {
  img: HTMLImageElement;
}

export interface View {
  scale: number;
  offX: number;
  offY: number;
}
