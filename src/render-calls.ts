import { ctx } from "./render-scene";
import { C, ui, lakeToUi, box, panel, label, rowWidth, word } from "./ui";
import { state } from "./state";
import { clamp } from "./util";

/* What a hooked fish is doing and what to do about it: one big line, one small.
   Shared by runs, jumps and moves. UI units. */

const PANEL_RIGHT = 166;                 // the fight panel's width, in render-hud.ts

/** As near `x` as fits between the fight panel and the right side. `extra` leaves
    room below the words. Returns where its middle ended up. */
export function fightCall(x: number, y: number, title: string, sub = "", good = false, extra = 0): number {
  const w = Math.max(rowWidth([word(title, 27)]), sub ? rowWidth([word(sub, 16)]) : 0) + 44;
  x = clamp(x, lakeToUi(362, 0).x + PANEL_RIGHT + w / 2 + 14, ui.W - w / 2 - 12);
  const k = good ? 1 : 1 + Math.sin(state.time * 12) * 0.03;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const h = (sub ? 82 : 52) + extra;
  panel(-w / 2, -26, w, h, 18);
  box(-w / 2, -26, w, h, "transparent", 18, good ? C.green : C.gold, 2);
  label(title, 0, 0, 27, good ? C.green : C.gold, "center");
  if (sub) label(sub, 0, 34, 17, C.white, "center");
  ctx.restore();
  return x;
}
