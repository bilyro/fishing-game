import { BOSS_IDS, JUMPERS, MOVERS, RUNNERS, FEATS } from "./config";
import type { AnySpecies, FeatKind } from "./types";

/* -------------------------------- TRICKS ---------------------------------
   What a creature does in a fight and the answer to it, in words, for the
   logbook and the help page. The rules are in runs.ts, jumps.ts, moves.ts and feats.ts. */

export interface Trick { does: string; answer: string; }

const MOVE_WORDS: Record<"crab" | "ray" | "squid" | "puffer", Trick> = {
  crab: { does: "Grips a rock", answer: "Tap three times" },
  ray: { does: "Sticks to the sand", answer: "Hold steady" },
  squid: { does: "Hides in ink", answer: "Tap it as it comes out" },
  puffer: { does: "Puffs up", answer: "Let go and wait" }
};

const FEAT_WORDS: Record<FeatKind, Trick> = {
  spark: { does: "Sparks up the line", answer: "Let go" },
  dark: { does: "Puts the lights out", answer: "Follow its lamp" },
  shake: { does: "Shakes its head", answer: "Swipe back, twice" },
  dive: { does: "Dives deep", answer: "Swipe up" },
  fade: { does: "Turns invisible", answer: "Hold the spot" },
  mud: { does: "Stirs up mud", answer: "Wipe left and right" },
  gulp: { does: "Takes a big gulp", answer: "Hold on tight" },
  wave: { does: "Sends a big wave", answer: "Let go until it passes" },
  freeze: { does: "Freezes the line", answer: "Tap three times" },
  wriggle: { does: "Wriggles", answer: "Tap twice" },
  hole: { does: "Hides in the coral", answer: "Tap when it peeks out" },
  pulse: { does: "Pulses", answer: "Tap on the beat" },
  sting: { does: "Stings", answer: "Let go" },
  chew: { does: "Chews the line", answer: "Tap four times" },
  ghost: { does: "Splits in two", answer: "Swipe to the light" },
  snap: { does: "Snaps at the line", answer: "Tap as each ring closes" },
  roll: { does: "Rolls up in the line", answer: "Swipe left and right" },
  circle: { does: "Swims in circles", answer: "Hold on tight" },
  sleep: { does: "Falls asleep", answer: "Swipe up, twice" },
  charge: { does: "Charges at you", answer: "Tap four times" }
};

/** Null for one that only pulls. */
export function trickOf(s: Pick<AnySpecies, "id">): Trick | null {
  const feat = FEATS[s.id];
  if (feat) return FEAT_WORDS[feat];
  const move = MOVERS[s.id], jumps = JUMPERS.includes(s.id), runs = RUNNERS.includes(s.id);
  if (move) return s.id === "lionfish" ? { ...MOVE_WORDS.puffer, does: "Too spiky to pull" } : MOVE_WORDS[move];
  if (jumps && runs) return { does: "Runs and jumps", answer: "Swipe back, then let go in the air" };
  if (jumps) return { does: "Jumps", answer: "Let go in the air" };
  return runs ? { does: "Runs", answer: "Swipe the other way" } : null;
}

/** The help page: an example of each, and who else does it. */
export const TRICK_CARDS: readonly { id: string; title: string; answer: string; who: string }[] = [
  { id: "northern_pike", title: "RUNS", answer: "Swipe the other way", who: "Trout, marlin, pike" },
  { id: "ray", title: "JUMPS", answer: "Let go in the air", who: "Trout, marlin, manta" },
  { id: "crab", title: "GRIPS A ROCK", answer: MOVE_WORDS.crab.answer, who: "Crabs" },
  { id: "squid", title: "HIDES IN INK", answer: MOVE_WORDS.squid.answer, who: "Squid, octopus" },
  { id: "stingray", title: "STICKS TO SAND", answer: MOVE_WORDS.ray.answer, who: "Stingray, sea star" },
  { id: "puffer", title: "PUFFS UP", answer: MOVE_WORDS.puffer.answer, who: "Pufferfish, lionfish" }
];

/** The page after it: everyone with a feat of their own, giants last. */
export const FEAT_CARDS: readonly string[] = [...Object.keys(FEATS).filter((id) => !(BOSS_IDS as readonly string[]).includes(id)), ...BOSS_IDS];
