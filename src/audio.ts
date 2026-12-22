import type { AudioState } from "./types";
import { state } from "./state";
import { rand, rng } from "./util";

/* ------------------------------- AUDIO ---------------------------------- */
// One AudioContext, created on the first user gesture so no autoplay warning
// ever reaches the console. Every cue is synthesized — no audio files ship.

export const audio: AudioState = { ctx: null, muted: false };

export function ensureAudio(): void {
  if (audio.ctx) { if (audio.ctx.state === "suspended") audio.ctx.resume(); return; }
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  try { audio.ctx = new AC(); startAmbience(); } catch (e) { audio.ctx = null; }
}

export function tone(freq: number, endFreq: number, dur: number, type: OscillatorType, gain: number): void {
  if (!audio.ctx || audio.muted) return;
  const t = audio.ctx.currentTime;
  const osc = audio.ctx.createOscillator();
  const amp = audio.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(audio.ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/* ------------------------------ AMBIENCE --------------------------------- */
// A barely-there underwater wash: two long-lived drone oscillators (created
// once, never recreated) whose GainNodes get ramped toward a quiet target or
// toward silence, plus an occasional soft "blip" built from the one-shot
// tone() helper above. Both the drone's mute-poll and the blip scheduler are
// self-chaining setTimeout loops (not setInterval) so each check only queues
// the next one after confirming audio.ctx/audio.muted are still what they
// expect — no overlapping chains, no nodes left accumulating.

let ambienceStarted = false;
let droneGainA: GainNode | null = null;
let droneGainB: GainNode | null = null;

const DRONE_A_TARGET = 0.012; // low sine, the main wash
const DRONE_B_TARGET = 0.006; // a fifth up, triangle, for a little texture
const DRONE_RAMP_S   = 0.8;   // smoothing window for each mute-poll adjustment

function startAmbience(): void {
  if (ambienceStarted || !audio.ctx) return;
  ambienceStarted = true;
  const ctx = audio.ctx;
  const now = ctx.currentTime;

  const oscA = ctx.createOscillator();
  const gainA = ctx.createGain();
  oscA.type = "sine";
  oscA.frequency.setValueAtTime(55, now);         // low A, felt more than heard
  gainA.gain.setValueAtTime(0.0001, now);
  oscA.connect(gainA).connect(ctx.destination);
  oscA.start(now);
  gainA.gain.linearRampToValueAtTime(DRONE_A_TARGET, now + 2.5);

  const oscB = ctx.createOscillator();
  const gainB = ctx.createGain();
  oscB.type = "triangle";
  oscB.frequency.setValueAtTime(82.5, now);       // a fifth above oscA, much quieter
  gainB.gain.setValueAtTime(0.0001, now);
  oscB.connect(gainB).connect(ctx.destination);
  oscB.start(now);
  gainB.gain.linearRampToValueAtTime(DRONE_B_TARGET, now + 2.5);

  droneGainA = gainA;
  droneGainB = gainB;

  scheduleMutePoll();
  scheduleBlip();
}

// Runs every half second for as long as the page is open, nudging the drone
// toward silence while muted and back toward its target once un-muted — a
// smooth ramp rather than an audible snap either way.
function scheduleMutePoll(): void {
  if (audio.ctx && droneGainA && droneGainB) {
    const silent = audio.muted || state.settings.muteMusic;
    const now = audio.ctx.currentTime;
    const targetA = silent ? 0.0001 : DRONE_A_TARGET;
    const targetB = silent ? 0.0001 : DRONE_B_TARGET;
    droneGainA.gain.linearRampToValueAtTime(targetA, now + DRONE_RAMP_S);
    droneGainB.gain.linearRampToValueAtTime(targetB, now + DRONE_RAMP_S);
  }
  setTimeout(scheduleMutePoll, 500);
}

// A distant, occasional chime — quieter and longer than any SFX tone() call
// elsewhere in this file — on a random 4-9s interval so it never reads as a
// beat. Re-checks mute/ctx right before playing AND schedules its own next
// call every time, so there is never more than one chain running.
const BLIP_NOTES = [392, 440, 494, 587, 659]; // a loose, consonant handful of tones
function scheduleBlip(): void {
  const delay = rand(4000, 9000);
  setTimeout(() => {
    if (audio.ctx && !audio.muted && !state.settings.muteMusic) {
      const f = BLIP_NOTES[Math.floor(rng() * BLIP_NOTES.length)]!;
      tone(f, f * 0.96, 1.2, "sine", 0.02);
    }
    scheduleBlip();
  }, delay);
}

export const sfxCast  = (): void => tone(240, 620, 0.18, "sine", 0.05);
export const sfxJig   = (): void => tone(700, 480, 0.06, "square", 0.03);
export const sfxBite  = (): void => { tone(420, 760, 0.10, "triangle", 0.10); setTimeout(() => tone(560, 940, 0.10, "triangle", 0.09), 90); };
export const sfxLand  = (): void => { tone(660, 660, 0.14, "sine", 0.10); setTimeout(() => tone(880, 880, 0.24, "sine", 0.09), 110); };
export const sfxSnap  = (): void => tone(300, 70, 0.28, "sawtooth", 0.10);
export const sfxWhiff = (): void => tone(180, 120, 0.16, "sine", 0.05);
export const sfxSpook = (): void => tone(140, 90, 0.12, "sawtooth", 0.05);
export const sfxLunge = (): void => tone(120, 300, 0.14, "square", 0.06);
