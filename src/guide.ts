import { visitGoals } from "./achievements";
import { CONFIG, SPECIES, sizeFactor } from "./config";
import { state } from "./state";
import { gear } from "./gear";
import { persist } from "./storage";
import { pickWanted, rollChest } from "./bonus";
import { spawnFish, stockLake } from "./spawn";
import { clamp } from "./util";
import type { Location, RoamingFish } from "./types";

/* ---------------------------- THE FIRST ROUND -----------------------------
   A new player learns by doing: cast, find, jig, strike, reel. One easy fish
   is looked after here so there is no way to lose it or to get stuck: it
   waits near the bait, the strike never times out, the line cannot snap, and
   a player who does nothing still gets it to come. The clock waits too.
   render-guide.ts says what to do; this only decides which step it is.      */

export type GuideStep = "cast" | "move" | "jig" | "wait" | "bite" | "reel" | "done";

/** How far from the bait the fish first waits, and how near counts as there. */
const AWAY = 300, NEAR = 150, SLACK = 50;
/** Seconds before the fish helps out a player who has not moved, or not jigged. */
const HELP_MOVE = 14, HELP_JIG = 10;
/** The line never strains past this: short of the red warning flash. */
const MAX_STRAIN = 0.6;
/** The catch creeps up by itself, so even a player who never gets it lands the fish. */
const REEL_HELP = 0.03;
/** Seconds the first catch stays up, so it can be read. */
const SHOW_OFF = 3.5;

let pupil: RoamingFish | null = null;
let called = false;                               // it has noticed the bait
let spot: { x: number; y: number } | null = null; // where it waits, chosen at each cast

let home: Location = "dock";                      // where the player was fishing before

/** The fish the guide is about, for the arrow that points it out. */
export const guideFish = (): RoamingFish | null => pupil && state.fish.includes(pupil) ? pupil : null;

function newPupil(): RoamingFish {
  const f = spawnFish(false, SPECIES.find((s) => s.id === "sardine")!);
  f.look = null; f.kg = 0.18; f.sizeT = sizeFactor(f);
  f.x = 720; f.y = 420;
  state.fish[0] = f;
  return f;
}

/** Turns a round that has just started into the guided one. */
export function beginGuide(): void {
  const r = state.round;
  home = state.location; state.location = "dock";
  state.guide = { step: "cast", t: 0 };
  state.weather = "clear"; state.rainAlpha = 0;
  r.wanted = null; r.chest = null; r.chestIn = null; r.bossAt = null;
  stockLake(); visitGoals();
  pupil = newPupil(); called = false; spot = null;
}

/** The round is over: back to where the player was before the guide. */
export function leaveGuide(): void {
  state.guide = null;
  if (home !== "dock") { state.location = home; home = "dock"; stockLake(); visitGoals(); }
}

/** Finished or skipped: it is not offered again, and the round becomes an ordinary one. */
export function endGuide(): void {
  if (!state.guide) return;
  state.guide = null; state.guided = true;
  pupil = null;
  state.round.wanted = pickWanted(state.location, null);
  state.round.chestIn = rollChest();
  state.goalsT = CONFIG.GOALS_SECONDS;
  persist();
}

function setStep(step: GuideStep): void {
  const g = state.guide!;
  if (g.step !== step) { g.step = step; g.t = 0; }
}

/** Runs after the round's own rules each frame, and has the last word. */
export function tickGuide(dt: number): void {
  const g = state.guide;
  if (!g) return;
  g.t += dt;
  state.weather = "clear"; state.weatherT = Math.max(state.weatherT, 5);   // no storm may roll in

  if (g.step === "done") { if (state.phase !== "resolving") endGuide(); return; }
  if (state.phase === "resolving" && state.banner?.landed) {
    state.guided = true; persist();               // learnt, even if the app closes now
    state.banner.stay = SHOW_OFF;
    setStep("done");
    return;
  }

  for (const f of state.fish) if (f !== pupil && f.mood === "interested") { f.mood = "roam"; f.interestT = 0; }

  if (state.phase === "biting") { state.bite.timer = gear.reactWindow(); setStep("bite"); return; }
  if (state.phase === "reeling") {
    state.reel!.strain = Math.min(state.reel!.strain, MAX_STRAIN);
    state.reel!.progress = Math.min(1, state.reel!.progress + REEL_HELP * dt);
    setStep("reel");
    return;
  }

  if (!pupil || !state.fish.includes(pupil)) { pupil = newPupil(); called = false; spot = null; }
  const f = pupil, h = state.hook;
  if (state.phase === "aiming") { called = false; spot = null; f.mood = "roam"; setStep("cast"); return; }

  if (!spot) {                                    // a new cast: wait off to the roomier side
    spot = { x: clamp(h.targetX + (h.targetX > 700 ? -AWAY : AWAY), 430, 1180), y: h.targetY - 40 };
    f.x = spot.x; f.y = spot.y;
  }
  const inWater = state.phase === "waiting";
  if (f.mood === "interested") called = true;     // a jig reached it
  if (inWater && g.step === "jig" && g.t > HELP_JIG) called = true;

  if (called) {
    f.mood = "interested";                        // it never shies off or loses interest
    f.interestT = Math.min(f.interestT, 2);
    const k = Math.min(1, dt * 0.9);
    f.x += (h.x - f.x) * k; f.y += (h.y - f.y) * k;
    setStep("wait");
    return;
  }

  if (inWater && g.step === "move" && g.t > HELP_MOVE) {   // it drifts over by itself
    spot.x += clamp(h.x - spot.x, -60 * dt, 60 * dt); spot.y += clamp(h.y - spot.y, -60 * dt, 60 * dt);
  }
  const k = Math.min(1, dt * 3);
  f.mood = "roam";
  f.x += (spot.x + Math.sin(state.time * 1.3) * 14 - f.x) * k;
  f.y += (spot.y + Math.sin(state.time * 2.1) * 6 - f.y) * k;
  f.angle = h.x >= f.x ? 0 : Math.PI; f.dir = h.x >= f.x ? 1 : -1;
  // Some slack once there, so a fish swaying on the edge cannot flicker the step (and a jig still reaches).
  setStep(inWater && Math.hypot(h.x - f.x, h.y - f.y) < NEAR + (g.step === "jig" ? SLACK : 0) ? "jig" : "move");
}
