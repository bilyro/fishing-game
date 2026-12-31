import {
  BOSS_BANNER_SECONDS, NEW_BANNER_SECONDS, REVEAL_SECONDS, REVEAL_STAMP, REVEAL_TURN,
  CONFIG, CHUM_EVERY, CHUM_RADIUS, GRIP_SECONDS, GRIP_RESET, GRIP_SAVES, TROPHY_PCT_PER_LEVEL, JUNK_BITE_POWER, TROPHY_SIZE_THRESHOLD, pointsFor, sizeFactor,
  TURN_RATE_SPOOKED, TURN_RATE_INTERESTED, TURN_RATE_ROAM,
  PITCH_SPOOKED, PITCH_INTERESTED, PITCH_ROAM, PITCH_CRAB, PITCH_JELLY,
  IDLE_DART_CHANCE, IDLE_DART_BURST_MIN, IDLE_DART_BURST_MAX,
  LUNGE_ZONE_JUMP, LUNGE_ZONE_SPEED_MULT, LUNGE_T_LUNGE,
  INFLATE_ZONE_WIDTH_MULT, LUNGE_T_INFLATE,
  INK_ZONE_SPEED_MULT, LUNGE_T_INK,
  DARK_ZONE_WIDTH_MULT, DARK_ZONE_SPEED_MULT, LUNGE_T_DARK,
  PINCH_STRAIN_ADD, LUNGE_T_PINCH,
  THRASH_ZONE_JUMP, THRASH_ZONE_SPEED_MULT, LUNGE_T_THRASH,
  GLIDE_ZONE_SPEED_MULT, LUNGE_T_GLIDE, LUNGE_T_DEFAULT,
  CRAB_DRIVE_BASE, CRAB_DRIVE_AMP, CRAB_DRIVE_FREQ,
  SQUID_DRIVE_BASE, SQUID_JET_MULT,
  JELLY_DRIVE_BASE, JELLY_DRIVE_AMP, JELLY_DRIVE_FREQ,
  RAY_DRIVE_BASE, RAY_DRIVE_AMP, RAY_DRIVE_FREQ,
  SHARK_DRIVE_BASE, SHARK_DRIVE_AMP,
  RIPPLE_EXPAND_SPEED,
  CRAB_DANCE_CHANCE, CRAB_DANCE_DURATION,
  PUFFER_IDLE_PUFF_AMP, PUFFER_IDLE_PUFF_FREQ,
  JELLY_IDLE_SPIN_RATE, SPOOK_FLINCH_DURATION,
  REEL_WRIGGLE_BODY_BASE, REEL_WRIGGLE_BODY_STRAIN_MULT,
  REEL_WRIGGLE_FIN_BASE, REEL_WRIGGLE_FIN_STRAIN_MULT,
  SHAKE_LUNGE_MAG, SHAKE_DECAY,
  ROD_BEND_BASE, ROD_BEND_EASE,
  CATCH_SPLASH_MIN_MULT, CATCH_SPLASH_MAX_MULT, SPARKLE_COUNT,
  PLACE_COSTS,
  HARD_TIERS, TIRED_GRIP, TIRED_MAX, TIRED_WIDTH } from "./config";
import { RARE, lookMult } from "./rares";
import { checkPlaceGoals } from "./mastery";
import { bossDepth, bossFightX, bossLeaving, bossOnLine, bossRoam, claimBoss, isBoss, rollBoss, tickBoss, tickBossFight } from "./bosses";
import { planFeat, featPace, featStill, tickFeat } from "./feats";
import { planRuns, runBend, runPace, tickRun } from "./runs";
import { planJump, tickJump } from "./jumps";
import { planMove, tickMove } from "./moves";
import { medal } from "./medals";
import { claimWanted, missingWanted, pickWanted, rollChest, tickChest, tickTreasure } from "./bonus";
import { beginGuide, leaveGuide, tickGuide } from "./guide";
import { dailyCatch, tickGoals } from "./daily";
import type { Outfit } from "./outfits";
import { LURE_HANG, LURE_RING, RELEASE, broken, carryFloat, floatPose, flight, flyFloat, flying, getRodTip, hangPoint, jerk, liftFloat, mouth, swing, swingRod } from "./rod";
import { addCrown } from "./splash";
import { gear, lvl, skillLevel, skillCost, upgradeCost, haulBonus } from "./gear";
import { state, setPhase, comboMult, inRound, hauling, revealing, roundOn, toastFits, isStorm } from "./state";
import { sfxTap, sfxCast, sfxSplash, sfxJig, sfxBite, sfxLand, sfxSnap, sfxWhiff, sfxSpook, sfxLunge, sfxBuy, sfxRoundOver } from "./audio";
import { buzzBite, buzzLand, buzzSnap, buzzStrain } from "./haptics";
import { persist } from "./storage";
import { checkAchievements, checkSessionChallenges, speciesStat, visitGoals } from "./achievements";
import { input, consumePress, consumeRelease, letGo } from "./input";
import { spawnFish, spawnPhantom, stockLake, addSplash, addBubbles, addPopup, addRipple, addSparkle } from "./spawn";
import { rand, clamp, lerp, rng } from "./util";
import type { Location, Look, Unlocks, AnySpecies, Fish, RoamingFish, Reel, Species, Mood } from "./types";

/* ------------------------------- UPDATE --------------------------------- */

const isMood = (m: Mood, target: Mood): boolean => m === target;

/** Swings the lure back to where it hangs from the rod between casts. */
function hangLure(dt: number): void {
  const h = state.hook, b = state.banner, to = hangPoint();
  // A new bait is let down after the line broke.
  if (b && broken.on) swing.fresh = 0; else { broken.on = false; swing.fresh = Math.min(1, swing.fresh + dt / 0.4); }
  if (swing.fresh < 1) { const tip = getRodTip(0); h.x = lerp(tip.x, to.x, swing.fresh); h.y = lerp(tip.y, to.y, swing.fresh) + LURE_RING; home = false; return; }
  if (b?.landed && !b.boss && h.y > CONFIG.WATER_TOP - 30) {
    // A catch is hauled to the dock first, then up out of the water: it swings in under the tip.
    const near = 1 - clamp((h.x - to.x - 40) / 200, 0, 1), was = h.y, fast = 1300 * dt;
    h.x += clamp((to.x - h.x) * Math.min(1, dt * 6.5), -fast, fast);
    h.y += clamp((lerp(CONFIG.WATER_TOP + 34, to.y + LURE_RING, near * near) - h.y) * Math.min(1, dt * (4 + 9 * near)), -fast * 0.4, fast * 0.4);
    if (was >= CONFIG.WATER_TOP && h.y < CONFIG.WATER_TOP) burst(mouth.on ? mouth.x : h.x);
    return;
  }
  const away = Math.hypot(to.x - h.x, to.y + LURE_RING - h.y);
  // Once it is home it stays on its line, wherever the rod swings.
  home = state.phase === "aiming" && (home || away < 1.5);
  const k = home ? 1 : Math.min(1, dt * (b?.landed ? 14 : 5 + 12 * swing.s));
  const most = b?.landed ? 1300 * dt : Infinity;           // a catch swings in, it does not fly
  h.x += clamp((to.x - h.x) * k, -most, most);
  h.y += clamp((to.y + LURE_RING - h.y) * k, -most, most);
}
let home = false;

let commotion = 1;                      // how much water the last catch throws up
/** The catch leaves the water. */
function burst(x: number): void {
  addCrown(x, commotion); addSplash(x, CONFIG.WATER_TOP, Math.round(16 * commotion), Math.round(170 * commotion)); addRipple(x, CONFIG.WATER_TOP, commotion);
  swing.hv -= 5; sfxSplash();
}

