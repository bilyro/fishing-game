/* ------------------------------- TUNE ------------------------------------
   The sums behind the sound, with no audio in them so they can be tested:
   each place's key and chords, the melody written over them, and how often
   the reel clicks and the phone buzzes.                                     */

import type { Location, Species } from "./types";

export const midiHz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

export interface Song {
  bpm: number; lead: "pluck" | "bell";
  scale: readonly number[];               // pitch classes in key
  chords: readonly (readonly number[])[]; // midi notes, one chord a bar
  range: readonly [number, number];       // the melody's lowest and highest note
}

export const SONGS: Record<Location, Song> = {
  // C major: home, warm and unhurried.
  dock: { bpm: 72, lead: "pluck", scale: [0, 2, 4, 5, 7, 9, 11], range: [67, 84],
    chords: [[48, 55, 62, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 59, 64],
             [48, 55, 59, 64], [40, 47, 55, 62], [41, 48, 57, 64], [43, 50, 55, 60]] },
  // D major: a step brighter and a little quicker.
  reef: { bpm: 82, lead: "pluck", scale: [2, 4, 6, 7, 9, 11, 1], range: [69, 86],
    chords: [[50, 57, 62, 66], [47, 54, 57, 62], [43, 50, 54, 59], [45, 52, 61, 66],
             [50, 57, 61, 66], [42, 49, 57, 64], [43, 50, 59, 66], [45, 52, 57, 61]] },
  // A minor: slow bells over deep water.
  channel: { bpm: 56, lead: "bell", scale: [9, 11, 0, 2, 4, 5, 7], range: [64, 81],
    chords: [[45, 52, 59, 60], [41, 48, 52, 57], [38, 45, 53, 60], [40, 47, 55, 62],
             [45, 52, 55, 60], [48, 55, 59, 64], [41, 48, 57, 64], [40, 47, 57, 59]] },
  // G major: slow, clear bells over the snow.
  ice: { bpm: 63, lead: "bell", scale: [7, 9, 11, 0, 2, 4, 6], range: [67, 84],
    chords: [[43, 50, 59, 66], [40, 47, 55, 62], [48, 55, 59, 64], [50, 57, 62, 66],
             [43, 50, 57, 59], [47, 54, 57, 62], [48, 55, 62, 64], [50, 57, 60, 66]] }
};

export interface MelodyNote { bar: number; beat: number; midi: number; len: number; }
export type Section = "tune" | "high" | "rest";
/** The order the eight-bar sections come round in. */
export const FORM: readonly Section[] = ["rest", "tune", "tune", "rest", "high", "tune"];

const RHYTHMS: readonly (readonly (readonly [number, number])[])[] = [
  [[0, 1.5], [1.5, 0.5], [2, 2]],
  [[0, 1], [1, 1], [2, 2]],
  [[0, 2], [2.5, 0.5], [3, 1]],
  [[0, 0.5], [0.5, 0.5], [1, 1], [2, 2]],
  [[1, 1], [2, 2]],
  [[0, 3]]
];

/** Eight bars of new melody. Strong beats sit on the chord, the rest walk the
    scale in small steps, and the second half picks up the first one's rhythm. */
export function writeMelody(song: Song, section: Section, rand: () => number): MelodyNote[] {
  if (section === "rest") return [];
  const lift = section === "high" ? 3 : 0, [lo, hi] = song.range, notes: number[] = [];
  for (let m = lo; m <= hi; m++) if (song.scale.includes(m % 12)) notes.push(m);
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(rand() * a.length)]!;
  const first = pick(RHYTHMS), second = pick(RHYTHMS), answer = pick(RHYTHMS);
  const rhythms = [first, second, answer, [[0, 3]] as const, first, second, answer, [[0, 3]] as const];
  const out: MelodyNote[] = [];
  let at = Math.min(notes.length - 1, 2 + lift + Math.floor(rand() * 3));
  rhythms.forEach((rhythm, bar) => {
    if (bar === 3 && rand() < 0.5) return;                 // a breath between phrases
    const chord = song.chords[bar]!.map((m) => m % 12);
    for (const [beat, len] of rhythm) {
      if (beat % 2 === 0) {
        const near = notes.map((_, i) => i).filter((i) => chord.includes(notes[i]! % 12))
          .sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
        at = pick(near.slice(0, 3));
      } else {
        at += pick([-2, -1, -1, 1, 1, 2]);
        at = at < 0 ? 1 : at >= notes.length ? notes.length - 2 : at;
      }
      out.push({ bar, beat, midi: notes[at]!, len });
    }
  });
  return out;
}

/** Seconds between reel clicks: quicker while the line is really coming in. */
export const clickGap = (inZone: boolean, progress: number): number => (inZone ? 0.09 : 0.16) - 0.025 * progress;

/** Above this strain the line is about to go, and the phone says so. */
export const STRAIN_WARN = 0.8;
/** Seconds between warning buzzes, or null below the warning. */
export const strainGap = (strain: number): number | null =>
  strain < STRAIN_WARN ? null : 0.5 - 0.25 * Math.min(1, (strain - STRAIN_WARN) / (1 - STRAIN_WARN));

export type CatchKind = "catchJunk" | "catchFish" | "catchBig";
/** How big a cheer a catch gets. */
export const catchKind = (s: Pick<Species, "junk" | "tier">, golden: boolean, trophy: boolean): CatchKind =>
  s.junk ? "catchJunk" : golden || trophy || ["Brutal", "Monstrous", "Abyssal"].includes(s.tier) ? "catchBig" : "catchFish";
