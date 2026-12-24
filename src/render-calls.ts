import { ctx } from "./render-scene";
import { C, ui, lakeToUi, lakeLabel, pill, word } from "./ui";
import { state } from "./state";
import { clamp } from "./util";

/* What a hooked fish is doing and what to do about it: one big line, one small.
   Shared by runs, jumps and moves. UI units. */

/** As near `x` as fits clear of the fight panel, and never off the right side. */
export const callX = (x: number): number => clamp(x, Math.min(lakeToUi(362, 0).x + 320, ui.W - 185), ui.W - 185);

export function fightCall(x: number, y: number, title: string, sub = "", good = false): void {
  const k = good ? 1 : 1 + Math.sin(state.time * 12) * 0.03;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  lakeLabel(title, 0, 0, 30, good ? C.green : C.gold);
  if (sub) pill([word(sub, 16, C.white)], 0, 22, 32, "center", 16);
  ctx.restore();
}
