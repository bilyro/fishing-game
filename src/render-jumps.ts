import { ctx } from "./render-scene";
import { lakeToUi } from "./ui";
import { fightCall } from "./render-calls";
import { CONFIG, JUMP_AIR, JUMP_CALM } from "./config";
import { state } from "./state";

/* ------------------------------ JUMPS, DRAWN ----------------------------- */

const ring = (x: number, rx: number, ry: number, alpha: number, width: number): void => {
  ctx.strokeStyle = "rgba(255, 255, 255," + alpha + ")"; ctx.lineWidth = width;
  ctx.beginPath(); ctx.ellipse(x, CONFIG.WATER_TOP, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
};

/** Lake units: rings where it will come up. */
export function drawJumpSplash(): void {
  const m = state.reel?.jump;
  if (!m) return;
  const [up] = JUMP_AIR;
  ctx.save();
  if (m.t < up) for (let i = 0; i < 2; i++) { const k = (state.time * 2 + i / 2) % 1; ring(m.upX, 20 + k * 80, 5 + k * 16, 0.9 - k * 0.8, 4); }
  ctx.restore();
}

/** UI units: what it is about to do, and what to do about it. */
export function drawJumpCall(): void {
  const m = state.reel?.jump;
  if (!m) return;
  const p = lakeToUi(state.hook.x, CONFIG.WATER_TOP + 130), call = (title: string, sub = ""): number => fightCall(p.x, p.y, title, sub, m.calm);
  if (m.calm) call("NICE JUMP!");
  else if (m.held) call("SPLASH!");
  else if (m.t < JUMP_AIR[0]) call("IT'S GOING TO JUMP!", "LET GO");
  else if (m.t < JUMP_CALM[1]) call("LET GO!");
}
