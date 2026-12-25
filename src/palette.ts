import { CONFIG, SEASON_TINT_MIX } from "./config";
import { state, dayFrac, currentSeason } from "./state";
import { clamp, mixHex } from "./util";
import type { Location } from "./types";

/* ------------------------------ PALETTE ----------------------------------
   The mood of the scene as plain colours: time of day, storm, location and
   season mixed into sky and water stops. No drawing happens here.          */

export interface Stops { top: string; mid: string; bottom: string; }
export type SeasonInfo = ReturnType<typeof currentSeason>;

const SKY_DAY   = { top: "#2f6fb0", mid: "#69b6dd", bottom: "#eaf6ff" };
const SKY_DUSK  = { top: "#0d1b3a", mid: "#2a4a7a", bottom: "#e8935a" };
const SKY_NIGHT = { top: "#020611", mid: "#0a1830", bottom: "#16233f" };
const STORM_TINT = "#28323f";
const NIGHT_DEEP = "#020b14";

/** Each place has its own sky: day, dusk and night. */
const SKY: Record<Location, { day: Stops; dusk: Stops; night: Stops }> = {
  dock: { day: SKY_DAY, dusk: SKY_DUSK, night: SKY_NIGHT },
  reef: {
    day:   { top: "#1478d4", mid: "#4fc0ee", bottom: "#fff0d2" },
    dusk:  { top: "#20225c", mid: "#72478a", bottom: "#ffa35e" },
    night: { top: "#04081e", mid: "#10224a", bottom: "#1d3a58" }
  },
  ice: {
    day:   { top: "#5b9bd0", mid: "#a9d3ec", bottom: "#fff1e2" },
    dusk:  { top: "#2a2c62", mid: "#8d6aa6", bottom: "#ffb48a" },
    night: { top: "#040a20", mid: "#0c2145", bottom: "#24486a" }
  },
  channel: {
    day:   { top: "#142650", mid: "#2f5384", bottom: "#8ba3c2" },
    dusk:  { top: "#0a102a", mid: "#26305e", bottom: "#94607a" },
    night: { top: "#01040d", mid: "#08132b", bottom: "#182848" }
  }
};
const WATER_TINT: Partial<Record<Location, { color: string; mix: number }>> = {
  reef:    { color: "#14c2ac", mix: 0.45 },
  channel: { color: "#16234a", mix: 0.36 },
  ice:     { color: "#2a86a8", mix: 0.4 }
};

/** 1 = full day, 0 = full night, 0.5 = dusk or dawn. */
export function dayNight(): number {
  return (Math.cos((dayFrac() - 0.25) * Math.PI * 2) + 1) / 2;
}

function mixStops(s: Stops, tint: string, t: number): Stops {
  return { top: mixHex(s.top, tint, t), mid: mixHex(s.mid, tint, t), bottom: mixHex(s.bottom, tint, t) };
}

export function skyColors(dn: number, season: SeasonInfo): Stops {
  const own = SKY[state.location];
  const from = dn < 0.5 ? own.night : own.dusk;
  const to   = dn < 0.5 ? own.dusk  : own.day;
  const t = dn < 0.5 ? dn * 2 : (dn - 0.5) * 2;
  let sky: Stops = {
    top: mixHex(from.top, to.top, t), mid: mixHex(from.mid, to.mid, t), bottom: mixHex(from.bottom, to.bottom, t)
  };
  sky = mixStops(sky, STORM_TINT, state.rainAlpha * 0.5);
  return mixStops(sky, season.tint, SEASON_TINT_MIX);
}

export function waterColors(dn: number, season: SeasonInfo): Stops {
  const night = 1 - dn, storm = state.rainAlpha;
  let w: Stops = {
    top:    mixHex("#2f8fb8", NIGHT_DEEP, clamp(night * 0.58 + storm * 0.22, 0, 1)),
    mid:    mixHex("#17608c", NIGHT_DEEP, clamp(night * 0.62 + storm * 0.22, 0, 1)),
    bottom: mixHex("#0a3150", NIGHT_DEEP, clamp(night * 0.66 + storm * 0.15, 0, 1))
  };
  const loc = WATER_TINT[state.location];
  // At night the reef's turquoise fades with the light.
  if (loc) w = mixStops(w, loc.color, loc.mix * (state.location === "reef" ? 0.25 + 0.75 * dn : 1));
  return mixStops(w, season.waterTint, SEASON_TINT_MIX * 0.7);
}

/** Where the sun (day half) or moon (night half) sits, in virtual units. */
export function skyBody(): { x: number; y: number; isSun: boolean } {
  const t = dayFrac();
  const half = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
  return { x: 130 + 1020 * half, y: CONFIG.WATER_TOP - 95 - 95 * Math.sin(Math.PI * half), isSun: t < 0.5 };
}
