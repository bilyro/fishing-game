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

const LOCATION_TINT: Partial<Record<Location, { sky: string; water: string; mix: number }>> = {
  reef:    { sky: "#2f6b52", water: "#1f9a7c", mix: 0.22 },
  channel: { sky: "#2b3a6b", water: "#16234a", mix: 0.30 }
};

/** 1 = full day, 0 = full night, 0.5 = dusk or dawn. */
export function dayNight(): number {
  return (Math.cos((dayFrac() - 0.25) * Math.PI * 2) + 1) / 2;
}

function mixStops(s: Stops, tint: string, t: number): Stops {
  return { top: mixHex(s.top, tint, t), mid: mixHex(s.mid, tint, t), bottom: mixHex(s.bottom, tint, t) };
}

export function skyColors(dn: number, season: SeasonInfo): Stops {
  const from = dn < 0.5 ? SKY_NIGHT : SKY_DUSK;
  const to   = dn < 0.5 ? SKY_DUSK  : SKY_DAY;
  const t = dn < 0.5 ? dn * 2 : (dn - 0.5) * 2;
  let sky: Stops = {
    top: mixHex(from.top, to.top, t), mid: mixHex(from.mid, to.mid, t), bottom: mixHex(from.bottom, to.bottom, t)
  };
  sky = mixStops(sky, STORM_TINT, state.rainAlpha * 0.5);
  const loc = LOCATION_TINT[state.location];
  if (loc) sky = mixStops(sky, loc.sky, loc.mix);
  return mixStops(sky, season.tint, SEASON_TINT_MIX);
}

export function waterColors(dn: number, season: SeasonInfo): Stops {
  const night = 1 - dn, storm = state.rainAlpha;
  let w: Stops = {
    top:    mixHex("#2f8fb8", NIGHT_DEEP, clamp(night * 0.58 + storm * 0.22, 0, 1)),
    mid:    mixHex("#17608c", NIGHT_DEEP, clamp(night * 0.62 + storm * 0.22, 0, 1)),
    bottom: mixHex("#0a3150", NIGHT_DEEP, clamp(night * 0.66 + storm * 0.15, 0, 1))
  };
  const loc = LOCATION_TINT[state.location];
  if (loc) w = mixStops(w, loc.water, loc.mix);
  return mixStops(w, season.waterTint, SEASON_TINT_MIX * 0.7);
}

/** Where the sun (day half) or moon (night half) sits, in virtual units. */
export function skyBody(): { x: number; y: number; isSun: boolean } {
  const t = dayFrac();
  const half = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
  return { x: 130 + 1020 * half, y: CONFIG.WATER_TOP - 95 - 95 * Math.sin(Math.PI * half), isSun: t < 0.5 };
}
