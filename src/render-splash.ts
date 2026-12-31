import { CONFIG } from "./config";
import { ctx } from "./render-scene";
import { CROWN_SECONDS, crowns } from "./splash";
import type { Crown } from "./splash";
import { state } from "./state";
import { clamp } from "./util";

/* ----------------------------- WATER, DRAWN ------------------------------ */

const FINGERS = 9, FALL = 2.15;        // fingers round each half of the rim, and how hard they fall
const TAU = Math.PI * 2;
const some = (n: number): number => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const ease = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
interface P { x: number; y: number }

/** A drop, drawn out along the way it flies, with light on its shoulder. */
function drop(x: number, y: number, r: number, vx: number, vy: number, alpha: number): void {
  const v = Math.hypot(vx, vy), long = 1 + Math.min(1.3, v / 420);
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(vy, vx)); ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(214, 240, 251, 0.92)"; ctx.beginPath(); ctx.ellipse(0, 0, r * long, r / Math.sqrt(long), 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "rgba(70, 148, 186, 0.45)"; ctx.beginPath(); ctx.ellipse(-r * 0.15, r * 0.28, r * long * 0.72, r * 0.42 / Math.sqrt(long), 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(r * 0.25 * long, -r * 0.3, r * 0.34, r * 0.22, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

/** One side of the sheet, from its foot on the water up to its torn rim and back. */
function sheet(foot: P[], rim: P[], top: number, alpha: number, front: boolean): void {
  const g = ctx.createLinearGradient(0, CONFIG.WATER_TOP + 8, 0, Math.min(CONFIG.WATER_TOP - 6, top));
  g.addColorStop(0, "rgba(240, 250, 255," + (front ? 0.9 : 0.7) + ")"); g.addColorStop(0.25, "rgba(168, 216, 237," + (front ? 0.5 : 0.55) + ")"); g.addColorStop(0.6, "rgba(206, 236, 248," + (front ? 0.62 : 0.6) + ")"); g.addColorStop(1, "rgba(250, 254, 255, 0.95)");
  const edge = (): void => { for (let i = 1; i < rim.length - 1; i++) { const a = rim[i]!, b = rim[i + 1]!; ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2); } ctx.lineTo(rim[rim.length - 1]!.x, rim[rim.length - 1]!.y); };
  ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(foot[0]!.x, foot[0]!.y); ctx.lineTo(rim[0]!.x, rim[0]!.y); edge();
  for (let i = foot.length - 1; i > 0; i--) ctx.lineTo(foot[i]!.x, foot[i]!.y);
  ctx.closePath(); ctx.fill();
}

