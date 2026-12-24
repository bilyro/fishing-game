import { JUMPERS, MOVERS, RUNNERS } from "./config";
import type { AnySpecies } from "./types";

/* -------------------------------- TRICKS ---------------------------------
   What a creature does in a fight and the answer to it, in words, for the
   logbook and the help page. The rules are in runs.ts, jumps.ts and moves.ts. */

export interface Trick { does: string; answer: string; }

const MOVE_WORDS: Record<"crab" | "ray" | "squid" | "puffer", Trick> = {
  crab: { does: "Grips a rock", answer: "Tap three times" },
  ray: { does: "Sticks to the sand", answer: "Hold steady" },
  squid: { does: "Hides in ink", answer: "Tap it as it comes out" },
  puffer: { does: "Puffs up", answer: "Let go and wait" }
};

/** Null for one that only pulls. */
export function trickOf(s: Pick<AnySpecies, "id">): Trick | null {
  const move = MOVERS[s.id], jumps = JUMPERS.includes(s.id), runs = RUNNERS.includes(s.id);
  if (move) return s.id === "lionfish" ? { ...MOVE_WORDS.puffer, does: "Too spiky to pull" } : MOVE_WORDS[move];
  if (jumps && runs) return { does: "Runs and jumps", answer: "Swipe back, then let go in the air" };
  if (jumps) return { does: "Jumps", answer: "Let go in the air" };
  return runs ? { does: "Runs", answer: "Swipe the other way" } : null;
}

/** The help page: an example of each, and who else does it. */
export const TRICK_CARDS: readonly { id: string; title: string; answer: string; who: string }[] = [
  { id: "tigershark", title: "RUNS", answer: "Swipe the other way", who: "Sharks, marlin, eels" },
  { id: "ray", title: "JUMPS", answer: "Let go in the air", who: "Trout, marlin, manta" },
  { id: "crab", title: "GRIPS A ROCK", answer: MOVE_WORDS.crab.answer, who: "Crabs" },
  { id: "squid", title: "HIDES IN INK", answer: MOVE_WORDS.squid.answer, who: "Squid, octopus" },
  { id: "stingray", title: "STICKS TO SAND", answer: MOVE_WORDS.ray.answer, who: "Stingray" },
  { id: "puffer", title: "PUFFS UP", answer: MOVE_WORDS.puffer.answer, who: "Pufferfish, lionfish" }
];
