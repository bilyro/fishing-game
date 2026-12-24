import { ctx } from "./render-scene";
import { C, ui, lakeToUi, lakeLabel, pill, word } from "./ui";
import { CONFIG } from "./config";
import { state } from "./state";
import { isCoarsePointer } from "./input";
import { clamp } from "./util";

/* ------------------------------ RUNS, DRAWN ------------------------------ */

/** Lake units: a wake on the surface behind a running fish, and bubbles along the way it came. */
export function drawRunWake(): void {
  const m = state.reel?.run;
  if (!m) return;
  const h = state.hook, top = CONFIG.WATER_TOP, back = m.turned ? m.dir : -m.dir;
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = "rgba(235, 250, 255," + (0.85 - i * 0.22) + ")"; ctx.lineWidth = 7 - i * 1.5;
    const x = h.x + back * i * 55, s = 14 + i * 9;
    ctx.beginPath(); ctx.moveTo(x + back * 44, top - s * 0.6); ctx.lineTo(x, top); ctx.lineTo(x + back * 44, top + s * 0.6); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(200, 235, 255, 0.75)"; ctx.lineWidth = 2.5;
  for (let i = 1; i < 9; i++) {
    ctx.beginPath(); ctx.arc(h.x + back * (60 + i * 30), h.y + Math.sin(i * 2.3 + state.time * 9) * 14, 9 - i * 0.7, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

/** A chunky arrow pointing left (-1) or right (1). */
function chevron(x: number, y: number, dir: number): void {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.fillStyle = C.gold; ctx.strokeStyle = "rgba(4,16,30,0.55)"; ctx.lineWidth = 4; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(14, 0); ctx.lineTo(-14, 20); ctx.lineTo(-7, 0); ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.restore();
}

/** UI units: what the fish is doing and what to do about it. */
export function drawRunCall(): void {
  const m = state.reel?.run;
  if (!m) return;
  const fish = lakeToUi(state.hook.x, state.hook.y);
  // Clear of the fight panel where there is room, and never off the right side or the bottom.
  const x = clamp(fish.x, Math.min(lakeToUi(362, 0).x + 320, ui.W - 185), ui.W - 185), y = Math.min(fish.y + 104, ui.H - 74);
  if (m.turned) { lakeLabel("TURNED IT!", x, y, 30, C.green); return; }
  const k = 1 + Math.sin(state.time * 12) * 0.03;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  lakeLabel("IT'S RUNNING!", 0, 0, 30, C.gold);
  pill([word(isCoarsePointer ? "SWIPE THE OTHER WAY" : "PRESS THE OTHER ARROW", 16, C.white)], 0, 22, 32, "center", 16);
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = ((state.time * 3 - i / 3) % 1 + 1) % 1 > 0.5 ? 1 : 0.7;
    chevron(x - m.dir * (i - 1) * 30, y - 44, -m.dir);
  }
  ctx.globalAlpha = 1;
}