const WAITS = ["sinking", "waiting", "biting", "treasure"];
let floats = false, floatX = 0, floatY = 0;
/** The float is on the water while the bait is in it. After that it rides up the line, dripping, and is gone. */
function tendFloat(dt: number): void {
  const h = state.hook;
  if (state.phase === "paused") return;
  if (state.phase !== "aiming" && state.phase !== "resolving") { swing.fresh = 1; broken.on = false; }       // thrown before it was let right down
  if (WAITS.includes(state.phase)) { floats = true; floatX = h.x; floatY = floatPose(state.time, state.phase === "biting").y; if (flying.on) flying.on = false; return; }
  if (floats) {
    floats = false;
    if (state.phase === "aiming" || state.phase === "reeling" || state.phase === "resolving") { liftFloat(floatX, floatY); addSplash(floatX, CONFIG.WATER_TOP, 5, 60); addRipple(floatX, CONFIG.WATER_TOP, 0.6); }
  } else if (flying.on && state.phase !== "casting") {
    // Home, it is wound right up to the tip. In a fight it runs up the tight line.
    const tip = getRodTip(state.rodBend), up = state.phase === "reeling" ? 0.62 : 1;
    carryFloat(dt, lerp(h.x, tip.x, up), lerp(h.y - LURE_RING, tip.y + 8, up), up < 1 ? 0.3 : 0.65);
  }
}

export function startRound(): void {
  const r = state.round;
  r.timeLeft = CONFIG.ROUND_SECONDS;
  r.before = JSON.parse(JSON.stringify(state.stats.species));
  r.score = 0; r.catches = []; r.endPending = false; r.started = true; r.combo = 0;
  state.newRecord = false;
  state.hook.x = CONFIG.ROD_X; state.hook.y = LURE_HANG + LURE_RING;
  floats = flying.on = broken.on = false; swing.fresh = 1;
  state.hook.targetX = 640; state.hook.targetY = CONFIG.DEFAULT_DEPTH;
  state.hook.fish = null; state.hook.cooldown = 0; state.hook.jigT = 0;
  state.reel = null; state.banner = null; state.ink = 0;
  state.popups.length = 0; state.pulses.length = 0;
  state.cast.power = 0; state.cast.dir = 1;
  state.phantomIn = rand(CONFIG.PHANTOM_MIN_GAP, CONFIG.PHANTOM_MAX_GAP);
  r.bonus = 0; r.chest = null; r.chestIn = rollChest();
  state.treasure = null;
  r.bossAt = rollBoss(); r.bossLeft = 0;
  r.wanted = pickWanted(state.location, r.wanted?.id ?? null);
  resetSkillState();
  visitGoals();
  state.fish.length = 0;
  stockLake(missingWanted());
  state.guide = null; state.goalsT = CONFIG.GOALS_SECONDS;
  if (!state.guided) beginGuide(); else checkPlaceGoals();          // an older save may have met some already
  setPhase("aiming");
}

/** "Play the guide again", offered only between rounds. */
export function replayGuide(): void {
  state.logOpen = false;
  if (roundOn()) return;
  startRound();
  if (!state.guide) beginGuide();
}

function endRound(): void {
  // Everything you scored this round becomes spendable coins, and so do its bonuses.
  state.earned = state.round.score + state.round.bonus;
  state.coins += state.earned;
  if (state.round.score > state.best) {
    state.best = state.round.score;
    state.newRecord = true;
  }
  state.stats.rounds++;
  state.stats.bestRound = Math.max(state.stats.bestRound, state.round.score);
  state.session.rounds++;
  checkAchievements();
  checkSessionChallenges();
  persist();
  sfxRoundOver();
  state.hook.fish = null;
  state.reel = null;
  state.round.bossLeft = 0; state.popups.length = 0; state.ink = 0;
  leaveGuide();                            // quit part way: it is offered again
  setPhase("over");
}

/** Holds the round where it is and shows the pause menu. */
export function pauseRound(): void { if (inRound()) { letGo(); setPhase("paused"); } }
export function resumeRound(): void { if (state.phase === "paused") setPhase(state.prevPhase); }
/** Ends a paused round early. What it scored is banked as usual. */
export function quitRound(): void { state.banner = null; endRound(); }

function resetSkillState(): void {
  const e = state.effects;
  e.grip = 0;                                     // seconds of post-save grace left
  e.saves = GRIP_SAVES[skillLevel("grip") - 1] ?? 0;   // Iron Grip saves left this round
  e.chumIn = skillLevel("chum") ? CHUM_EVERY[skillLevel("chum") - 1]! : 0;
}

/* Chum Slick, on its own timer. Only counts down while the lure is actually
   fishing, so it cannot tick away while you are aiming or mid-fight. */
function tickAutoChum(dt: number): void {
  const lv = skillLevel("chum");
  if (!lv || state.phase !== "waiting") return;
  state.effects.chumIn -= dt;
  if (state.effects.chumIn > 0) return;
  state.effects.chumIn = CHUM_EVERY[lv - 1]!;

  const h = state.hook;
  state.pulses.push({ x: h.x, y: h.y, t: 0, big: true });
  addBubbles(h.x, h.y, 16);
  for (const f of state.fish) {
    if (f.phantom) continue;            // never attracted, chum included
    if (Math.hypot(h.x - f.x, h.y - f.y) > CHUM_RADIUS) continue;
    f.mood = "interested";              // chum never spooks anything
    f.interestT = 0;
    f.spookT = 0;
    f.burst = f.cruise * 1.2;
  }
  sfxJig();
}

/* Trophy Sense, applied to whatever has just taken the lure. */
function applyTrophySense(f: RoamingFish): void {
  const lv = skillLevel("trophy");
  if (!lv) return;
  const s = f.species;
  if (s.junk) return;
  const pulled = f.kg + (s.weight[1] - f.kg) * (TROPHY_PCT_PER_LEVEL * lv);
  if (pulled <= f.kg) return;
  f.kg = Math.round(pulled * 100) / 100;
  f.sizeT = sizeFactor(f);
}

/* Iron Grip, checked the instant the line would go. Returns true if it saved. */
function tryIronGrip(): boolean {
  if (state.effects.saves <= 0) return false;
  state.effects.saves--;
  state.effects.grip = GRIP_SECONDS;
  state.reel!.strain = GRIP_RESET;
  state.reel!.flash = 0.6;
  addPopup(CONFIG.VW / 2, 250, "LINE HELD!", "#9df3bd");
  sfxLunge();
  return true;
}

export function buySkill(id: string): boolean {
  const cost = skillCost(id);
  if (cost === null || state.coins < cost) { sfxWhiff(); return false; }
  state.coins -= cost;
  state.skills[id] = skillLevel(id) + 1;
  // A skill bought between rounds should be live in the next one.
  if (id === "grip") state.effects.saves = GRIP_SAVES[skillLevel("grip") - 1] ?? 0;
  if (id === "chum" && state.effects.chumIn <= 0) {
    state.effects.chumIn = CHUM_EVERY[skillLevel("chum") - 1]!;
  }
  persist();
  sfxBuy();
  return true;
}

export function buyUpgrade(id: string): boolean {
  const cost = upgradeCost(id);
  if (cost === null || state.coins < cost) { sfxWhiff(); return false; }
  state.coins -= cost;
  state.upgrades[id] = lvl(id) + 1;
  persist();
  sfxBuy();
  return true;
}

