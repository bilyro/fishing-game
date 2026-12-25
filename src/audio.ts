import type { AudioState, Species } from "./types";
import { state, isNight, toastFits } from "./state";
import { input } from "./input";
import { createMixer, creakLoop, rainLoop } from "./voices";
import type { Loop, Mixer } from "./voices";
import { createMusic } from "./music";
import { createNature } from "./nature";
import { SFX } from "./sfx";
import type { Sound } from "./sfx";
import { catchKind, clickGap } from "./tune";

/* ------------------------------- AUDIO ---------------------------------- */
// One AudioContext, created on the first user gesture so no autoplay warning
// ever reaches the console. Every sound is synthesized — no audio files ship.
// Nothing here changes the game; it listens to the state and plays along.

export const audio: AudioState = { ctx: null, muted: false };

/** Strain at which the line starts to creak. */
const CREAK_FROM = 0.45;
/** Semitones from C, so the cheers suit each place's tune. */
const KEY = { dock: 0, reef: 2, channel: 0, ice: 7 } as const;

let mixer: Mixer | null = null;
let music: ReturnType<typeof createMusic>, nature: ReturnType<typeof createNature>;

/** Starts the sound, or wakes it: browsers and iOS only allow that from a touch or key. */
export function ensureAudio(): void {
  if (audio.ctx) { if (audio.ctx.state !== "running") wake(); return; }
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  try {
    const c = new AC();
    mixer = createMixer(c);
    mixer.music.gain.value = mixer.nature.gain.value = 0;    // fades in
    music = createMusic(c, mixer.music);
    nature = createNature(c, mixer.nature);
    audio.ctx = c;
  } catch (e) { audio.ctx = null; return; }
  setInterval(plan, 100);
  // iOS only counts the lifting of a finger.
  window.addEventListener("pointerup", ensureAudio);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) wake();
    else { stopLoops(); audio.ctx?.suspend().catch(() => {}); }
  });
}

const wake = (): void => { if (!document.hidden) audio.ctx?.resume().catch(() => {}); };

/** Writes the music and nature a little ahead of the clock. */
function plan(): void {
  const c = audio.ctx;
  if (!c || c.state !== "running" || audio.muted || state.settings.muteMusic || document.hidden) return;
  const until = c.currentTime + 0.4;
  music.schedule(until, { place: state.location, night: isNight(), fight: state.phase === "reeling" });
  nature.schedule(until, { night: isNight(), storm: state.rainAlpha, cold: state.location === "ice" });
}

let rain: Loop | null = null, creak: Loop | null = null;
let clickAt = 0, soundOn = true, musicOn = false, lastToast: unknown = null;

function stopLoops(): void {
  const t = audio.ctx?.currentTime ?? 0;
  rain?.stop(t); creak?.stop(t);
  rain = creak = null;
}

/** Keeps a loop going at `level`, or ends it at once when the level is null. */
function keep(l: Loop | null, level: number | null, make: typeof rainLoop, out: AudioNode): Loop | null {
  const t = audio.ctx!.currentTime;
  if (level === null) { l?.stop(t); return null; }
  l ??= make(audio.ctx!, out, t);
  l.set(level, t);
  return l;
}

/** Once a frame: the mute switches, and everything that lasts as long as something is happening. */
export function updateAudio(): void {
  const c = audio.ctx;
  if (!c || !mixer) return;
  const t = c.currentTime;
  if (soundOn === audio.muted) {
    soundOn = !audio.muted;
    mixer.master.gain.setTargetAtTime(soundOn ? 0.8 : 0, t, 0.02);
  }
  if (musicOn === state.settings.muteMusic) {
    musicOn = !state.settings.muteMusic;
    for (const g of [mixer.music, mixer.nature]) g.gain.setTargetAtTime(musicOn ? 1 : 0, t, 0.25);
  }
  const held = state.logOpen || state.settingsOpen || state.needsRotate || state.phase === "paused" || state.phase === "shop";
  const live = soundOn && !held && !document.hidden && c.state === "running";
  const r = live && state.phase === "reeling" ? state.reel : null;

  const cold = state.location === "ice" ? 0.45 : 1;                 // snow falls softly: only the wind is left
  rain = keep(rain, live && musicOn && state.rainAlpha > 0.02 ? state.rainAlpha * cold : null, rainLoop, mixer.nature);
  creak = keep(creak, r && r.strain > CREAK_FROM ? (r.strain - CREAK_FROM) / (1 - CREAK_FROM) : null, creakLoop, mixer.sfx);
  if (r && input.pressed && t >= clickAt) {
    SFX.click(c, mixer.sfx, t, r.progress * 8);
    clickAt = t + clickGap(Math.abs(r.marker - r.zone) <= r.zoneWidth / 2, r.progress);
  }

  const toast = toastFits() ? state.unlockQueue[0] ?? null : null;
  if (toast !== lastToast) { lastToast = toast; if (toast) play("toast", 0.9); }
}

function play(name: Sound, delay = 0): void {
  if (!audio.ctx || !mixer || audio.muted || document.hidden) return;
  SFX[name](audio.ctx, mixer.sfx, audio.ctx.currentTime + delay + 0.005, KEY[state.location]);
}

export const sfxCast        = (): void => play("cast");
export const sfxSplash      = (): void => play("splash");
export const sfxJig         = (): void => play("jig");
export const sfxBite        = (): void => play("bite");
export const sfxLand        = (s: Species, golden: boolean, trophy: boolean): void => play(catchKind(s, golden, trophy));
export const sfxSnap        = (): void => play("snap");
export const sfxWhiff       = (): void => play("whiff");
export const sfxSpook       = (): void => play("spook");
export const sfxLunge       = (): void => play("lunge");
export const sfxHuge        = (): void => play("huge");
export const sfxRun         = (): void => play("run");
export const sfxChestSplash = (): void => play("chestSplash");
export const sfxChestOpen   = (): void => play("chestOpen");
export const sfxCoins       = (): void => play("coins");
export const sfxBuy         = (): void => play("buy");
export const sfxTap         = (): void => play("tap");
export const sfxRoundOver   = (): void => play("roundOver");
