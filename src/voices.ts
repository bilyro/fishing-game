/* ------------------------------- VOICES ----------------------------------
   The synth everything is made of. Each voice takes its context, where to
   play and when, so the game and an offline render can share them. Nothing
   starts or ends on a jump in level, so nothing clicks. Randomness here is
   Math.random on purpose: sound must never move the game's own dice.        */

export interface Mixer { master: GainNode; music: GainNode; nature: GainNode; sfx: GainNode; }

/** Music, nature and effects into one master, with a compressor so nothing clips. */
export function createMixer(c: BaseAudioContext): Mixer {
  const out = c.createDynamicsCompressor();
  out.threshold.value = -12; out.knee.value = 8; out.ratio.value = 6; out.attack.value = 0.003; out.release.value = 0.25;
  out.connect(c.destination);
  const master = c.createGain(); master.gain.value = 0.8; master.connect(out);
  const bus = (): GainNode => { const g = c.createGain(); g.connect(master); return g; };
  return { master, music: bus(), nature: bus(), sfx: bus() };
}

/** Rise, then die away to nothing. */
function envelope(c: BaseAudioContext, out: AudioNode, t: number, peak: number, attack: number, dur: number): GainNode {
  const g = c.createGain();
  g.gain.value = 0;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(peak * 0.002, t + Math.max(dur, attack + 0.01));
  g.gain.linearRampToValueAtTime(0, t + Math.max(dur, attack + 0.01) + 0.012);
  g.connect(out);
  return g;
}

/** Starts and stops a source, and lets go of its nodes afterwards. */
function run(s: AudioScheduledSourceNode, t: number, end: number, ...rest: AudioNode[]): void {
  s.start(t); s.stop(end);
  s.onended = () => { s.disconnect(); for (const n of rest) n.disconnect(); };
}

export interface Note { type?: OscillatorType; to?: number; attack?: number; }

/** One oscillator, gliding to `to` if given. */
export function tone(c: BaseAudioContext, out: AudioNode, t: number, freq: number, dur: number, gain: number, o: Note = {}): void {
  const s = c.createOscillator(), g = envelope(c, out, t, gain, o.attack ?? 0.008, dur);
  s.type = o.type ?? "sine";
  s.frequency.setValueAtTime(freq, t);
  if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  s.connect(g);
  run(s, t, t + dur + 0.05, g);
}

/** A warm plucked string: a soft triangle with a quick bright octave on top. */
export function pluck(c: BaseAudioContext, out: AudioNode, t: number, freq: number, gain: number, dur = 1.4): void {
  tone(c, out, t, freq, dur, gain, { type: "triangle", attack: 0.006 });
  tone(c, out, t, freq * 2, dur * 0.3, gain * 0.35, { attack: 0.004 });
}

/** A glassy bell. */
export function bell(c: BaseAudioContext, out: AudioNode, t: number, freq: number, gain: number, dur = 2.2): void {
  tone(c, out, t, freq, dur, gain, { attack: 0.01 });
  tone(c, out, t, freq * 2.76, dur * 0.35, gain * 0.16, { attack: 0.006 });
}

/** A slow, soft chord under everything. */
export function pad(c: BaseAudioContext, out: AudioNode, t: number, freqs: readonly number[], dur: number, gain: number): void {
  const low = c.createBiquadFilter();
  low.type = "lowpass"; low.frequency.value = 900;
  const g = c.createGain();
  g.gain.value = 0;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 1.1);
  g.gain.setValueAtTime(gain, t + dur);
  g.gain.linearRampToValueAtTime(0, t + dur + 1.4);
  low.connect(g).connect(out);
  freqs.forEach((f, i) => {
    for (const cents of [-5, 5]) {
      const s = c.createOscillator();
      s.type = "triangle"; s.frequency.value = f; s.detune.value = cents + i;
      s.connect(low);
      run(s, t, t + dur + 1.5, ...(i === freqs.length - 1 && cents > 0 ? [low, g] : []));
    }
  });
}

const noises = new WeakMap<BaseAudioContext, AudioBuffer>();
function noiseSource(c: BaseAudioContext): AudioBufferSourceNode {
  let b = noises.get(c);
  if (!b) {
    b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noises.set(c, b);
  }
  const s = c.createBufferSource();
  s.buffer = b; s.loop = true;
  return s;
}

export interface Hiss { type?: BiquadFilterType; freq: number; to?: number; q?: number; attack?: number; }

/** A burst of filtered noise: water, wind, wood. */
export function noise(c: BaseAudioContext, out: AudioNode, t: number, dur: number, gain: number, o: Hiss): void {
  const s = noiseSource(c), f = c.createBiquadFilter(), g = envelope(c, out, t, gain, o.attack ?? 0.008, dur);
  f.type = o.type ?? "bandpass"; f.Q.value = o.q ?? 0.8;
  f.frequency.setValueAtTime(o.freq, t);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  s.connect(f).connect(g);
  s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
}

/** A sound that goes on until stopped, its strength set from 0 to 1. */
export interface Loop { set(level: number, t: number): void; stop(t: number): void; }

function loop(g: GainNode, sources: AudioScheduledSourceNode[], nodes: AudioNode[], set: Loop["set"]): Loop {
  return {
    set,
    stop(t) {
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0, t, 0.012);
      for (const s of sources) s.stop(t + 0.1);
      sources[0]!.onended = () => { for (const n of [...sources, ...nodes, g]) n.disconnect(); };
    }
  };
}

/** Steady rain. */
export function rainLoop(c: BaseAudioContext, out: AudioNode, t: number): Loop {
  const s = noiseSource(c), high = c.createBiquadFilter(), low = c.createBiquadFilter(), g = c.createGain();
  high.type = "highpass"; high.frequency.value = 500;
  low.type = "lowpass"; low.frequency.value = 4200;
  g.gain.value = 0;
  s.connect(high).connect(low).connect(g).connect(out);
  s.start(t);
  return loop(g, [s], [high, low], (level, at) => g.gain.setTargetAtTime(0.07 * level, at, 0.3));
}

/** The line creaking: a rasp chopped into ticks, higher, faster and louder with strain. */
export function creakLoop(c: BaseAudioContext, out: AudioNode, t: number): Loop {
  const s = c.createOscillator(), chop = c.createOscillator(), depth = c.createGain(), am = c.createGain(),
        f = c.createBiquadFilter(), g = c.createGain();
  s.type = "sawtooth"; s.frequency.value = 90;
  chop.type = "triangle"; chop.frequency.value = 11; depth.gain.value = 0.5; am.gain.value = 0.5;
  f.type = "bandpass"; f.Q.value = 5; f.frequency.value = 900;
  g.gain.value = 0;
  chop.connect(depth).connect(am.gain);
  s.connect(am).connect(f).connect(g).connect(out);
  s.start(t); chop.start(t);
  return loop(g, [s, chop], [depth, am, f], (level, at) => {
    g.gain.setTargetAtTime(0.25 + 0.7 * level, at, 0.05);
    s.frequency.setTargetAtTime(90 + 150 * level, at, 0.08);
    f.frequency.setTargetAtTime(800 + 1100 * level, at, 0.08);
    chop.frequency.setTargetAtTime(9 + 20 * level, at, 0.08);
  });
}