/** Puts on a hat or coat, paying for it first if it is new. */
export function wear(kind: "hat" | "coat", o: Outfit): boolean {
  const w = state.wardrobe;
  if (o.cost && !w.owned[o.id]) {
    if (state.coins < o.cost) { sfxWhiff(); return false; }
    state.coins -= o.cost; w.owned[o.id] = true; sfxBuy();
  }
  w[kind] = o.id;
  persist();
  return true;
}

/** Moves to another place, with its own fish already in the water. */
export function goTo(place: Location): void {
  if (place === state.location) return;
  state.location = place; stockLake(); visitGoals();
}

/** Opens a place for good. */
export function buyPlace(id: keyof Unlocks): boolean {
  if (state.unlocks[id] || state.coins < PLACE_COSTS[id]) { sfxWhiff(); return false; }
  state.coins -= PLACE_COSTS[id];
  state.unlocks[id] = true;
  persist();
  sfxBuy();
  return true;
}

function launchCast(): void {
  const h = state.hook;
  h.targetX = lerp(CONFIG.CAST_MIN_X, CONFIG.CAST_MAX_X, state.cast.power);
  h.targetY = CONFIG.DEFAULT_DEPTH;
  h.castT = 0; h.stillT = 0; h.quietT = 0; h.teased = 0;
  home = false; flying.on = false;
  sfxCast();
  setPhase("casting");
}

function jig(): void {
  const h = state.hook;
  if (h.cooldown > 0) return;
  h.cooldown = CONFIG.JIG_COOLDOWN; h.stillT = 0;
  h.jigT = 0.32; jerk(4.2);                 // a flick of the rod
  sfxJig();
  state.pulses.push({ x: h.x, y: h.y, t: 0 });
  addBubbles(h.x, h.y, 4);

  for (const f of state.fish) {
    if (f.mood === "spooked") continue;
    const d = Math.hypot(h.x - f.x, h.y - f.y);

    if (f.phantom) {
      // Not attracted, not rolled against — that chance exists for creatures
      // you're trying to draw in, and the phantom is never one of those.
      if (d > CONFIG.PHANTOM_FLEE_RADIUS) continue;
      // TypeScript can prove this is always true here (the loop already
      // `continue`d away from any fish whose mood was "spooked", above) — a
      // pre-existing redundant guard, not something introduced by this port.
      // Kept exactly as-is rather than "cleaned up" during a structural
      // migration; see the migration report for this finding. Routed through
      // a function call because TS keeps its narrower control-flow type for
      // `f.mood` even under an explicitly wider local variable annotation —
      // a fresh parameter binding is what actually resets it.
      if (!isMood(f.mood, "spooked")) state.stats.phantomsSpooked++;
      f.mood = "spooked";
      f.spookT = CONFIG.SPOOK_SECONDS * 2;
      f.flinchT = SPOOK_FLINCH_DURATION;    // the visual startle, on top of the bolt-away steering
      f.dir = (f.x < h.x) ? -1 : 1;
      f.burst = f.cruise * 2.5;
      sfxSpook();
      continue;
    }

    if (d > CONFIG.JIG_RADIUS) continue;
    if (isBoss(f.species) && f.mood === "interested") continue;   // a giant does not scare
    if (f.mood === "interested") {
      // Over-jigging a curious fish can scare it off — that's the risk.
      if (!state.guide && rng() < CONFIG.JIG_SPOOK_CHANCE) {
        f.mood = "spooked"; f.spookT = CONFIG.SPOOK_SECONDS;
        f.flinchT = SPOOK_FLINCH_DURATION;
        f.dir = (f.x < h.x) ? -1 : 1;
        sfxSpook();
      }
    } else {
      f.mood = "interested";
      f.interestT = 0;
      f.dir = (h.x >= f.x) ? 1 : -1;
    }
  }
}

export function resolveCatch(
  species: Species, landed: boolean, title: string, sub: string,
  points: number, kg: number, clean: boolean, look: Look | null, fightSeconds: number
): void {
  state.banner = { title, sub, species, landed, t: 0, kg, look, points, clean, mult: comboMult() };
  if (landed) {
    const boss = isBoss(species);
    if (boss) state.banner.boss = claimBoss(species, kg);
    state.banner.wanted = claimWanted(species.id);
    state.round.score += points;
    state.round.catches.push({
      speciesId: species.id, name: species.name, points: points, landed: true, kg: kg || 0
    });
    if (kg > state.heaviest) { state.heaviest = kg; state.heaviestName = species.name; }

    // ---- the logbook ----
    const st = state.stats;
    if (!boss) {                                 // a giant's record is its trophy
      const rec = speciesStat(species.id);
      if (!species.junk && !rec.count) state.banner.news = "new";
      else if (!species.junk && (kg || 0) > rec.heaviest) state.banner.news = "biggest";
      const won = medal(species, rec);
      if (state.banner.news === "new") {          // the guide has its own words to say, so it keeps the card
        state.banner.reveal = !state.guide;
        state.banner.stay = state.guide ? NEW_BANNER_SECONDS : REVEAL_SECONDS;
      }
      rec.count++; rec.missed = 0;
      if (look) { (rec.looks ??= {})[look] = (rec.looks[look] ?? 0) + 1; state.banner.newLook = rec.looks[look] === 1; }
      rec.kg += kg || 0;
      if ((kg || 0) > rec.heaviest) rec.heaviest = kg || 0;
      if (medal(species, rec) > won) state.banner.medal = medal(species, rec);
    }
    st.catches++;
    st.totalKg += kg || 0;
    st.totalPoints += points;
    if ((kg || 0) > st.heaviest) { st.heaviest = kg || 0; st.heaviestName = species.name; }
    if (species.junk) st.junk++;
    if (clean) st.cleanCatches++;
    if (look === "golden") st.goldenCatches++;
    if (!species.junk && sizeFactor({ kg, species }) >= TROPHY_SIZE_THRESHOLD) st.trophies++;
    if (points > st.bestCatchPoints) { st.bestCatchPoints = points; st.bestCatchName = species.name; }
    if (fightSeconds > st.longestFight) { st.longestFight = fightSeconds; st.longestFightName = species.name; }
    if (clean && (!st.fastestClean || fightSeconds < st.fastestClean)) {
      st.fastestClean = fightSeconds; st.fastestCleanName = species.name;
    }

    if (points > 0) {
      const prevMult = comboMult();
      state.round.combo++;
      const mult = comboMult();
      if (mult > prevMult) state.comboPopT = 0;     // ticked up — punch-scale it, see drawHUD()
      st.bestCombo = Math.max(st.bestCombo, mult);
    } else {
      state.round.combo = 0;
    }
    state.session.catches++;
    state.session.points += points;
    state.session.kg += kg || 0;
    state.session.tierCatches[species.tier] = (state.session.tierCatches[species.tier] || 0) + 1;
    state.session.speciesSeen[species.id] = (state.session.speciesSeen[species.id] ?? 0) + 1;
    // The guided round is only for learning: its score counts for no place.
    if (!state.guide) for (const best of [st.bestAt, state.session.bestAt]) best[state.location] = Math.max(best[state.location] ?? 0, state.round.score);
    if ((kg || 0) > state.session.heaviest) state.session.heaviest = kg || 0;

    // A trophy makes a bigger commotion than a runt of the same species —
    // sizeFactor() is 0 at that species' lightest and 1 at its heaviest.
    const splashMult = lerp(CATCH_SPLASH_MIN_MULT, CATCH_SPLASH_MAX_MULT, sizeFactor({ kg, species }));
    if (boss) { addSplash(state.hook.x, CONFIG.WATER_TOP, Math.round(18 * splashMult), Math.round(190 * splashMult)); addRipple(state.hook.x, CONFIG.WATER_TOP, splashMult); }
    else state.banner.t = -CONFIG.HAUL_SECONDS;                      // up it comes: hangLure() splashes as it leaves the water
    commotion = species.junk ? 0.35 : 0.28 + 0.75 * clamp(Math.log10(1 + kg) / 2.1, 0, 1);                     // a sneaker or a can just plops
    if (look || boss) addSparkle(state.hook.x, CONFIG.WATER_TOP, SPARKLE_COUNT * (boss ? 3 : 1));
    sfxLand(species, !!look, boss || sizeFactor({ kg, species }) >= TROPHY_SIZE_THRESHOLD);
    buzzLand();
    if (!state.guide) checkPlaceGoals();
    checkAchievements();
    checkSessionChallenges();
    dailyCatch(species, kg, clean, state.round.score);
    persist();                     // banked the moment it happens, not at round end
  }
  state.hook.fish = null;
  state.reel = null;
  setPhase("resolving");
}

