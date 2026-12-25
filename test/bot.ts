// A stand-in player for the fight: sees everything 200 ms late, guesses where
// things are heading, and is a little off. Used to keep the giants fair.
import { state, setPhase } from "../src/state";
import { input } from "../src/input";
import { startRound, update } from "../src/update";
import { spawnFish } from "../src/spawn";
import { speciesById, sizeFactor } from "../src/config";
import { beatOf } from "../src/feats";
import { initSeed, rng } from "../src/util";

const TAPS = ["freeze", "wriggle", "chew", "charge"];
/** `answers`: does it answer runs, leaps, moves and feats? */
export function fight(id: string, seed: number, gearLevel = 0, delayMs = 200, answers = true): { won: boolean; seconds: number } {
  initSeed(seed + 1);
  for (const g of ["hook", "line", "reel"]) state.upgrades[g] = gearLevel;
  state.location = speciesById(id)!.location;
  startRound();
  state.weather = "clear"; state.weatherT = 1e9; state.round.bossAt = null;
  const f = spawnFish(true, speciesById(id)!);
  f.golden = false;
  f.sizeT = speciesById(id)!.rarity ? sizeFactor(f) : 0.5;
  state.hook.fish = f; state.hook.x = 800; state.hook.y = state.hook.targetY = 500;
  state.bite.timer = 1; setPhase("biting");
  input.justPressed = true; update(1 / 60);
  const seen: { m: number; v: number; z: number; zv: number }[] = [], late = Math.round(delayMs / 1000 * 60);
  let off = 0, hold = false, frames = 0;
  while (state.phase === "reeling" && frames < 60 * 90) {
    const r = state.reel!;
    seen.push({ m: r.marker, v: r.vel, z: r.zone, zv: r.zoneDir * r.zoneSpeed });
    const s = seen[Math.max(0, seen.length - 1 - late)]!;
    if (frames % 14 === 0) off = (rng() + rng() + rng() - 1.5) * 0.09;     // unsteady eye
    if (frames % 4 === 0) hold = s.m + s.v * 0.27 < s.z + s.zv * 0.2 + off;  // no faster than a thumb
    let thumb = hold && !(answers && r.jump && r.jump.t > 0.35);
    const m = answers ? r.move : null;
    if (m && m.t > 0.35) thumb = m.kind === "ray" || (m.kind === "crab" ? frames % 16 < 5 : m.kind === "squid" && m.t > 1.2 && m.t < 1.3);
    const f = answers && r.feat?.doneT === null ? r.feat : null, slow = f ? f.t - f.stepT > 0.45 : false;
    if (f && f.kind !== "dark" && f.kind !== "fade") { const b = beatOf(f); thumb = b ? Math.abs(b.off) < 0.12 : f.kind === "gulp" || f.kind === "circle" ? f.t > 0.35 : TAPS.includes(f.kind) && slow; }
    if (f && slow && f.kind === "shake") input.swipe = -f.dir;
    if (f && slow && f.kind === "ghost") input.swipe = f.dir;
    if (f && slow && f.kind === "sleep") input.swipeY = -1;
    if (f && slow && (f.kind === "mud" || f.kind === "roll")) input.swipe = f.step ? f.dir : 1;
    if (f && slow && f.kind === "dive") input.swipeY = -1;
    if (thumb && !input.pressed) { input.justPressed = true; input.at = null; }
    input.pressed = thumb;
    if (answers && r.run && !r.run.turned && r.run.t > 0.45) input.swipe = -r.run.dir;
    update(1 / 60); frames++;
  }
  input.pressed = false;
  return { won: !!state.banner?.landed, seconds: frames / 60 };
}

export function odds(id: string, n: number, gearLevel = 0, delayMs = 200, answers = true): { win: number; seconds: number } {
  let won = 0, secs = 0;
  for (let i = 0; i < n; i++) { const r = fight(id, i * 7919, gearLevel, delayMs, answers); if (r.won) { won++; secs += r.seconds; } }
  return { win: won / n, seconds: won ? secs / won : 0 };
}
