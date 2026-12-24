import { ctx } from "./render-scene";
import { C, box, lakeToUi } from "./ui";
import { fightCall } from "./render-calls";
import { CONFIG, MOVE_CALM, MOVE_HOLD, MOVE_SECONDS, MOVE_TAPS, SQUID_HIDE } from "./config";
import { state } from "./state";
import { isCoarsePointer } from "./input";
import { clamp } from "./util";

/* ------------------------------ MOVES, DRAWN ----------------------------- */

const blob = (x: number, y: number, rx: number, ry: number, fill: string): void => {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
};
const shape = (fill: string, x: number, y: number, pts: readonly (readonly [number, number])[]): void => {
  ctx.fillStyle = fill; ctx.beginPath(); for (const [dx, dy] of pts) ctx.lineTo(x + dx, y + dy); ctx.fill();
};

/** Lake units, over the creatures: the rock, the sand or the ink. */
export function drawMoveScene(): void {
  const m = state.reel?.move;
  if (!m) return;
  const h = state.hook, t = state.time, arrive = clamp((m.t - 0.15) / 0.25, 0, 1), leave = clamp((MOVE_SECONDS[m.kind] - m.t) / 0.25, 0, 1);
  ctx.save(); ctx.globalAlpha = Math.min(arrive, leave);
  if (m.kind === "crab") {
    const x = m.toX + 4 + (m.count && !m.ok ? Math.sin(t * 60) * 3 : 0), y = CONFIG.VH - 16;
    shape("#5d6f7a", x, y, [[-76, 16], [-58, -14], [-18, -30], [36, -24], [70, -2], [78, 16]]);
    shape("#8497a2", x, y, [[-58, -14], [-18, -30], [36, -24], [4, -14]]);
  } else if (m.kind === "ray") {
    if (m.ok) for (let i = 0; i < 9; i++) blob(m.toX - 30 + i * 20, CONFIG.VH - 30 - ((t * 60 + i * 13) % 34), 8, 6, "rgba(232,212,160,0.6)");
    else for (let i = 0; i < 26; i++) {                  // sand heaped over its edges
      const edge = Math.abs(i - 12.5) / 12.5;
      blob(h.x - 30 + i * 7 + Math.sin(i * 5) * 6, h.y + 28 - edge * 6 + Math.sin(i * 2.7) * 4, 8 + edge * 8, 4 + edge * 6, i % 3 ? "#d6bd85" : "#e9d6a0");
    }
  } else if (m.kind === "squid") {
    const k = clamp(m.t / 0.3, 0, 1), fade = clamp((MOVE_SECONDS.squid - m.t) / 0.8, 0, 1);
    ctx.globalAlpha = 1;
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, r = i ? 26 + (i % 3) * 20 : 0;
      blob(m.fromX + Math.cos(a) * r * k * 1.3, m.fromY + Math.sin(a) * r * k * 0.8 - m.t * 6, (30 + (i % 4) * 9) * k, (26 + (i % 3) * 8) * k,
           "rgba(48, 20, 74," + 0.62 * fade + ")");
    }
    if (!m.ok && m.t >= SQUID_HIDE) {
      ctx.strokeStyle = C.gold; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(h.x + 34, h.y + 6, 74 * (1 + Math.sin(t * 10) * 0.08), 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();
}

/** UI units: what it is doing, what to do about it, and how far along that is. */
export function drawMoveCall(): void {
  const m = state.reel?.move, sp = state.hook.fish?.species;
  if (!m || !sp) return;
  const fish = lakeToUi(state.hook.x, state.hook.y), x = fish.x, touch = isCoarsePointer;
  if (m.kind === "puffer") {
    const y = fish.y + 110;
    if (m.ok) fightCall(x, y, "PHEW!", "", true);
    else if (m.t < MOVE_CALM[1]) fightCall(x, y, sp.id === "lionfish" ? "TOO SPIKY TO PULL!" : "TOO ROUND TO PULL!", "LET GO AND WAIT");
  } else if (m.kind === "crab") {
    const y = lakeToUi(0, CONFIG.VH - 86).y - 112;
    if (m.ok) { fightCall(x, y, "SHAKEN LOOSE!", "", true); return; }
    const cx = fightCall(x, y, "IT'S GRIPPING A ROCK!", touch ? "TAP TAP TAP" : "PRESS SPACE " + MOVE_TAPS + " TIMES", false, 32);
    for (let i = 0; i < MOVE_TAPS; i++) box(cx - 40 + i * 30, y + 60, 20, 20, i < m.count ? C.green : C.panel, 10, C.white, 2);
  } else if (m.kind === "ray") {
    const y = lakeToUi(0, CONFIG.VH - 78).y - 112;
    if (m.ok) { fightCall(x, y, "PEELED UP!", "", true); return; }
    const cx = fightCall(x, y, "IT'S STUCK TO THE SAND!", "HOLD STEADY", false, 30);
    box(cx - 80, y + 62, 160, 16, C.panel, 8, C.white, 2);
    if (m.count > 0) box(cx - 78, y + 64, 156 * clamp(m.count / MOVE_HOLD, 0, 1), 12, C.green, 6);
  } else {
    const mid = lakeToUi((m.fromX + m.toX) / 2, 0).x, y = Math.max(108, lakeToUi(0, m.toY - 100).y - 62);
    if (m.ok) fightCall(mid, y, "GOT IT!", "", true);
    else if (m.t < SQUID_HIDE) fightCall(mid, y, "INK!", "WAIT FOR IT");
    else fightCall(mid, y, "THERE IT IS!", touch ? "TAP IT" : "PRESS SPACE");
  }
}