export function loseFish(species: Species | null, title: string, sub: string, snapSound: boolean): void {
  state.banner = { title, sub, species, landed: false, t: 0 };
  if (species && !isBoss(species)) {              // a giant that gets away costs nothing
    state.round.catches.push({ speciesId: species.id, name: species.name, points: 0, landed: false });
    state.round.combo = 0;
    state.stats.lost++;
    const rec = speciesStat(species.id);
    if (!species.junk && (rec.missed = Math.min(TIRED_MAX, (rec.missed ?? 0) + 1)) && HARD_TIERS.includes(species.tier)) state.banner.sub = "It is worn out: easier next time";
    checkAchievements();
    checkSessionChallenges();
    persist();
  }
  if (snapSound) {
    // The line parts: the rod springs up with a loose end, and the rest goes with the fish.
    sfxSnap(); buzzSnap(); state.banner.t = -CONFIG.SNAP_SECONDS;
    Object.assign(broken, { on: true, at: state.time, x: state.hook.x, y: state.hook.y, key: null }); jerk(6.5);
  } else sfxWhiff();
  addSplash(state.hook.x, CONFIG.WATER_TOP, 8, 110);
  addRipple(state.hook.x, CONFIG.WATER_TOP);
  state.hook.fish = null;
  state.reel = null;
  setPhase("resolving");
}

function startReel(fish: RoamingFish): void {
  const s = fish.species;
  const t = fish.sizeT || 0;                       // heavier = harder, per individual
  const stormMult = isStorm() ? CONFIG.STORM_FIGHT_MULT : 1;  // storm risk: faster zone on whatever bites
  const worn = isBoss(s) ? 0 : Math.min(TIRED_MAX, state.stats.species[s.id]?.missed ?? 0);   // it lost some strength each time it got away
  const zw = (1 + TIRED_WIDTH * worn) * gear.zoneWidth(s.zoneWidth * (1 - 0.10 * (isBoss(s) ? 0 : t)));
  const zs = s.zoneSpeed * (1 + 0.06 * (isBoss(s) ? 0 : t)) * stormMult;
  state.reel = {
    marker: 0.18, vel: 0,
    zone: 0.5, zoneDir: rng() < 0.5 ? -1 : 1,
    zoneWidth: zw, baseWidth: zw,
    zoneSpeed: zs, baseSpeed: zs,
    pull: gear.pull(s.pull * (1 - 0.15 * (isBoss(s) ? 0 : t))), grip: (1 - TIRED_GRIP * worn) * gear.grip(s.grip * (1 + 0.15 * (isBoss(s) ? 0 : t))),
    progress: 0, strain: 0, inZoneT: 0,
    lungeIn: s.lungeEvery, lungeT: 0, flash: 0,
    neverStrained: true, fightTime: 0
  };
  if (isBoss(s)) {
    const r = state.reel;
    r.boss = { runs: 0, t: 0, speed: zs, width: zw, x: bossFightX(s, state.hook.x) };
  }
  planRuns(state.reel, s); planJump(state.reel, s); planMove(state.reel, s); planFeat(state.reel, s);
  setPhase("reeling");
}

/* Each creature fights differently — this is the trait that fires on a lunge. */
function creatureTrait(r: Reel, s: Species): void {
  r.flash = 0.5;
  switch (s.trait) {
    case "lunge":                                   // marlin: zone bolts across
      r.zone = clamp(r.zone + (rng() < 0.5 ? -LUNGE_ZONE_JUMP : LUNGE_ZONE_JUMP), 0.08, 0.92);
      r.zoneSpeed = r.baseSpeed * LUNGE_ZONE_SPEED_MULT; r.lungeT = LUNGE_T_LUNGE; sfxLunge();
      state.shakeMag = SHAKE_LUNGE_MAG;              // a big fish hits hard — rendering-only, see render()
      break;
    case "inflate":                                 // puffer: zone balloons, then shrinks
      r.zoneWidth = r.baseWidth * INFLATE_ZONE_WIDTH_MULT; r.lungeT = LUNGE_T_INFLATE; sfxLunge(); break;
    case "ink":                                     // squid: screen goes dark
      state.ink = 1; r.zoneSpeed = r.baseSpeed * INK_ZONE_SPEED_MULT; r.lungeT = LUNGE_T_INK; sfxLunge(); break;
    case "dark":                                    // angler: zone shrinks and speeds up
      r.zoneWidth = r.baseWidth * DARK_ZONE_WIDTH_MULT; r.zoneSpeed = r.baseSpeed * DARK_ZONE_SPEED_MULT;
      r.lungeT = LUNGE_T_DARK; sfxLunge(); break;
    case "pinch":                                   // crab: sudden strain spike
      r.strain = Math.min(1, r.strain + PINCH_STRAIN_ADD); r.lungeT = LUNGE_T_PINCH; sfxLunge(); break;
    case "thrash":                                  // eel: whips the zone about
      r.zoneDir *= -1;
      r.zone = clamp(r.zone + (rng() < 0.5 ? -THRASH_ZONE_JUMP : THRASH_ZONE_JUMP), 0.08, 0.92);
      r.zoneSpeed = r.baseSpeed * THRASH_ZONE_SPEED_MULT; r.lungeT = LUNGE_T_THRASH; sfxLunge(); break;
    case "glide":                                   // ray: one long unbroken run
      r.zoneSpeed = r.baseSpeed * GLIDE_ZONE_SPEED_MULT; r.lungeT = LUNGE_T_GLIDE; sfxLunge(); break;
    default:
      r.zoneDir *= -1; r.lungeT = LUNGE_T_DEFAULT; break;
  }
}