function crown(c: Crown): void {
  const t = state.time - c.at, u = t / CROWN_SECONDS, y0 = CONFIG.WATER_TOP, R = 40 * c.size, H = 118 * c.size;
  if (u < 0 || u >= 1) return;
  // How high a finger is: thrown up, slowed and pulled back down.
  const high = (i: number, at = u): number => { const k = at / (0.62 + 0.34 * some(c.seed + i)); return k >= 1 ? 0 : 4 * k * (1 - k) * (0.62 + 0.38 * some(c.seed + i * 3.7)); };
  const wide = R * (0.62 + 0.75 * Math.sqrt(u));
  // Foam and rings where it went through.
  for (let i = 0; i < 3; i++) {
    const k = u * 1.25 - i * 0.17; if (k <= 0 || k >= 1) continue;
    ctx.globalAlpha = 0.75 * (1 - k) ** 1.4; ctx.strokeStyle = "#f2fbff"; ctx.lineWidth = (3.4 - i * 0.7) * (1 - k * 0.6);
    ctx.beginPath(); ctx.ellipse(c.x, y0 + 1, R * (0.7 + k * 2.6), R * (0.17 + k * 0.5), 0, 0, TAU); ctx.stroke();
  }
  const fall = 1 - ease(0.42, 0.78, u), half = (front: boolean): void => {
    const foot: P[] = [], rim: P[] = [], beads: [number, number, number][] = [], side = front ? 0 : FINGERS; let top = y0;
    // A point of the rim: how far round, and how high.
    const at = (a: number, h: number): P => { const out = wide * (1 + 0.62 * h / H), p = { x: c.x + Math.cos(a) * out, y: y0 + Math.sin(a) * out * 0.2 - h }; top = Math.min(top, p.y); return p; };
    const low = (i: number): number => high(i + 0.5) * (0.30 + 0.25 * some(c.seed + i * 9.1)) * H * (front ? 0.82 : 1) * (1 - 0.5 * ease(0.2, 0.6, u));
    for (let n = 0; n < FINGERS; n++) {
      const i = side + n, step = Math.PI / FINGERS, a = (i + 0.5 + 0.5 * (some(c.seed + i * 2.3) - 0.5)) * step, h = Math.max(low(i), high(i) * H * (front ? 0.82 : 1)), thin = step * (0.10 + 0.12 * some(c.seed + i * 4.9));
      const from = low(i), to = low((i + 1) % (FINGERS * 2)), mid = (from + to) / 2;
      rim.push(at(i * step, from), at(a - step * 0.3, mid * 0.9 + h * 0.1), at(a - thin, mid + (h - mid) * 0.62), at(a - thin * 0.6, h), at(a + thin * 0.6, h), at(a + thin, mid + (h - mid) * 0.62), at(a + step * 0.3, mid * 0.9 + h * 0.1));
      if (n === FINGERS - 1) rim.push(at((i + 1) * step, to));
      // The end of a finger gathers into a bead before it lets go.
      if (h > 7) { const tip = at(a, h + 1); beads.push([tip.x, tip.y, (1.5 + 2.1 * some(c.seed + i * 6.7)) * Math.sqrt(c.size) * (0.6 + 0.6 * ease(0.1, 0.5, u))]); }
    }
    for (let j = 0; j <= 16; j++) { const a = side / FINGERS * Math.PI + j / 16 * Math.PI; foot.push({ x: c.x + Math.cos(a) * wide * 0.82, y: y0 + Math.sin(a) * wide * 0.2 }); }
    if (fall > 0) { sheet(foot, rim, top, fall * (front ? 0.9 : 0.8), front); for (const [x, y, r] of beads) drop(x, y, r, (x - c.x) * 2, -60, fall); }
  };
  half(false);
  // The last spout, from the hole closing behind it.
  const s = clamp((u - 0.34) / 0.6, 0, 1);
  if (s > 0 && s < 1 && c.size > 0.5) {
    const tall = H * 0.62 * 4 * s * (1 - s), w = R * 0.20 * (1 - s * 0.45), g = ctx.createLinearGradient(c.x - w, 0, c.x + w, 0);
    g.addColorStop(0, "rgba(244, 252, 255, 0.9)"); g.addColorStop(0.55, "rgba(168, 216, 236, 0.75)"); g.addColorStop(1, "rgba(236, 249, 255, 0.9)");
    ctx.globalAlpha = 1 - ease(0.7, 1, s); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(c.x - w * 2.4, y0 + 2);
    ctx.bezierCurveTo(c.x - w * 0.9, y0 - tall * 0.1, c.x - w * 0.55, y0 - tall * 0.6, c.x - w * 0.5, y0 - tall); ctx.quadraticCurveTo(c.x, y0 - tall - w * 1.5, c.x + w * 0.5, y0 - tall); ctx.bezierCurveTo(c.x + w * 0.55, y0 - tall * 0.6, c.x + w * 0.9, y0 - tall * 0.1, c.x + w * 2.4, y0 + 2); ctx.fill();
    drop(c.x + w * 0.2, y0 - H * 0.86 * 4 * s * (1 - s * 0.96) * 0.98, w * 0.75, 0, 60, 1 - ease(0.8, 1, s));
  }
  half(true);
  // Drops torn off the fingers, each on its own way down.
  const n = Math.round(20 + 18 * c.size);
  for (let i = 0; i < n; i++) {
    const q = c.seed * 1.7 + i * 5.13, born = 0.06 + 0.2 * some(q), life = 0.5 + 0.42 * some(q + 1), k = t - born * CROWN_SECONDS; if (k < 0) continue;
    const a = some(q + 2) * TAU, vx = Math.cos(a) * R * (1.1 + 1.7 * some(q + 3)), vy = -H * (1.7 + 2.0 * some(q + 4)), g = H * FALL * 2.6;
    const x = c.x + Math.cos(a) * R * 0.8 + vx * k, y = y0 - H * 0.16 + Math.sin(a) * R * 0.2 + vy * k + g * k * k / 2;
    if (y > y0 + Math.sin(a) * R * 0.3) continue;
    drop(x, y, (1.2 + 2.6 * some(q + 5) ** 2) * Math.sqrt(c.size), vx, vy + g * k, 1 - ease(life * 0.8, life * 1.3, k));
  }
}

/** Lake units, over the line and the creatures. */
export function drawCrowns(): void {
  if (!crowns.length) return;
  ctx.save(); ctx.lineJoin = "round"; for (const c of crowns) crown(c); ctx.restore();
}
