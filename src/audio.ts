import type { AudioState } from "./types";

/* ------------------------------- AUDIO ---------------------------------- */
// One AudioContext, created on the first user gesture so no autoplay warning
// ever reaches the console. Every cue is synthesized — no audio files ship.

export const audio: AudioState = { ctx: null, muted: false };

export function ensureAudio(): void {
  if (audio.ctx) { if (audio.ctx.state === "suspended") audio.ctx.resume(); return; }
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  try { audio.ctx = new AC(); } catch (e) { audio.ctx = null; }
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

export const sfxCast  = (): void => tone(240, 620, 0.18, "sine", 0.05);
export const sfxJig   = (): void => tone(700, 480, 0.06, "square", 0.03);
export const sfxBite  = (): void => { tone(420, 760, 0.10, "triangle", 0.10); setTimeout(() => tone(560, 940, 0.10, "triangle", 0.09), 90); };
export const sfxLand  = (): void => { tone(660, 660, 0.14, "sine", 0.10); setTimeout(() => tone(880, 880, 0.24, "sine", 0.09), 110); };
export const sfxSnap  = (): void => tone(300, 70, 0.28, "sawtooth", 0.10);
export const sfxWhiff = (): void => tone(180, 120, 0.16, "sine", 0.05);
export const sfxSpook = (): void => tone(140, 90, 0.12, "sawtooth", 0.05);
export const sfxLunge = (): void => tone(120, 300, 0.14, "square", 0.06);