// Shortest signed angular difference from a to b, in (-π, π].
function angleDelta(a: number, b: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/* Nothing in the lake teleports or snaps direction. Every creature holds a
   heading, steers it toward whatever it currently wants, and swims forward
   along it — so turns arc, bodies bank, and tails beat faster when they hurry. */
function steer(f: Fish, dt: number, towardX: number, towardY: number, turnRate: number): void {
  const want = Math.atan2(towardY - f.y, towardX - f.x);
  f.angle += clamp(angleDelta(f.angle, want), -turnRate * dt, turnRate * dt);
  if (f.angle > Math.PI) f.angle -= Math.PI * 2;
  if (f.angle < -Math.PI) f.angle += Math.PI * 2;
  f.dir = Math.cos(f.angle) < 0 ? -1 : 1;
}

/* Real fish hold a near-level attitude and change depth on a shallow slope —
   they do not point straight down and dive. Clamp the heading's pitch away from
   vertical, measured from whichever horizontal it is nearest. */
function clampPitch(f: Fish, maxPitch: number): void {
  const facingLeft = Math.cos(f.angle) < 0;
  const base = facingLeft ? Math.PI : 0;
  const pitch = clamp(angleDelta(base, f.angle), -maxPitch, maxPitch);
  f.angle = base + pitch;
  if (f.angle > Math.PI) f.angle -= Math.PI * 2;
  if (f.angle < -Math.PI) f.angle += Math.PI * 2;
  f.dir = Math.cos(f.angle) < 0 ? -1 : 1;
}

/** Brings it about to face the other way. It has little way on while its body comes round (three/swim.ts). */
const TURN_TIME = 0.5;
function turnRound(f: Fish): void {
  f.angle = Math.PI - f.angle; if (f.angle > Math.PI) f.angle -= Math.PI * 2;
  f.dir = -f.dir; f.turnT = TURN_TIME;
}

/** Crabs never leave the bed, so a lure high above one is out of its reach. */
const canReach = (s: AnySpecies, y: number): boolean => s.shape !== "crab" || y > s.depth[0] - CONFIG.STRIKE_DISTANCE;

function newWaypoint(f: Fish): void {
  const s = f.species;
  const xMin = s.range[0] * CONFIG.VW, xMax = s.range[1] * CONFIG.VW;
  // Prefer to keep going roughly the way it faces, so wandering reads as purpose.
  const ahead = f.x + Math.cos(f.angle) * rand(180, 460);
  f.wanderX = clamp(ahead + rand(-160, 160), xMin, xMax);
  const bandY = rand(s.depth[0], s.depth[1]);
  f.wanderY = clamp(lerp(f.y, bandY, 0.55) + rand(-30, 30),
                    CONFIG.WATER_TOP + 40, CONFIG.VH - 24);
  f.wanderT = rand(1.4, 4.0);
  if (rng() < IDLE_DART_CHANCE) f.burst = Math.max(f.burst, f.cruise * rand(IDLE_DART_BURST_MIN, IDLE_DART_BURST_MAX));
}

/** Nobody has to wait long: work the lure, and before long the nearest creature comes to look. */
function drawCurious(dt: number): void {
  const h = state.hook;
  if (state.guide || state.fish.some((f) => f.mood === "interested")) { h.quietT = 0; return; }
  if (h.stillT > CONFIG.STILL_SECONDS || (h.quietT += dt) < CONFIG.CURIOUS_SECONDS) return;
  let best: Fish | null = null, near = CONFIG.CURIOUS_RADIUS;
  for (const f of state.fish) {
    const d = Math.hypot(f.x - h.x, (f.y - h.y) * 1.6);        // depth counts for more, so aiming for it still pays
    if (d < near && f.mood === "roam" && !f.phantom && !f.shyT && !f.species.junk && !isBoss(f.species) && canReach(f.species, h.y)) { best = f; near = d; }
  }
  if (best) { best.mood = "interested"; best.interestT = 0; h.quietT = 0; }
}

function updateFish(dt: number): void {
  const h = state.hook;
  const lureLive = (state.phase === "waiting" || state.phase === "sinking");

  for (let i = state.fish.length - 1; i >= 0; i--) {
    const f = state.fish[i]!;
    const s = f.species, boss = isBoss(s);

    if (f.phantom) {
      f.phantomLife -= dt;
      if (f.phantomLife <= 0) { state.fish.splice(i, 1); continue; }
    }

    f.burst = Math.max(0, f.burst - f.cruise * 1.6 * dt);
    f.speed = f.cruise + f.burst;
    f.jet = Math.max(0, f.jet - dt * 2.2);

    // Tail beat and fin flutter scale with how hard the creature is working.
    const effort = f.speed / (s.speed || 1);
    f.bodyPhase += dt * (3.0 + effort * 5.0);
    f.finPhase  += dt * (5.0 + effort * 4.0);
    f.blinkT -= dt;
    if (f.blinkT <= -0.12) { f.blink -= dt; if (f.blink <= 0) { f.blinkT = 0.12; f.blink = rand(2.5, 8); } }
    // Ambient idle puff-pulse while roaming — a slow, low-amplitude breathe
    // distinct from the full inflate the "spooked"/interested branch below fires.
    const pufferIdlePulse = (s.shape === "puffer" && f.mood === "roam")
      ? PUFFER_IDLE_PUFF_AMP * (0.5 + 0.5 * Math.sin(state.time * PUFFER_IDLE_PUFF_FREQ + f.bodyPhase))
      : 0;
    f.puff = lerp(f.puff, (s.shape === "puffer" && (f.mood === "spooked" || f.interestT > 0.1)) ? 1 : pufferIdlePulse,
                  Math.min(1, dt * 5));
    f.shyT = Math.max(0, f.shyT - dt);
    f.flinchT = Math.max(0, f.flinchT - dt);   // spook-transition startle, decays fast
    f.idleTicT = Math.max(0, f.idleTicT - dt); // species idle personality tic (e.g. a crab's dance step)

    let drive = 1;

    if (f.mood === "spooked") {
      f.spookT -= dt;
      // Bolt away from the lure, flat out.
      const awayX = f.x + (f.x - h.x), awayY = f.y + (f.y - h.y) * 0.4;
      steer(f, dt, awayX, awayY, TURN_RATE_SPOOKED);
      clampPitch(f, PITCH_SPOOKED);
      drive = 2.0;
      if (f.spookT <= 0) { f.mood = "roam"; newWaypoint(f); }

    } else if (f.mood === "interested" && lureLive && !(boss && bossLeaving())) {
      const d = Math.hypot(h.x - f.x, h.y - f.y) || 1;
      // Curious approach: slower and more deliberate the closer it gets, with a
      // burst of nerve each time the lure twitches.
      steer(f, dt, h.x, h.y, TURN_RATE_INTERESTED);
      clampPitch(f, PITCH_INTERESTED);
      drive = (Math.max(CONFIG.APPROACH, (s as Species).junk ? 0 : CONFIG.APPROACH_MIN / f.speed) + (h.jigT > 0 ? 0.75 : 0)) * (d < 90 ? 0.7 : 1);
      f.interestT += dt;

      // A giant only has to get its mouth to the lure, and it always takes it. Only one can: two may reach it in the same instant.
      if (!h.fish && d < CONFIG.STRIKE_DISTANCE + (boss ? s.length * 0.45 : 0) && f.interestT >= gear.interestDelay()) {
        // Phantom fish never reach mood "interested" while the lure is live
        // (jig()'s phantom branch only ever sets "spooked" — see spawnPhantom's
        // comment), so `s` here is always a real Species and `f` a RoamingFish.
        const realSpecies = s as Species;
        // Junk's bite chance is location-scaled (fix-junk-bite-rate), not the
        // species' own static bitePower field — see JUNK_BITE_POWER, config.ts.
        const bp = realSpecies.junk ? JUNK_BITE_POWER[state.location] : realSpecies.bitePower;
        if (boss || rng() < gear.bitePower(bp + CONFIG.TEASE_BITE * h.teased)) {
          const rf = f as RoamingFish;
          if (!boss) applyTrophySense(rf);                 // passive: it comes in heavier
          h.fish = rf; h.teased = 0; h.quietT = 0;
          state.fish.splice(i, 1);
          state.bite.timer = gear.reactWindow();
          addSplash(h.x, h.y, 6, 70);
          addBubbles(h.x, h.y, 6);
          sfxBite();
          buzzBite();
          setPhase("biting");
          continue;
        }
        h.teased++;
        f.mood = "roam"; f.interestT = 0; f.burst = f.cruise * 0.9; f.shyT = CONFIG.SHY_SECONDS;  // shied off
        newWaypoint(f);
      }
      if (f.interestT > 6 && !boss) { f.mood = "roam"; f.shyT = CONFIG.SHY_SECONDS; newWaypoint(f); }      // lost interest
      if (boss) { clampPitch(f, PITCH_ROAM * 0.6); drive = 1.5; }

    } else {
      f.mood = "roam";
      f.interestT = 0;

      f.wanderT -= dt;
      if (boss) { if (bossRoam(f)) { state.fish.splice(i, 1); continue; } }
      else if (f.wanderT <= 0 || Math.hypot(f.wanderX - f.x, f.wanderY - f.y) < 40) newWaypoint(f);

      let tx = f.wanderX, ty = f.wanderY;

      // Sardines and smelt shoal: pull gently toward same-species neighbours, but keep a
      // personal-space push so they never stack into one blob.
      if (s.id === "sardine" || s.id === "frost_smelt") {
        let cx = 0, cy = 0, n = 0, sx = 0, sy = 0;
        for (const o of state.fish) {
          if (o === f || o.species.id !== s.id || o.mood !== "roam") continue;
          const dx = o.x - f.x, dy = o.y - f.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 260 * 260) continue;
          cx += o.x; cy += o.y; n++;
          if (d2 < 62 * 62) { const d = Math.sqrt(d2) || 1; sx -= dx / d * 70; sy -= dy / d * 70; }
        }
        if (n > 0) { tx = lerp(tx, cx / n + sx, 0.55); ty = lerp(ty, cy / n + sy, 0.55); }
      }

      steer(f, dt, tx, ty, TURN_RATE_ROAM);
      clampPitch(f, boss ? PITCH_ROAM * 0.35 : PITCH_ROAM);
      drive = 0.85;

      if (!f.phantom && !state.guide && !f.shyT && canReach(s, h.y) && state.phase === "waiting" && !(boss && bossLeaving()) &&
          Math.hypot(h.x - f.x, h.y - f.y) < gear.biteRadius() + (boss ? s.length * 0.4 : 0)) {
        f.mood = "interested"; f.interestT = 0;
      }
    }

    // Crabs scuttle sideways along the bed; squid travel in pulse-jet surges.
    const isRoam = f.mood === "roam";
    if (s.shape === "crab") {
      clampPitch(f, PITCH_CRAB);
      f.y = lerp(f.y, clamp(f.y, s.depth[0], s.depth[1]), Math.min(1, dt * 4));
      drive *= CRAB_DRIVE_BASE + Math.abs(Math.sin(f.bodyPhase * CRAB_DRIVE_FREQ)) * CRAB_DRIVE_AMP;
      // Idle personality tic: an occasional sideways shuffle/dance step, purely
      // visual (see crabDanceOffset(), render-creatures.ts) — never while alarmed.
      if (isRoam && f.idleTicT <= 0 && rng() < CRAB_DANCE_CHANCE * dt) f.idleTicT = CRAB_DANCE_DURATION;
    } else if (s.shape === "squid") {
      if (f.jet <= 0 && rng() < dt * 1.6) f.jet = 1;
      drive *= SQUID_DRIVE_BASE + f.jet * SQUID_JET_MULT;
    } else if (s.shape === "jelly") {
      clampPitch(f, PITCH_JELLY);
      drive *= JELLY_DRIVE_BASE + Math.max(0, Math.sin(f.bodyPhase * JELLY_DRIVE_FREQ)) * JELLY_DRIVE_AMP;   // pulse, glide, pulse
      // Idle personality tic: a slow ambient rotation while adrift — read back
      // as an extra ctx.rotate() in drawCreature()/drawShadow(), render-creatures.ts.
      if (isRoam) f.idleSpin += dt * JELLY_IDLE_SPIN_RATE;
    } else if (s.shape === "ray") {
      drive *= RAY_DRIVE_BASE + Math.abs(Math.sin(f.bodyPhase * RAY_DRIVE_FREQ)) * RAY_DRIVE_AMP;      // wing beats
    } else if (s.shape === "shark") {
      drive *= SHARK_DRIVE_BASE + Math.sin(f.bodyPhase) * SHARK_DRIVE_AMP;        // relentless, barely varying
    }

    f.turnT = Math.max(0, (f.turnT ?? 0) - dt);
    const v = f.speed * drive * (1 - 0.9 * f.turnT / TURN_TIME);
    f.x += Math.cos(f.angle) * v * dt;
    f.y += Math.sin(f.angle) * v * dt;

    // Keep everything inside the water and inside its own band.
    f.y = clamp(f.y, CONFIG.WATER_TOP + 22, CONFIG.VH - 18);
    if (boss) { f.y = bossDepth(s as Species, f.y); continue; }   // it may swim in and out at the sides

    // At the edge of where it lives it turns round. Nothing comes or goes in plain sight:
    // one is replaced only once it has left the screen and still heads away.
    const out = f.x < 0 ? -f.x : f.x - CONFIG.VW;
    const past = f.x < s.range[0] * CONFIG.VW - s.length - 80 ? -1 : f.x > s.range[1] * CONFIG.VW + s.length + 80 ? 1 : 0;
    if (past && past === f.dir && out <= s.length + 60) {
      if (f.mood !== "spooked" && !f.phantom) { turnRound(f); newWaypoint(f); }
    } else if (out > s.length + 60 && (f.x < 0 ? -1 : 1) === f.dir) {
      if (f.phantom || state.fish.length > CONFIG.FISH_COUNT) { state.fish.splice(i, 1); continue; }   // drifted through, or the wanted fish made one too many
      if (f.mood === "spooked" || rng() < 0.5) state.fish[i] = spawnFish(true); else { turnRound(f); newWaypoint(f); }
    }
  }

  while (state.fish.length < CONFIG.FISH_COUNT) state.fish.push(spawnFish(true));
  const wanted = inRound() ? missingWanted() : null;      // it got away: another swims in
  if (wanted) state.fish.push(spawnFish(true, wanted));
}

