/* ------------------------------- EFFECTS ---------------------------------
   Every one-off sound, as a recipe: where to play, when, and how many
   semitones to shift the tuneful ones so they suit the place's key.         */

import { bell, noise, pluck, tone } from "./voices";
import { midiHz } from "./tune";

export type Recipe = (c: BaseAudioContext, out: AudioNode, t: number, key: number) => void;

/** Water thrown up: a bright slap that falls away, then drops. */
function water(c: BaseAudioContext, out: AudioNode, t: number, size: number): void {
  noise(c, out, t, 0.28 + 0.3 * size, 0.3 * size, { freq: 1800, to: 350, q: 0.7, attack: 0.012 });
  tone(c, out, t, 300, 0.14, 0.16 * size, { to: 90 });
  for (let i = 0; i < 3; i++) tone(c, out, t + 0.12 + 0.07 * i + Math.random() * 0.04, 700 + Math.random() * 500, 0.07, 0.035 * size, { to: 1600 });
}
/** Notes one after another. */
function run(c: BaseAudioContext, out: AudioNode, t: number, notes: number[], gap: number, gain: number, dur: number): void {
  notes.forEach((n, i) => pluck(c, out, t + i * gap, midiHz(n), gain, dur));
}
function coins(c: BaseAudioContext, out: AudioNode, t: number, n: number): void {
  for (let i = 0; i < n; i++) {
    const at = t + i * 0.065 + Math.random() * 0.02, f = 2100 + Math.random() * 900;
    tone(c, out, at, f, 0.16, 0.11, { type: "triangle", attack: 0.003 });
    tone(c, out, at, f * 1.5, 0.1, 0.055, { attack: 0.003 });
  }
}

export const SFX = {
  cast: (c, out, t) => {
    noise(c, out, t, 0.32, 0.5, { freq: 500, to: 2800, q: 1.6, attack: 0.13 });              // the rod comes over
    tone(c, out, t, 320, 0.3, 0.05, { to: 640, type: "triangle", attack: 0.08 });
    noise(c, out, t + 0.12, 0.7, 0.11, { freq: 3400, to: 1700, q: 5, attack: 0.04 });         // and line runs off the reel
  },
  splash: (c, out, t) => water(c, out, t, 0.8),
  jig: (c, out, t) => {
    tone(c, out, t, 520, 0.1, 0.16, { to: 900 });
    noise(c, out, t, 0.12, 0.08, { freq: 1400, q: 2 });
  },
  bite: (c, out, t, k) => {
    water(c, out, t, 0.4);
    pluck(c, out, t, midiHz(79 + k), 0.3, 0.35);
    pluck(c, out, t + 0.1, midiHz(86 + k), 0.34, 0.5);
  },
  click: (c, out, t, k) => {              // k lifts the pitch as the fish comes in
    tone(c, out, t, 1500 + k * 60, 0.028, 0.08, { type: "square", attack: 0.002 });
    noise(c, out, t, 0.02, 0.09, { freq: 3200, q: 2, attack: 0.002 });
  },
  catchJunk: (c, out, t) => {
    water(c, out, t, 0.45);
    tone(c, out, t + 0.14, 260, 0.22, 0.2, { to: 110 });
  },
  catchFish: (c, out, t, k) => {
    water(c, out, t, 0.7);
    run(c, out, t + 0.08, [72 + k, 76 + k, 79 + k], 0.11, 0.22, 0.6);
    bell(c, out, t + 0.41, midiHz(84 + k), 0.2, 1.2);
  },
  catchBig: (c, out, t, k) => {
    water(c, out, t, 1);
    run(c, out, t + 0.08, [67 + k, 72 + k, 76 + k, 79 + k], 0.11, 0.2, 0.7);
    run(c, out, t + 0.62, [77 + k, 81 + k], 0.14, 0.18, 0.6);
    for (const n of [72, 76, 79, 84]) bell(c, out, t + 0.94, midiHz(n + k), 0.11, 2);
    for (let i = 0; i < 6; i++) tone(c, out, t + 1.1 + i * 0.08, midiHz(96 + k + [0, 4, 7, 12, 7, 4][i]!), 0.2, 0.025);
  },
  snap: (c, out, t) => {
    noise(c, out, t, 0.07, 0.35, { type: "highpass", freq: 2500, attack: 0.002 });
    tone(c, out, t, 640, 0.4, 0.2, { to: 90, type: "triangle", attack: 0.004 });
    tone(c, out, t + 0.28, 220, 0.4, 0.12, { to: 150 });
  },
  whiff: (c, out, t) => {
    tone(c, out, t, 300, 0.14, 0.14, { to: 250, type: "triangle" });
    tone(c, out, t + 0.14, 230, 0.22, 0.14, { to: 180, type: "triangle" });
  },
  spook: (c, out, t) => {
    noise(c, out, t, 0.3, 0.26, { freq: 1100, to: 260, q: 1.5, attack: 0.02 });
    tone(c, out, t, 210, 0.16, 0.18, { to: 110 });
  },
  lunge: (c, out, t) => {
    water(c, out, t, 0.6);
    tone(c, out, t, 90, 0.35, 0.25, { to: 180, type: "triangle", attack: 0.03 });
  },
  huge: (c, out, t, k) => {               // something very big is under the dock
    noise(c, out, t, 1.2, 0.3, { freq: 160, to: 420, q: 1.2, attack: 0.4 });
    [48, 55, 60, 63].forEach((n, i) => bell(c, out, t + i * 0.22, midiHz(n + k), 0.16, 2.2));
  },
  run: (c, out, t) => {                   // a giant pulls away: the reel screams
    water(c, out, t, 0.8);
    for (let i = 0; i < 22; i++) tone(c, out, t + i * (0.03 + i * 0.0012), 1500 - i * 22, 0.025, 0.07, { type: "square", attack: 0.002 });
    tone(c, out, t, 80, 0.6, 0.25, { to: 150, type: "triangle", attack: 0.05 });
  },
  chestSplash: (c, out, t) => {
    water(c, out, t, 0.9);
    tone(c, out, t + 0.1, 180, 0.6, 0.12, { to: 70 });
  },
  chestOpen: (c, out, t, k) => {
    noise(c, out, t, 0.28, 0.16, { freq: 350, to: 800, q: 6, attack: 0.08 });   // the lid
    tone(c, out, t + 0.24, 130, 0.12, 0.2, { to: 80 });
    [72, 79, 84, 88].forEach((n, i) => bell(c, out, t + 0.3 + i * 0.09, midiHz(n + k), 0.11, 1.3));
  },
  coins: (c, out, t) => coins(c, out, t, 8),
  buy: (c, out, t, k) => {
    coins(c, out, t, 3);
    run(c, out, t + 0.18, [76 + k, 84 + k], 0.1, 0.2, 0.5);
  },
  tap: (c, out, t) => tone(c, out, t, 680, 0.06, 0.09, { to: 520, attack: 0.003 }),
  roundOver: (c, out, t, k) => {
    run(c, out, t, [79 + k, 76 + k, 72 + k], 0.22, 0.2, 0.8);
    for (const n of [60, 67, 72, 76]) bell(c, out, t + 0.66, midiHz(n + k), 0.09, 2);
  },
  toast: (c, out, t, k) => {
    bell(c, out, t, midiHz(84 + k), 0.13, 0.9);
    bell(c, out, t + 0.13, midiHz(91 + k), 0.13, 1.4);
  }
} satisfies Record<string, Recipe>;

export type Sound = keyof typeof SFX;
