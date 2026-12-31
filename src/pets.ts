import { sfxBuy, sfxWhiff } from "./audio";
import { state } from "./state";
import { persist } from "./storage";
import type { Outfit } from "./outfits";
import type { Banner, Phase } from "./types";

/* --------------------------------- PETS ----------------------------------
   Company on the dock, only for looks: buying one, calling it out, and which
   way it sits for whatever is happening.                                   */

export type PetPose = "idle" | "tilt" | "alert" | "happy" | "sad" | "sleep";

export interface PetScene { phase: Phase; prevPhase: Phase; banner: Banner | null; night: boolean; }

/** A catch or a loss comes first, then a fish on the line; at night it sleeps when nothing is going on. */
export function petPose(s: PetScene): PetPose {
  const phase = s.phase === "paused" ? s.prevPhase : s.phase;
  if (s.banner) return !s.banner.landed ? "sad" : s.banner.species && "junk" in s.banner.species && s.banner.species.junk ? "tilt" : "happy";
  if (phase === "biting" || phase === "reeling") return "alert";
  return s.night && (phase === "ready" || phase === "shop" || phase === "over") ? "sleep" : "idle";
}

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