function updateEffects(dt: number): void {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i]!;
    p.life -= dt;
    if (p.life <= 0) { state.particles.splice(i, 1); continue; }
    if (p.ring) { p.r += RIPPLE_EXPAND_SPEED * dt; continue; }   // grows in place, never drifts
    p.vy += (p.float ? -30 : 420) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const u = state.popups[i]!;
    u.t += dt; u.y -= 42 * dt;
    if (u.t >= u.life) state.popups.splice(i, 1);
  }
  for (let i = state.pulses.length - 1; i >= 0; i--) {
    state.pulses[i]!.t += dt;
    if (state.pulses[i]!.t > 0.9) state.pulses.splice(i, 1);
  }
  tickAutoChum(dt);
  state.ink = Math.max(0, state.ink - dt * 0.6);
  state.comboPopT += dt;
  state.shakeMag = Math.max(0, state.shakeMag - SHAKE_DECAY * dt);
  // Achievement toasts run one at a time so a burst still reads.
  if (state.unlockQueue.length && toastFits()) {
    state.unlockQueue[0]!.t += dt;
    if (state.unlockQueue[0]!.t > 3.4) state.unlockQueue.shift();
  }
  updateRig(dt);
}

/* The rod's own reaction to line tension — eased so it settles into its bend
   while a fight is on and relaxes back to the resting curve afterwards,
   rather than snapping between the two. Strain itself already eases (see
   the "reeling" case below), so only the bend needs its own smoothing here;
   render-scene.ts's getRodTip() reads state.rodBend and never writes it. */
