/* ------------------------------- NATURE ----------------------------------
   The lake itself: water at the dock all the time, birds by day, crickets
   and an owl at night, thunder a long way off in a storm. No crickets or
   thunder over the snow. All very quiet.
   The rain is a loop of its own, see voices.ts.                             */

import { noise, tone } from "./voices";

export interface Sky { night: boolean; storm: number; cold?: boolean; }

export function createNature(c: BaseAudioContext, out: AudioNode, rand: () => number = Math.random) {
  const between = (a: number, b: number): number => a + rand() * (b - a);

  function lap(t: number): void {
    const f = between(300, 520);
    noise(c, out, t, between(1, 1.7), between(0.09, 0.15), { freq: f, to: f * 1.7, q: 1.2, attack: 0.45 });
    if (rand() < 0.5) noise(c, out, t + between(0.4, 0.8), 0.25, 0.06, { freq: between(700, 1100), q: 3, attack: 0.05 });
  }
  function bird(t: number): void {
    const f = between(2300, 3300), n = 2 + Math.floor(rand() * 3), up = rand() < 0.5;
    for (let i = 0; i < n; i++) tone(c, out, t + i * 0.14, f * (1 + 0.06 * i), 0.09, 0.05, { to: f * (up ? 1.3 : 0.8), attack: 0.02 });
  }
  function cricket(t: number): void {
    for (let i = 0; i < 4; i++) tone(c, out, t + i * 0.055, 4300, 0.035, 0.015, { attack: 0.01 });
  }
  function owl(t: number): void {
    tone(c, out, t, 390, 0.45, 0.075, { to: 360, attack: 0.1 });
    tone(c, out, t + 0.6, 370, 0.9, 0.085, { to: 330, attack: 0.15 });
  }
  function thunder(t: number): void {
    noise(c, out, t, between(3, 4.5), 0.28, { type: "lowpass", freq: 220, to: 60, q: 0.5, attack: 0.9 });
  }

  // Each with its own clock: how long to wait, and whether the sky allows it.
  const events = [
    { play: lap, gap: [2, 3.8], first: 0.2, on: () => true },
    { play: bird, gap: [8, 18], first: 3, on: (s: Sky) => !s.night && s.storm < 0.3 },
    { play: cricket, gap: [0.8, 1.5], first: 1, on: (s: Sky) => s.night && s.storm < 0.3 && !s.cold },
    { play: owl, gap: [18, 35], first: 6, on: (s: Sky) => s.night && s.storm < 0.3 },
    { play: thunder, gap: [18, 35], first: 7, on: (s: Sky) => s.storm > 0.6 && !s.cold }
  ].map((e) => ({ ...e, next: e.first }));

  return {
    schedule(until: number, sky: Sky): void {
      for (const e of events) {
        if (e.next < c.currentTime - 0.1) e.next = c.currentTime + between(0.1, e.gap[1]!);
        while (e.next < until) {
          if (e.on(sky)) e.play(e.next);
          e.next += between(e.gap[0]!, e.gap[1]!);
        }
      }
    }
  };
}
