import { CONFIG, CHUM_RADIUS, LINE_VIBE_FREQ, LINE_VIBE_MAX_AMP, LINE_VIBE_STRAIN_START, currentRodCosmetic } from "./config";
import { baitTaken } from "./gear";
import { ctx } from "./render-scene";
import { FLOAT_FOOT, FLOAT_TOP, LURE_HANG, LURE_RING, broken, floatPose, flying, getRodTip, mouth, rodLine, swing } from "./rod";
import { state } from "./state";
import { clamp } from "./util";

/* ---------------------------- FISHING LINE -------------------------------
   One twisted cord: off the reel, through the rod's rings, and from the tip
   to the float or into the mouth of what is hooked. It hangs loose while you
   wait and pulls straight as a fish pulls. Under the float a thin clear
   leader carries on down to the bait.                                      */

export interface Pt { x: number; y: number }
const STEPS = 36;
const REST = 900;                     // how gently loose line meets the water
const TWIST = 4.6;                    // how far apart the turns of the cord are

const waits = (): boolean => state.phase === "sinking" || state.phase === "waiting" || state.phase === "biting" || state.phase === "treasure";

/** A cast has left the rod and not yet come down. */
const inAir = (): boolean => state.phase === "casting" && flying.on;

/** The float is off the water but still on the line: thrown, or on its way home. */
const carried = (): boolean => flying.on && !broken.on && (inAir() || state.phase === "aiming" || state.phase === "resolving") && !(state.phase === "resolving" && state.banner?.landed);

/** Where the cord ends: at the float's top, in a fish's mouth, or at the ring of the bait. */
function lineEnd(): Pt {
  const h = state.hook;
  if (state.phase === "ready" || state.phase === "shop" || state.phase === "over") return { x: CONFIG.ROD_X + 3, y: LURE_HANG };
  if (waits()) {
    const f = floatPose(state.time, state.phase === "biting");
    return { x: h.x - Math.sin(f.tilt) * FLOAT_TOP, y: f.y - Math.cos(f.tilt) * FLOAT_TOP };
  }
  if (carried()) return { x: flying.x - Math.sin(flying.tilt) * FLOAT_TOP * flying.size, y: flying.y - Math.cos(flying.tilt) * FLOAT_TOP * flying.size };
  if (baitTaken()) return mouth.on ? { x: mouth.x, y: mouth.y } : { x: h.x, y: h.y };
  return { x: h.x, y: h.y - LURE_RING };
}

/** How far the middle of a cord this long hangs below a straight one. */
function slack(d: number): number {
  const h = state.hook;
  if (state.phase === "reeling") return d * 0.055 * (1 - clamp((state.reel?.strain ?? 0) * 1.3, 0, 0.92));
  if (state.phase === "biting") return d * 0.035;
  if (inAir()) return -d * (0.17 - 0.15 * flying.u);                                           // it streams out over the lake, and starts to fall
  if (!waits()) return d * 0.03;
  const pulled = clamp(Math.abs(h.x - h.targetX) / 60 + (h.jigT > 0 ? 0.5 : 0), 0, 0.75);     // moving the bait takes up the slack
  return d * 0.075 * (1 - pulled) * (1 + 0.07 * Math.sin(state.time * 0.9));
}

let hang = 0, hangT = -1;             // the slack, eased, so it is taken up and never jumps

/** Works out the slack for this frame. Call once, before anything reads the line. */
export function settleLine(): void {
  const tip = getRodTip(state.rodBend), end = lineEnd(), want = slack(Math.hypot(end.x - tip.x, end.y - tip.y)), dt = state.time - hangT;
  hang = hangT < 0 || dt < 0 || dt > 0.5 ? want : hang + (want - hang) * (1 - Math.exp(-dt * 11));
  hangT = state.time;
}

/** A point on the cord: 0 at its far end, 1 at the rod's tip. */
export function onLine(k: number): Pt {
  const tip = getRodTip(state.rodBend), end = lineEnd(), t = 1 - k;
  let x = tip.x + (end.x - tip.x) * t, y = tip.y + (end.y - tip.y) * t + 4 * hang * t * k;
  if (waits()) { const over = CONFIG.WATER_TOP - 1 - y; y = CONFIG.WATER_TOP - 1 - (over + Math.sqrt(over * over + REST * t * k)) / 2; }   // loose line settles softly on the water
  // Thrown line comes off the reel in waves, which run out along it after the lure and die away.
  if (inAir()) {
    const dx = end.x - tip.x, dy = end.y - tip.y, d = Math.hypot(dx, dy) || 1, near = clamp(t * d / 40, 0, 1) * k ** 1.2, a = 15 * near * Math.sin(Math.PI * Math.min(1, flying.u * 1.1)) ** 0.7 * Math.sin((k * d + 30) / 21);
    x -= dy / d * a; y += dx / d * a;
  }
  // It hums as it nears breaking, and never moves at its two ends.
  const strain = state.phase === "reeling" ? state.reel?.strain ?? 0 : 0, hum = clamp((strain - LINE_VIBE_STRAIN_START) / (1 - LINE_VIBE_STRAIN_START), 0, 1) * LINE_VIBE_MAX_AMP;
  if (hum > 0) {
    const d = Math.hypot(end.x - tip.x, end.y - tip.y) || 1, w = state.time * LINE_VIBE_FREQ;
    const off = hum * Math.sin(Math.PI * t) * (Math.sin(w + t * 21.4) * 0.6 + Math.sin(w * 1.7 + t * 11.7) * 0.4);
    x -= (end.y - tip.y) / d * off; y += (end.x - tip.x) / d * off;
  }
  return { x, y };
}