function updateRig(dt: number): void {
  const r = state.reel;
  const target = (state.phase === "reeling" && r)
    ? runBend(r) ?? clamp(ROD_BEND_BASE + r.strain * (1 - ROD_BEND_BASE), 0, 1)
    : 0;
  state.rodBend += (target - state.rodBend) * Math.min(1, dt * ROD_BEND_EASE);
  // He draws the rod back as the meter fills, and whips it over as he lets go.
  const p = state.phase === "aiming" ? state.cast.power : 0;
  // A catch is heaved up and then held there, with the rod bowed under it.
  const b = state.phase === "resolving" && state.banner?.landed && !state.banner.boss ? state.banner : null, heft = b ? clamp(Math.log10(1 + (b.kg ?? 0)) / 2.1, 0, 1) : 0;
  swingRod(dt, p > 0 ? 0.3 + 0.7 * p : b ? (b.t < 0 ? 0.38 : 0.30) - 0.04 * heft : 0, state.phase === "casting" ? state.hook.castT : null,
           b ? 0.18 + 0.72 * heft : r ? 0.5 + 0.4 * r.strain : 0);
}

/* The Phantom's own clock — a rare, oversized shadow with no bite, no stats,
   and no logbook entry. Only ticks while a round is actually underway, same
   as tickTimer, so it can never spawn while the shop or logbook is open. */
function tickPhantom(dt: number): void {
  if (!state.round.started) return;
  state.phantomIn -= dt;
  if (state.phantomIn > 0) return;
  state.phantomIn = rand(CONFIG.PHANTOM_MIN_GAP, CONFIG.PHANTOM_MAX_GAP);
  if (state.fish.some(f => f.phantom)) return;   // only ever one at a time
  state.fish.push(spawnPhantom());
}

/* Weather's own clock — independent of the day/night cycle (isNight() drifts
   off state.time and never resets; this flips a persistent on/off flag
   instead of a one-shot spawn). Ticks unconditionally, same as state.time
   itself just above update()'s early returns, so a storm can start or end
   while the title/shop screens are up rather than only mid-round.
   rainAlpha eases toward the new state rather than snapping, the same
   pattern updateRig() uses for state.rodBend. */
function tickWeather(dt: number): void {
  state.weatherT -= dt;
  if (state.weatherT <= 0) {
    if (state.weather === "clear") {
      state.weather = "storm";
      state.weatherT = rand(CONFIG.STORM_MIN_DURATION, CONFIG.STORM_MAX_DURATION);
      if (inRound()) addPopup(CONFIG.VW / 2, 250, "A storm is rolling in...", "#bcd6ff");
    } else {
      state.weather = "clear";
      state.weatherT = rand(CONFIG.STORM_MIN_GAP, CONFIG.STORM_MAX_GAP);
    }
  }
  const target = isStorm() ? 1 : 0;
  state.rainAlpha += (target - state.rainAlpha) * Math.min(1, dt * CONFIG.STORM_FADE_RATE);
}

function tickTimer(dt: number): void {
  if (!state.round.started) return;
  if ((state.phase === "biting" || state.phase === "reeling") && bossOnLine()) return;   // the clock waits for a giant
  state.round.timeLeft -= dt;
  if (state.round.timeLeft > 0) return;
  state.round.timeLeft = 0;
  // An in-progress fight is always allowed to finish (FR-009).
  if (state.phase === "reeling" || state.phase === "resolving") state.round.endPending = true;
  else endRound();
}

/** Never lets a press or a swipe survive into the next frame. */
function dropEdges(): void { input.justPressed = input.justReleased = false; input.swipe = input.swipeY = 0; }

