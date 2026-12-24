/* ------------------------------- MUSIC -----------------------------------
   A slow tune that is never quite the same twice: each place's chords go
   round while the melody over them is rewritten every eight bars, with whole
   sections left to rest. Call schedule() often; it writes a little ahead.   */

import { bell, pad, pluck } from "./voices";
import { FORM, SONGS, midiHz, writeMelody } from "./tune";
import type { MelodyNote } from "./tune";
import type { Location } from "./types";

export interface Mood { place: Location; night: boolean; fight: boolean; }

export function createMusic(c: BaseAudioContext, out: AudioNode, rand: () => number = Math.random) {
  // Melody and arpeggios get a soft echo; night and deep water are duller.
  const tone = c.createBiquadFilter(), lead = c.createGain(), echo = c.createDelay(1), back = c.createGain(), dull = c.createBiquadFilter();
  tone.type = "lowpass"; tone.frequency.value = 6000; tone.connect(out);
  echo.delayTime.value = 0.42; back.gain.value = 0.3; dull.type = "lowpass"; dull.frequency.value = 2200;
  lead.connect(tone);
  lead.connect(echo).connect(dull).connect(back).connect(echo);
  back.connect(tone);

  let next = 0, bar = 0, part = 0, place: Location | null = null, melody: MelodyNote[] = [];

  function playBar(t: number, m: Mood): number {
    if (m.place !== place) { place = m.place; bar = 0; part = 0; }
    const song = SONGS[place], beat = 60 / (song.bpm * (m.night ? 0.86 : 1)), soft = m.night ? 0.7 : 1;
    const section = FORM[part % FORM.length]!;
    if (bar === 0) melody = writeMelody(song, section, rand);
    const chord = song.chords[bar]!;
    tone.frequency.setTargetAtTime(m.night ? 2400 : 6000, t, 1);
    pad(c, tone, t, chord.slice(1).map(midiHz), beat * 4 - 0.6, 0.016 * soft);
    pluck(c, tone, t, midiHz(chord[0]!), 0.07 * soft, beat * 3);
    // Broken chords carry the sections with no melody, and ripple gently elsewhere.
    const steps = section === "rest" ? [0.5, 1.5, 2, 3] : [1, 3];
    steps.forEach((s, i) => pluck(c, lead, t + s * beat, midiHz(chord[1 + (i % 3)]! + 12), 0.028 * soft, 1.2));
    if (m.fight) for (let i = 0; i < 8; i++)          // a quiet heartbeat while a fish is on
      pluck(c, tone, t + i * beat / 2, midiHz(chord[0]! + (i % 2 ? 19 : 12)), i % 2 ? 0.018 : 0.03, 0.35);
    for (const n of melody) if (n.bar === bar) {
      const at = t + n.beat * beat + rand() * 0.012, f = midiHz(n.midi);
      if (song.lead === "bell") bell(c, lead, at, f, 0.06 * soft, 1.4 + n.len * beat);
      else pluck(c, lead, at, f, 0.085 * soft, 0.7 + n.len * beat * 0.8);
    }
    if (++bar === song.chords.length) { bar = 0; part++; }
    return beat * 4;
  }

  return {
    /** Writes every bar that starts before `until`. After a gap it starts afresh from now. */
    schedule(until: number, m: Mood): void {
      if (next < c.currentTime) next = c.currentTime + 0.1;
      while (next < until) next += playBar(next, m);
    }
  };
}
