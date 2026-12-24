import { sfxBuy, sfxWhiff } from "./audio";
import { state } from "./state";
import { persist } from "./storage";
import type { Outfit } from "./outfits";
import type { Banner, Phase } from "./types";

/* --------------------------------- PETS ----------------------------------
   Company on the dock, only for looks: buying one, calling it out, and which
   way it sits for whatever is happening.                                   */

export type PetPose = "idle" | "tilt" | "alert" | "happy" | "sad" | "sleep";

/** The order of the frames in every pet's picture: art/pets.ts draws them so. */
export const PET_FRAMES: Record<PetPose | "blink" | "habit", readonly number[]> = {
  idle: [0, 1, 2, 3], blink: [4], habit: [5, 6], tilt: [7], alert: [8, 9], happy: [10, 11], sad: [12], sleep: [13, 14]
};
const PACE: Record<PetPose, number> = { idle: 2.2, tilt: 1, alert: 3, happy: 6, sad: 1, sleep: 0.8 };
const BLINK_EVERY = 4.7, BLINK_FOR = 0.14, HABIT_EVERY = 8.3, HABIT_FOR = 0.9, HOP = 5, HOP_RATE = 9;

export interface PetScene { phase: Phase; prevPhase: Phase; banner: Banner | null; night: boolean; }

/** A catch or a loss comes first, then a fish on the line; at night it sleeps when nothing is going on. */
export function petPose(s: PetScene): PetPose {
  const phase = s.phase === "paused" ? s.prevPhase : s.phase;
  if (s.banner) return !s.banner.landed ? "sad" : s.banner.species && "junk" in s.banner.species && s.banner.species.junk ? "tilt" : "happy";
  if (phase === "biting" || phase === "reeling") return "alert";
  return s.night && (phase === "ready" || phase === "shop" || phase === "over") ? "sleep" : "idle";
}

/** The frame to show `t` seconds in. Sitting quietly it also blinks and fidgets. */
export function petFrame(pose: PetPose, t: number): number {
  if (pose === "idle") {
    if (t % BLINK_EVERY < BLINK_FOR) return PET_FRAMES.blink[0]!;
    const h = t % HABIT_EVERY;
    if (h < HABIT_FOR) return PET_FRAMES.habit[Math.floor(h / HABIT_FOR * 4) % 2]!;
  }
  const f = PET_FRAMES[pose];
  return f[Math.floor(t * PACE[pose]) % f.length]!;
}

/** How high off the boards a happy pet has hopped. */
export const petLift = (pose: PetPose, t: number): number => pose === "happy" ? Math.abs(Math.sin(t * HOP_RATE)) * HOP : 0;

/** Buys a new pet and puts it on the dock. */
export function buyPet(o: Outfit): boolean {
  if (state.pets.owned[o.id] || state.coins < o.cost) { sfxWhiff(); return false; }
  state.coins -= o.cost;
  state.pets.owned[o.id] = true;
  state.pets.out = o.id;
  persist();
  sfxBuy();
  return true;
}

/** Calls an owned pet out, or sends the one that is out home. */
export function callPet(id: string): void {
  if (!state.pets.owned[id]) return;
  state.pets.out = state.pets.out === id ? "" : id;
  persist();
}