export function update(dt: number): void {
  state.time += dt;
  state.titleEnterT += dt;      // elapsed-time counters for one-shot entrance animations —
  state.coinFlyT += dt;         // always advance; render() clamps the ratio it actually uses
  tickWeather(dt);              // ambient, like the day/night clock — ticks regardless of phase

  // The logbook, the options, the pause menu and a phone held upright all stop
  // the round where it is.
  if (state.phase === "paused" || state.logOpen || state.settingsOpen || state.needsRotate) {
    dropEdges();
    return;
  }

  updateFish(dt);
  updateEffects(dt);

  tickTreasure(dt);
  if (!inRound()) { dropEdges(); return; }   // menus: see ui.ts

  if (!state.guide && !revealing() && !hauling()) {      // the clock and the extras wait for the guide, and for a new fish
    tickTimer(dt);
    tickPhantom(dt);
    tickChest(dt);
    tickBoss(dt);
  }
  const h = state.hook;
  h.cooldown = Math.max(0, h.cooldown - dt);
  h.jigT = Math.max(0, h.jigT - dt);

  switch (state.phase) {
    case "aiming": {
      hangLure(dt);
      // Power sweeps up and back down; release at the distance you want.
      if (input.pressed) {
        state.cast.power += state.cast.dir * CONFIG.CHARGE_SPEED * dt;
        if (state.cast.power >= 1) { state.cast.power = 1; state.cast.dir = -1; }
        if (state.cast.power <= 0) { state.cast.power = 0; state.cast.dir = 1; }
      }
      consumePress();
      if (consumeRelease() && state.cast.power > 0.02) launchCast();
      break;
    }

    case "casting": {
      const was = h.castT; h.castT += dt;
      const t = clamp((h.castT - RELEASE) / (CONFIG.CAST_SECONDS - RELEASE), 0, 1);
      if (h.castT < RELEASE) { const at = hangPoint(); h.x = at.x; h.y = at.y + LURE_RING; break; }      // still on the rod
      if (was < RELEASE) { flying.fromX = h.x; flying.fromY = h.y; }
      const at = flight(flying.fromX, flying.fromY, h.targetX, t), next = flight(flying.fromX, flying.fromY, h.targetX, t + 0.02);
      h.x = at.x; h.y = at.y; flyFloat(h.x, h.y, next.x - at.x, next.y - at.y, t);
      if (t >= 1) {
        h.x = h.targetX; h.y = CONFIG.WATER_TOP;
        addCrown(h.x, 0.45);
        addSplash(h.x, CONFIG.WATER_TOP, 14, 130);
        addRipple(h.x, CONFIG.WATER_TOP);
        sfxSplash(); flying.on = false;
        setPhase("sinking");
      }
      break;
    }

    case "sinking": {
      const deep = h.y - CONFIG.WATER_TOP;
      h.y = Math.min(h.targetY, h.y + CONFIG.SINK_SPEED * dt);
      // The line comes down on the water after it, from the float back to the rod.
      for (const k of [0.16, 0.34, 0.52]) if (deep < 190 * k && h.y - CONFIG.WATER_TOP >= 190 * k) addRipple(h.x - (h.x - CONFIG.ROD_X) * k, CONFIG.WATER_TOP, 0.35);
      consumePress(); consumeRelease();
      if (h.y >= h.targetY - 0.5) setPhase("waiting");
      break;
    }

    case "waiting": {
      if (input.dy !== 0) {
        h.targetY = clamp(h.targetY + input.dy * CONFIG.DEPTH_SPEED * dt,
                          CONFIG.WATER_TOP + 60, CONFIG.VH - 26);
      }
      if (input.dx !== 0) {
        h.targetX = clamp(h.targetX + input.dx * CONFIG.REEL_SPEED * dt,
                          CONFIG.CAST_MIN_X - 120, CONFIG.CAST_MAX_X);
      }
      h.x = lerp(h.x, h.targetX, Math.min(1, dt * 6));
      h.y = lerp(h.y, h.targetY - (h.jigT > 0 ? 26 * (h.jigT / 0.32) : 0), Math.min(1, dt * 8));

      h.stillT = input.dx || input.dy ? 0 : h.stillT + dt;
      if (consumePress()) jig();
      drawCurious(dt);
      consumeRelease();

      // Reeled all the way back to the dock — recast.
      if (h.targetX <= CONFIG.CAST_MIN_X - 118) {
        state.cast.power = 0; state.cast.dir = 1;
        setPhase("aiming"); jerk(5);                       // he lifts it out of the water
      }
      break;
    }

    case "biting": {
      state.bite.timer -= dt;
      h.y = h.targetY + Math.sin(state.time * 34) * 8;
      consumeRelease();
      if (consumePress()) { startReel(h.fish!); jerk(9); addSplash(h.x, CONFIG.WATER_TOP, 7, 90); break; }      // he strikes, hard
      if (state.bite.timer <= 0) {
        const f = h.fish;
        loseFish(f ? f.species : null, "It got away…", "Too slow on the strike", false);
      }
      break;
    }

    case "reeling": {
      const r = state.reel!;
      const fish = h.fish!;
      const s = fish.species;
      r.fightTime += dt;

      // A hooked fish's on-screen wriggle tracks the fight's live STRAIN — more
      // tension reads as more visible struggle, not a flat-rate thrash. Read
      // back directly in drawLineAndHook(), render-line.ts.
      fish.bodyPhase += dt * (REEL_WRIGGLE_BODY_BASE + r.strain * REEL_WRIGGLE_BODY_STRAIN_MULT);
      fish.finPhase  += dt * (REEL_WRIGGLE_FIN_BASE  + r.strain * REEL_WRIGGLE_FIN_STRAIN_MULT);

      r.grace = Math.max(0, (r.grace ?? 0) - dt);
      if (tickJump(r, dt) || tickMove(r, dt) || tickFeat(r, dt)) { consumePress(); consumeRelease(); break; }   // the bars hold still for these

      // Marker: held pulls up, released drops.
      r.vel += (input.pressed ? CONFIG.REEL_LIFT : -CONFIG.REEL_GRAVITY) * dt;
      r.vel *= Math.pow(CONFIG.REEL_DAMP, dt * 60);
      r.marker += r.vel * dt;
      if (r.marker < 0) { r.marker = 0; r.vel *= -0.25; }
      if (r.marker > 1) { r.marker = 1; r.vel *= -0.25; }

      // Special move on a timer, then settle back to the creature's baseline.
      r.lungeIn -= dt;
      if (r.lungeIn <= 0) { r.lungeIn = s.lungeEvery * rand(0.8, 1.25); creatureTrait(r, s); }
      r.lungeT = Math.max(0, r.lungeT - dt);
      r.flash = Math.max(0, r.flash - dt);
      if (r.lungeT === 0) {
        r.zoneWidth = lerp(r.zoneWidth, r.baseWidth, Math.min(1, dt * 3));
        r.zoneSpeed = lerp(r.zoneSpeed, r.baseSpeed, Math.min(1, dt * 3));
      }

      if (r.boss) tickBossFight(r, dt);
      tickRun(r, dt);

      // Zone: bounces, with a chance to reverse so it cannot be memorized.
      if (!featStill(r)) r.zone += r.zoneDir * r.zoneSpeed * dt;
      const half = r.zoneWidth / 2;
      if (r.zone < half) { r.zone = half; r.zoneDir = 1; }
      if (r.zone > 1 - half) { r.zone = 1 - half; r.zoneDir = -1; }
      if (rng() < 0.6 * dt * (s.points >= 80 ? 2 : 1)) r.zoneDir *= -1;

      // Fill speed, snap speed and recovery are all species-scaled: a sardine
      // fills fast and barely strains, an angler crawls and punishes instantly.
      const pace = runPace(r) * featPace(r);
      const inZone = Math.abs(r.marker - r.zone) <= half;
      state.effects.grip = Math.max(0, state.effects.grip - dt);
      r.inZoneT = inZone ? r.inZoneT + dt : 0;       // Power Haul momentum, lost on a slip
      if (inZone) {
        r.progress = Math.min(1, r.progress + CONFIG.PROGRESS_RATE * r.pull * haulBonus(r) * pace * dt);
        r.strain = Math.max(0, r.strain - (CONFIG.STRAIN_RECOVER / r.grip) * pace * dt);
      } else if (state.effects.grip <= 0 && !r.grace) {          // Iron Grip's grace period
        r.strain = Math.min(1, r.strain + CONFIG.STRAIN_RATE * r.grip * pace * dt);
        if (r.strain > 0.01) r.neverStrained = false;
      }
      // A giant is held in mid water, so it clears both the bed and the surface.
      h.y = r.boss ? lerp(h.y, lerp(Math.min(h.targetY, 500), CONFIG.WATER_TOP + 70, r.progress), Math.min(1, dt * 4))
         : r.settle ? lerp(h.y, lerp(h.targetY, CONFIG.WATER_TOP + 30, r.progress), Math.min(1, dt * 4))   // eases back after a leap or a move
                   : lerp(h.targetY, CONFIG.WATER_TOP + 30, r.progress);
      buzzStrain(r.strain, state.time);

      if (r.progress >= 1) {
        const mult = comboMult();
        const clean = r.neverStrained && !s.junk;
        const base = pointsFor(fish) * lookMult(fish.look);
        const pts = Math.round(base * (s.junk ? 1 : mult) * (clean ? CONFIG.CLEAN_CATCH_MULT : 1));
        const title = r.boss ? "Giant landed!"
                    : s.junk ? "Junk!"
                    : fish.look ? RARE[fish.look].title
                    : (fish.sizeT >= TROPHY_SIZE_THRESHOLD ? "Trophy catch!" : "Landed!");
        resolveCatch(s, true, title,
          s.junk ? "Worth nothing" : "",
          pts, fish.kg, clean, fish.look, r.fightTime);
      } else if (r.strain >= 1 && !tryIronGrip()) {
        loseFish(s, r.boss ? "It got away" : "Line snapped!",
                 r.boss ? "Nothing lost but the fight" : "Keep the yellow mark on the fish", true);
      }
      consumePress(); consumeRelease();
      break;
    }

    case "resolving": {
      const b = state.banner!, was = b.t;
      b.t += dt;
      hangLure(dt);
      if (b.reveal) {
        if (was >= 0 && was < REVEAL_TURN && consumePress()) b.t = REVEAL_TURN;      // the first tap shows it, the next moves on
        if (was < REVEAL_STAMP && b.t >= REVEAL_STAMP) sfxTap();
      }
      const stay = b.boss ? BOSS_BANNER_SECONDS : b.stay ?? CONFIG.BANNER_SECONDS;
      const skip = consumePress() && b.t >= (b.reveal ? REVEAL_TURN : 0) + CONFIG.BANNER_TAP * (b.boss || b.reveal ? 3 : 1);   // the long ones hold on a little
      consumeRelease();
      if (skip) letGo();                                   // this tap is not the next cast
      if (skip || b.t >= stay) {
        state.banner = null;
        if (state.round.endPending || state.round.timeLeft <= 0) endRound();
        else { state.cast.power = 0; state.cast.dir = 1; setPhase("aiming"); }
      }
      break;
    }
  }

  tendFloat(dt);
  tickGuide(dt);
  tickGoals(dt);
  dropEdges();
}
