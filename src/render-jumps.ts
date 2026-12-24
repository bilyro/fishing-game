import { ctx } from "./render-scene";
import { C, ui, lakeToUi, lakeLabel, pill, word } from "./ui";
import { CONFIG, JUMP_AIR, JUMP_CALM } from "./config";
import { state } from "./state";
import { clamp } from "./util";

/* ------------------------------ JUMPS, DRAWN ----------------------------- */

const drop = (x: number, y: number, rx: number, ry: number, alpha: number): void => {
  ctx.fillStyle = "rgba(235, 250, 255," + alpha + ")"; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
};
const ring = (x: number, rx: number, ry: number, alpha: number, width: number): void => {
  ctx.strokeStyle = "rgba(255, 255, 255," + alpha + ")"; ctx.lineWidth = width;
  ctx.beginPath(); ctx.ellipse(x, CONFIG.WATER_TOP, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
};

/** Lake units: rings where it will come up, a crown of water going out and coming in, and drops off its back. */
export function drawJumpSplash(): void {
  const m = state.reel?.jump;
  if (!m) return;
  const h = state.hook, top = CONFIG.WATER_TOP, [up, down] = JUMP_AIR;
  ctx.save();
  if (m.t < up) for (let i = 0; i < 2; i++) { const k = (state.time * 2 + i / 2) % 1; ring(m.upX, 20 + k * 80, 5 + k * 16, 0.9 - k * 0.8, 4); }
  for (const [at, x] of [[up, m.upX], [down, m.upX + m.dir * 90]] as const) {
    const k = (m.t - at) / 0.6;
    if (k < 0 || k > 1) continue;
    for (let i = -4; i <= 4; i++) {
      drop(x + i * (14 + k * 16), top - Math.sin(Math.PI * Math.min(1, k * 0.85 + 0.15)) * (86 - i * i * 4), 6 * (1 - k * 0.5), 15 * (1 - k * 0.5), 0.92);
    }
    ring(x, 30 + k * 110, 8 + k * 20, 0.95 - k * 0.7, 5);
  }
  if (h.y < top - 30) for (let i = 0; i < 12; i++) {
    const k = (state.time * 1.6 + i * 0.137) % 1;
    drop(h.x - m.dir * (20 + i * 9), h.y + 14 + k * Math.max(20, top - h.y), 3, 5, 0.9 - k * 0.6);
  }
  ctx.restore();
}

/** UI units: what it is about to do, and what to do about it. */
export function drawJumpCall(): void {
  const m = state.reel?.jump;
  if (!m) return;
  const p = lakeToUi(state.hook.x, CONFIG.WATER_TOP + 130), x = clamp(p.x, Math.min(lakeToUi(362, 0).x + 320, ui.W - 185), ui.W - 185);
  const call = (title: string, sub = ""): void => {
    const k = m.calm ? 1 : 1 + Math.sin(state.time * 12) * 0.03;
    ctx.save(); ctx.translate(x, p.y); ctx.scale(k, k);
    lakeLabel(title, 0, 0, 30, m.calm ? C.green : C.gold);
    if (sub) pill([word(sub, 16, C.white)], 0, 22, 32, "center", 16);
    ctx.restore();
  };
  if (m.calm) call("NICE JUMP!");
  else if (m.held) call("SPLASH!");
  else if (m.t < JUMP_AIR[0]) call("IT'S GOING TO JUMP!", "LET GO");
  else if (m.t < JUMP_CALM[1]) call("LET GO!");
}
