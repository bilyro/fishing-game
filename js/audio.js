"use strict";

/* ------------------------------- AUDIO ---------------------------------- */
// One AudioContext, created on the first user gesture so no autoplay warning
// ever reaches the console. Every cue is synthesized — no audio files ship.

const audio = { ctx: null, muted: false };

function ensureAudio() {
  if (audio.ctx) { if (audio.ctx.state === "suspended") audio.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { audio.ctx = new AC(); } catch (e) { audio.ctx = null; }
}

function tone(freq, endFreq, dur, type, gain) {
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

const sfxCast  = () => tone(240, 620, 0.18, "sine", 0.05);
const sfxJig   = () => tone(700, 480, 0.06, "square", 0.03);
const sfxBite  = () => { tone(420, 760, 0.10, "triangle", 0.10); setTimeout(() => tone(560, 940, 0.10, "triangle", 0.09), 90); };
const sfxLand  = () => { tone(660, 660, 0.14, "sine", 0.10); setTimeout(() => tone(880, 880, 0.24, "sine", 0.09), 110); };
const sfxSnap  = () => tone(300, 70, 0.28, "sawtooth", 0.10);
const sfxWhiff = () => tone(180, 120, 0.16, "sine", 0.05);
const sfxSpook = () => tone(140, 90, 0.12, "sawtooth", 0.05);
const sfxLunge = () => tone(120, 300, 0.14, "square", 0.06);
