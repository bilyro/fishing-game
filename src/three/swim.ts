import { clamp, lerp, smooth } from "../util";
import type { AnySpecies } from "../types";

/* -------------------------------- SWIMMING -------------------------------
   How each kind of creature moves its body, taken from how real ones do. Fish
   beat their tail, then glide, and the wave grows toward the tail; a shark never
   stops; a ray flaps slowly and sails; a jellyfish snaps shut and opens slowly;
   a squid shoots off thin and drifts. Only for show: the rules never read it. */

export type Style = "fish" | "shark" | "long" | "ray" | "jelly" | "squid" | "crab" | "still";

const LONG: readonly string[] = ["eel", "moray", "sea_serpent"];

/** A hidden creature moves like the shadow it wears, so its swimming never tells what it is. */
export function styleOf(s: AnySpecies, picture: string): Style {
  switch (picture) {
    case "shadow": case "sh_deep": return "fish";
    case "sh_long": return "long";
    case "sh_hunter": return "shark";
    case "sh_ray": return "ray";
    case "sh_arms": return "squid";
    case "sh_crawler": return "crab";
  }
  if (LONG.includes(s.id)) return "long";
  if (s.id === "seastar") return "still";
  switch (s.shape) {
    case "shark": case "ray": case "jelly": case "squid": case "crab": return s.shape;
    case "boot": case "can": return "still";
    default: return "fish";
  }
}

/** Where one creature is in its swim. Yaw is 0 facing right and half a turn facing left. */
export interface Gait { phase: number; power: number; clock: number; yawHead: number; yawTail: number; lag: number; }
export const newGait = (seed: number, yaw: number, tilt: number): Gait =>
  ({ phase: seed * 3, power: 1, clock: seed * 2, yawHead: yaw, yawTail: yaw, lag: tilt });

export interface Swimmer { style: Style; length: number; seed: number; yaw: number; tilt: number;
  /** Its speed against its usual cruise, and how hard it fights when on the line, 0 to 1. */
  effort: number; fight: number | null; }

/** How to bend the picture: the wave's size (body lengths), how many radians of it fit along the body and
    how much of it shows as up and down, a bow of the whole body, and stretch and lift for soft ones. */
export interface Bend { side: number; wave: number; rise: number; bow: number; wide: number; tall: number; lift: number; }

const ease = (rate: number, dt: number): number => 1 - Math.exp(-dt * rate);

/** Moves `g` on by dt and says how to draw it. With dt 0 nothing changes. */
export function swim(g: Gait, m: Swimmer, dt: number): Bend {
  const b: Bend = { side: 0, wave: 3.4, rise: 0.42, bow: 0, wide: 1, tall: 1, lift: 0 }, big = clamp(m.length / 60, 0.7, 4), hooked = m.fight !== null;
  g.clock += dt;
  // The head comes round first and the tail follows it.
  const turn = Math.max(6.5, 9 / Math.sqrt(big));      // a giant too, or it would hang there edge-on
  g.yawHead = lerp(g.yawHead, m.yaw, ease(turn, dt));
  g.yawTail = lerp(g.yawTail, m.yaw, ease(turn * (m.style === "ray" ? 0.55 : 0.45), dt));
  g.lag = lerp(g.lag, m.tilt, ease(3, dt));
  const turning = Math.abs(g.yawHead - g.yawTail) > 0.25;

  switch (m.style) {
    case "still": g.phase += dt * 3; return b;
    case "jelly": {
      const u = (g.clock / 2) % 1, shut = u < 0.22 ? Math.sin(u / 0.22 * Math.PI / 2) : Math.pow(1 - (u - 0.22) / 0.78, 1.6);
      b.wide = 1.1 - 0.3 * shut; b.tall = 0.93 + 0.2 * shut;
      b.lift = 0.16 * (u < 0.35 ? Math.sin(u / 0.35 * Math.PI / 2) : 1 - smooth((u - 0.35) / 0.65));
      g.phase = (0.2 + 0.55 * shut) * Math.PI * 2;
      return b;
    }
    case "crab":
      g.phase += dt * 9; b.lift = Math.abs(Math.sin(g.phase)) * 0.03; b.tall = 1 - Math.abs(Math.cos(g.phase)) * 0.05;
      return b;
    case "ray": {
      const beating = hooked || g.clock % (5.2 + m.seed % 1) < 3.4;
      g.power = lerp(g.power, beating ? 1 : 0, ease(3, dt));
      // It only stops with its wings spread, never half way through a beat.
      const spread = Math.abs(((g.phase / (Math.PI * 2)) % 1) - 0.4) < 0.08;
      if (g.power > 0.15 || !spread) g.phase += dt * (hooked ? 7 : 5.2) * (0.35 + 0.65 * g.power);
      b.side = 0.02; b.lift = Math.sin(g.phase + 0.8) * 0.05 * g.power; b.tall = 1 + Math.sin(g.phase) * 0.05 * g.power;
      break;
    }
    case "squid": {
      const u = (g.clock / 1.9) % 1, jet = hooked ? 0.5 + 0.5 * Math.sin(g.clock * 9) : u < 0.16 ? smooth(u / 0.16) : Math.pow(1 - (u - 0.16) / 0.84, 2);
      g.phase += dt * (2.5 + 9 * jet);
      b.wide = 0.94 + 0.2 * jet; b.tall = 1.1 - 0.24 * jet; b.side = 0.035 * (1 - jet); b.wave = 5; b.rise = 0.8;
      break;
    }
    default: {
      const long = m.style === "long", shark = m.style === "shark", u = (g.clock / (2.1 + m.seed % 1.3)) % 1;
      const busy = hooked || turning || long || shark || m.effort > 1.25, beating = busy || u < 0.68;
      g.power = lerp(g.power, beating ? 1 : 0.2, ease(beating ? 9 : 3.5, dt));
      const rate = clamp(12.5 / Math.sqrt(big), 5, 13) * (hooked ? 1.25 + m.fight! * 0.8 : clamp(0.75 + m.effort * 0.25, 0.8, 1.6));
      g.phase += dt * rate * (0.2 + 0.8 * g.power);
      b.side = (long ? 0.062 : shark ? 0.165 : 0.185) * g.power * (hooked ? 1.25 : turning ? 1.2 : 1);
      b.wave = long ? 5.6 : shark ? 3.9 : 3.2; b.rise = long ? 1.1 : 0.85;      // seen from a little above, so some of the beat shows as up and down
    }
  }
  b.bow = clamp((m.tilt - g.lag) * 0.9, -0.3, 0.3);
  // On the line it heaves, and now and then throws its tail.
  if (hooked) b.bow += Math.sin(g.clock * 7.3) * 0.07 * (1 + m.fight!) + Math.max(0, Math.sin(g.clock * 2.6)) ** 6 * 0.14;
  return b;
}