function trace(p: Pt[], dy = 0): void {
  ctx.beginPath();
  p.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y + dy) : ctx.moveTo(q.x, q.y + dy)));
}
function stroke(p: Pt[], color: string, width: number, dy = 0): void {
  trace(p, dy); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

/** The cord itself: a dark edge, its colour, the turns of its strands, and light along its top. */
function cord(p: Pt[], color: string, w: number, slide: number): void {
  stroke(p, "rgba(20, 14, 12, 0.55)", w + 1.5);
  stroke(p, color, w);
  ctx.beginPath();
  let next = slide;
  for (let i = 1, gone = 0; i < p.length; i++) {
    const a = p[i - 1]!, b = p[i]!, L = Math.hypot(b.x - a.x, b.y - a.y);
    if (L < 0.01) continue;
    const ux = (b.x - a.x) / L, uy = (b.y - a.y) / L;
    for (; next < gone + L; next += TWIST) {
      const x = a.x + ux * (next - gone), y = a.y + uy * (next - gone);
      ctx.moveTo(x - ux * 1.3 - uy * w * 0.5, y - uy * 1.3 + ux * w * 0.5);
      ctx.lineTo(x + ux * 1.3 + uy * w * 0.5, y + uy * 1.3 - ux * w * 0.5);
    }
    gone += L;
  }
  ctx.strokeStyle = "rgba(70, 40, 22, 0.55)"; ctx.lineWidth = 0.95; ctx.stroke();
  stroke(p, "rgba(255, 255, 255, 0.4)", w * 0.25, -w * 0.22);
}

function ball(x: number, y: number, r: number, color: string, light: string): void {
  ctx.fillStyle = "rgba(10, 14, 20, 0.5)"; ctx.beginPath(); ctx.arc(x, y, r + 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = light; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.35, 0, Math.PI * 2); ctx.fill();
}

function rings(x: number, y: number, r: number): void {
  ctx.strokeStyle = "rgb(214, 244, 255)"; ctx.lineWidth = 2;
  for (let i = 0; i < 2; i++) {
    const t = (state.time * 0.8 + i * 0.5) % 1;
    ctx.globalAlpha = 0.24 * (1 - t);
    ctx.beginPath(); ctx.ellipse(x, y, r * (0.35 + t), r * (0.1 + t * 0.26), 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** Thin clear line from the float down to the bait, swaying a little, with two lead weights on it. */
function leader(): void {
  const h = state.hook, f = floatPose(state.time, state.phase === "biting"), taken = baitTaken() && mouth.on;
  const a = { x: h.x + Math.sin(f.tilt) * FLOAT_FOOT, y: f.y + Math.cos(f.tilt) * FLOAT_FOOT }, b = taken ? { x: mouth.x, y: mouth.y } : { x: h.x, y: h.y - LURE_RING };
  const L = b.y - a.y;
  if (L < 4) return;
  const sway = Math.min(9, L * 0.03) * Math.sin(state.time * 0.8) - clamp((h.targetX - h.x) * 0.12, -14, 14);
  const at = (t: number): Pt => ({ x: a.x + (b.x - a.x) * t + sway * Math.sin(Math.PI * t), y: a.y + L * t });
  const p = Array.from({ length: 17 }, (_, i) => at(i / 16));
  stroke(p, "rgba(6, 26, 40, 0.28)", 2.6);
  stroke(p, "rgba(236, 248, 255, 0.72)", 1.2);
  if (L > 90) for (const up of [30, 39]) { const q = at(1 - up / L); ball(q.x, q.y, 2.9, "#6d7884", "#dfe7ee"); }
  if (!taken) ball(b.x, b.y - 1, 1.7, "#e9f3f8", "#ffffff");
}

/** The air swept by the rod's tip as it comes over. */
function whoosh(): void {
  const p = swing.trail, n = p.length; if (n < 3) return;
  ctx.strokeStyle = "#ffffff";
  for (let i = 1; i < n; i++) { ctx.globalAlpha = 0.34 * (i / n) ** 1.5; ctx.lineWidth = 9 * i / n; ctx.beginPath(); ctx.moveTo(p[i - 1]!.x, p[i - 1]!.y); ctx.lineTo(p[i]!.x, p[i]!.y); ctx.stroke(); }
  ctx.globalAlpha = 1;
}

/** A cord that starts at (x, y) and goes where `way` says, step by step. */
function strand(x: number, y: number, long: number, way: (k: number) => number): Pt[] {
  const p = [{ x, y }], n = 40;
  for (let i = 1; i <= n; i++) { const a = way(i / n); x += Math.cos(a) * long / n; y += Math.sin(a) * long / n; p.push({ x, y }); }
  return p;
}
/** A broken line: the end on the rod cracks back like a whip and drops limp, the other trails after the fish and is gone. */
function loose(color: string): void {
  const tip = getRodTip(state.rodBend), t = state.time - broken.at, dx = broken.x - tip.x, dy = broken.y - tip.y, far = Math.hypot(dx, dy), aim = Math.atan2(dy, dx);
  const back = clamp(t / 0.42, 0, 1), long = 26 + (far * 0.6 - 26) * (1 - back) ** 1.6, drop = clamp((t - 0.12) / 0.5, 0, 1), limp = drop * drop * (3 - 2 * drop), whip = 1.5 * Math.exp(-t * 3.2) * Math.min(1, t * 14);
  cord(strand(tip.x, tip.y, long, (k) => aim + (Math.PI / 2 - aim) * limp - k * 1.1 * Math.sin(Math.PI * back) + whip * k * Math.sin(k * 8 - t * 27)), color, 2.7, TWIST);
  const left = 1 - clamp((t - 0.5) / 0.7, 0, 1);
  if (left <= 0) return;
  const x = mouth.on ? mouth.x : broken.x, y = mouth.on ? mouth.y : broken.y, rear = Math.atan2(CONFIG.WATER_TOP - 40 - y, tip.x - x);
  ctx.globalAlpha = left; cord(strand(x, y, Math.min(120, far * 0.38), (k) => rear + (0.35 + 0.5 * k) * Math.sin(k * 7 - t * 9) * Math.min(1, t * 4) - k * 0.5), color, 2.4, TWIST); ctx.globalAlpha = 1;
}

export function drawLineAndHook(): void {
  settleLine();
  const color = currentRodCosmetic(state.rodCosmetic).lineColor, steps = inAir() ? STEPS * 4 : STEPS, p = Array.from({ length: steps + 1 }, (_, i) => onLine(1 - i / steps)), end = p[steps]!;
  ctx.save();
  ctx.lineCap = "round"; ctx.lineJoin = "round";

  // Off the reel and through the rings, close along the rod.
  for (let i = 0, run: Pt[] = []; i <= rodLine.length; i++) {
    const q = rodLine[i]; if (q && !q.hid) { run.push(q); continue; }
    if (run.length > 1) { stroke(run, "rgba(20, 14, 12, 0.5)", 2); stroke(run, color, 1.1); }
    run = [];
  }
  whoosh();

  if (waits()) leader(); else if (carried()) { const h = state.hook, q = [{ x: flying.x + Math.sin(flying.tilt) * FLOAT_FOOT * flying.size, y: flying.y + Math.cos(flying.tilt) * FLOAT_FOOT * flying.size }, { x: h.x, y: h.y - LURE_RING }]; stroke(q, "rgba(236, 248, 255, 0.8)", 1.3); }
  if (state.phase === "resolving" && broken.on) { loose(color); ctx.restore(); return; }
  // Winding in draws the turns of the cord toward the rod.
  const wound = state.phase === "reeling" ? (state.reel?.progress ?? 0) * 420 : 0;
  cord(p, color, 2.7, TWIST - wound % TWIST);

  // What is under water is bluer and dimmer, and the water rings where it goes in.
  const wet = p.findIndex((q) => q.y > CONFIG.WATER_TOP);
  if (wet > 0) {
    const a = p[wet - 1]!, b = p[wet]!, k = (CONFIG.WATER_TOP - a.y) / (b.y - a.y), dip = { x: a.x + (b.x - a.x) * k, y: CONFIG.WATER_TOP };
    ctx.lineCap = "butt"; stroke([dip, ...p.slice(wet)], "rgba(38, 112, 146, 0.34)", 4.2); ctx.lineCap = "round";
    rings(dip.x, dip.y + 1, 26);
  }
  if (waits() || carried()) ball(end.x, end.y, 2.1, color, "#ffffff");      // the knot

  for (const u of state.pulses) {                             // jig rings
    ctx.globalAlpha = (u.big ? 0.55 : 0.4) * (1 - u.t / 0.9);
    ctx.strokeStyle = u.big ? "#9df3bd" : "#ffe08a"; ctx.lineWidth = u.big ? 5 : 3;
    ctx.beginPath(); ctx.arc(u.x, u.y, 20 + u.t * (u.big ? CHUM_RADIUS / 0.9 : 240), 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (waits()) rings(state.hook.x, CONFIG.WATER_TOP + 2, 46);
  ctx.restore();
}
