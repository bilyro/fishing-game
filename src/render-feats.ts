import { ctx, fillScreen, worldBounds } from "./render-scene";
import { C, box, lakeToUi } from "./ui";
import { fightCall } from "./render-calls";
import { chevron } from "./render-runs";
import { CONFIG, FEAT_CALM, FEAT_HOLD, FEAT_STEPS } from "./config";
import { featOver } from "./feats";
import { getRodTip } from "./rod";
import { isCoarsePointer } from "./input";
import { state } from "./state";
import { clamp, lerp, smooth } from "./util";
import type { Feat } from "./types";

/* ----------------------------- FEATS, DRAWN ----------------------------- */

const TAU = Math.PI * 2;
/** The same "random" number for the same i, so nothing here touches the game's dice. */
const rnd = (i: number): number => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
const ease = (t: number, a: number, b: number): number => smooth(clamp((t - a) / (b - a), 0, 1));

/** Soft round spots, painted once each: large gradients every frame are slow on a phone. */
const spots = new Map<string, HTMLCanvasElement>();
function glow(x: number, y: number, r: number, rgb: string, alpha: number): void {
  if (alpha <= 0.01) return;
  let c = spots.get(rgb);
  if (!c) {
    c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d")!, s = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    s.addColorStop(0, "rgba(" + rgb + ",1)"); s.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = s; g.fillRect(0, 0, 128, 128); spots.set(rgb, c);
  }
  const was = ctx.globalAlpha; ctx.globalAlpha = was * Math.min(1, alpha);
  ctx.drawImage(c, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = was;
}

function bolt(x0: number, y0: number, x1: number, y1: number, amp: number, n: number, seed: number, w: number): void {
  const nx = y1 - y0, ny = x0 - x1, L = Math.hypot(nx, ny) || 1;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const k = i / n, o = i && i < n ? (rnd(seed + i) - 0.5) * 2 * amp : 0;
    ctx.lineTo(x0 + (x1 - x0) * k + nx / L * o, y0 + (y1 - y0) * k + ny / L * o);
  }
  for (const [c, lw] of [["rgba(255,226,70,0.45)", w * 3.4], ["#ffe14a", w * 1.5], ["#ffffff", w * 0.6]] as const) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); }
}
function star(x: number, y: number, r: number, c: string): void {
  ctx.fillStyle = c; ctx.beginPath();
  for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, q = j % 2 ? r * 0.3 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  ctx.fill();
}
/** A point on the fishing line: 0 at the fish, 1 at the rod. Follows drawLineAndHook. */
function onLine(k: number): [number, number] {
  const h = state.hook, tip = getRodTip(state.rodBend), q = 1 - k, d = Math.hypot(h.x - tip.x, h.y - tip.y), reach = Math.min(clamp(d * 0.35, 20, 90), d * 0.5);
  const cx = tip.x + tip.dirX * reach, cy = tip.y + tip.dirY * reach, a = (1 - q) ** 2, b = 2 * q * (1 - q), c = q * q;
  return [a * tip.x + b * cx + c * h.x, a * tip.y + b * cy + c * h.y];
}

/* ---- on the lake, in lake units ---- */

function sparks(m: Feat): void {
  const h = state.hook, over = featOver(m), f = Math.floor(m.t * (state.settings.reduceShake ? 3 : 10));
  if (over < 0) {
    glow(h.x + 60, h.y + 5, 150, "255,230,90", 0.5 * ease(m.t, 0, 0.3));
    for (let i = 0; i < 4; i++) bolt(h.x + 10 + i * 34, h.y - 26 + (i % 2) * 44, h.x + 40 + i * 34, h.y - 30 + ((i + 1) % 2) * 60, 14, 5, i * 9 + f, 2.6);
    const k = clamp((m.t - 0.1) / (FEAT_CALM.spark[1] - 0.1), 0, 1), n = Math.ceil(k * 9);
    for (let i = 0; i < n; i++) { const a = onLine(Math.min(k, i / 9)), b = onLine(Math.min(k, (i + 1) / 9)); bolt(a[0], a[1], b[0], b[1], 9, 4, 50 + i * 7 + f, 2.4); }
    const [x, y] = onLine(k); glow(x, y, 50, "255,240,130", 0.95);
  } else if (over < 0.4) {                                   // it bursts at the rod; a held line lights up with it
    const k = over / 0.4, [x, y] = onLine(1);
    ctx.globalAlpha = 1 - k;
    if (!m.ok) for (let i = 0; i < 9; i++) { const a = onLine(i / 9), b = onLine((i + 1) / 9); bolt(a[0], a[1], b[0], b[1], 14, 4, i * 7 + f, 3.4); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; bolt(x + Math.cos(a) * 20 * (1 + k), y + Math.sin(a) * 20 * (1 + k), x + Math.cos(a) * (60 + 50 * k), y + Math.sin(a) * (60 + 50 * k), 10, 4, i * 11 + f, 2.2); }
    glow(x, y, 130, "255,235,120", 0.8);
  }
}

function darkness(m: Feat): void {
  const h = state.hook, x = h.x - 14, y = h.y - 48, k = lampDark(m), out = m.doneT === null ? 0 : ease(featOver(m), 0, 0.8), r = 190 + out * 500, a = 0.94 * k;
  const g = ctx.createRadialGradient(x, y, 6, x, y, r);
  g.addColorStop(0, "rgba(2,6,16,0)"); g.addColorStop(0.35, "rgba(2,6,16," + a * 0.27 + ")"); g.addColorStop(1, "rgba(2,6,16," + a + ")");
  fillScreen(g);
  const p = k * (0.85 + Math.sin(m.t * 9) * 0.15);
  glow(x, y, 120, "150,255,220", 0.55 * p); glow(x, y, 32, "240,255,235", p);
}

function shakes(m: Feat): void {
  if (m.doneT !== null) return;
  const h = state.hook;
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = "rgba(240,250,255," + (0.9 - ((i + Math.floor(m.t * 9)) % 3) * 0.28) + ")"; ctx.lineWidth = 7 - i;
    ctx.beginPath(); ctx.arc(h.x - 40 * m.dir, h.y, 96 + i * 26, m.dir < 0 ? Math.PI - 0.5 : -0.5, m.dir < 0 ? Math.PI + 0.5 : 0.5); ctx.stroke();
  }
}

function plunge(m: Feat): void {
  const h = state.hook, a = ease(m.t, 0.1, 0.4) * (m.doneT === null ? 1 : 1 - ease(featOver(m), 0, 0.5)), top = CONFIG.WATER_TOP;
  ctx.globalAlpha = a; ctx.strokeStyle = "rgba(235,248,255,0.7)"; ctx.lineWidth = 6;
  for (let i = 0; i < 6; i++) {
    const y = h.y - 205 - (m.t * 260 + i * 37) % 110, x = h.x + 6 + i * 26;
    if (y > top) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 55); ctx.stroke(); }
  }
  ctx.strokeStyle = "rgba(225,245,255,0.85)"; ctx.lineWidth = 2.5;
  for (let i = 0; i < 16; i++) {
    const y = h.y - 130 - (rnd(i + 40) * 200 + m.t * 120) % 220;
    if (y > top) { ctx.beginPath(); ctx.arc(h.x + rnd(i) * 150, y, 4 + rnd(i + 9) * 8, 0, TAU); ctx.stroke(); }
  }
}

function mud(m: Feat): void {
  const h = state.hook, up = ease(m.t, 0, 0.6), over = featOver(m), fade = over < 0 || m.ok ? 1 : 1 - ease(over, 0.2, 0.9);
  const gone = (half: number): number => m.step > half ? (m.step === half + 1 ? ease(m.t - m.stepT, 0, 0.35) : 1) : 0;
  for (let i = 0; i < 64; i++) {
    const g = gone(i % 2), a = up * (1 - g) * fade, r = 46 + rnd(i + 200) * 62;
    glow(h.x - 150 + rnd(i) * 560 + (i % 2 ? 1 : -1) * g * 190 + Math.sin(m.t * 1.6 + i) * 12, CONFIG.VH - rnd(i + 90) * 430 * up, r * 1.35, i % 3 ? "104,80,48" : "134,106,66", 0.8 * a);
  }
}

function gulp(m: Feat): void {
  const h = state.hook, a = ease(m.t, 0, 0.3) * (m.doneT === null ? 1 : 1 - ease(featOver(m), 0, 0.2));
  if (a <= 0) return;
  ctx.globalAlpha = a;
  for (let i = 0; i < 26; i++) {
    const ang = Math.PI - 0.95 + rnd(i) * 1.9, k = 1 - (m.t * 1.1 + rnd(i + 70)) % 1, near = 24 + k * 220, far = near + 30 * k + 8, sw = k * 0.5;
    ctx.strokeStyle = "rgba(240,252,255," + (0.85 - k * 0.5) + ")"; ctx.lineWidth = 3 + (1 - k) * 3;
    ctx.beginPath(); ctx.moveTo(h.x + Math.cos(ang + sw) * near, h.y + Math.sin(ang + sw) * near); ctx.lineTo(h.x + Math.cos(ang + sw + 0.06) * far, h.y + Math.sin(ang + sw + 0.06) * far); ctx.stroke();
    if (i % 3 === 0) { ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(h.x + Math.cos(ang) * near, h.y + Math.sin(ang) * near, 4 + k * 8, 0, TAU); ctx.stroke(); }
  }
}

function wave(m: Feat): void {
  const cx = lerp(1350, 520, clamp(m.t / 2.5, 0, 1)), H = 118 * ease(m.t, 0.1, 0.7) * (1 - ease(m.t, 2.0, 2.6));
  if (H < 6) return;
  const top = CONFIG.WATER_TOP, y = (x: number): number => top + 8 - H * Math.exp(-(((x - cx) / (x < cx ? 95 : 190)) ** 2));
  const g = ctx.createLinearGradient(0, top - H, 0, top + 40);
  g.addColorStop(0, "#7fc6de"); g.addColorStop(0.5, "#3f86a8"); g.addColorStop(1, "rgba(38,92,124,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - 420, top + 40);
  for (let x = cx - 420; x <= cx + 560; x += 14) ctx.lineTo(x, y(x));
  ctx.lineTo(cx + 560, top + 40); ctx.fill();
  ctx.globalAlpha = Math.min(1, H / 40); ctx.strokeStyle = "rgba(245,253,255,0.95)"; ctx.lineWidth = 8; ctx.beginPath();
  for (let x = cx - 110; x <= cx + 150; x += 10) ctx.lineTo(x, y(x));
  ctx.stroke();
  ctx.fillStyle = "rgba(245,253,255,0.9)";
  for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.arc(cx - 70 + rnd(i) * 130, y(cx) + 4 - rnd(i + Math.floor(m.t * 10)) * 34, (3 + rnd(i + 5) * 6) * Math.min(1, H / 60), 0, TAU); ctx.fill(); }
}

function iceOnLine(m: Feat): void {
  const over = featOver(m), k = clamp(m.t / 1.1, 0, 1) * 0.97, melt = over < 0 ? 1 : 1 - ease(over, 0, 0.8);
  if (!m.ok) {
    ctx.globalAlpha = melt; ctx.strokeStyle = "rgba(70,150,190,0.8)"; ctx.lineWidth = 1.5;
    for (let i = 0; i < 26 * k; i++) {
      if (m.step && rnd(i + 5) < m.step * 0.3) continue;                 // each tap knocks some off
      const [x, y] = onLine(i / 26), r = 9 + rnd(i) * 7;
      ctx.fillStyle = i % 2 ? "#dff8ff" : "#a9e4f7"; ctx.beginPath();
      for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3 + i, q = r * (0.7 + 0.5 * rnd(i * 6 + j)); ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  const u = m.step ? (m.t - m.stepT) / 0.7 : 1;
  if (u < 1) { ctx.globalAlpha = 1 - u; for (let i = 0; i < 16; i++) { const [x, y] = onLine(rnd(i + m.step * 90)); star(x + (rnd(i + 3) - 0.5) * 160 * u, y + 240 * u * u - 60 * u, 11, "#dff8ff"); } }
}

function glitter(m: Feat): void {
  const h = state.hook; ctx.globalAlpha = m.doneT === null ? 1 : 1 - ease(featOver(m), 0.2, 0.8);
  for (let i = 0; i < 18; i++) star(h.x - 20 + rnd(i) * 180, h.y - 65 + rnd(i + 30) * 135, (4 + rnd(i + 60) * 8) * (0.4 + 0.6 * Math.abs(Math.sin(m.t * 5 + i))), "rgba(225,250,255,0.9)");
}

const SCENES: Record<Feat["kind"], (m: Feat) => void> = { spark: sparks, dark: darkness, shake: shakes, dive: plunge, fade: glitter, mud, gulp, wave, freeze: iceOnLine };
/** These reach the edges of the window, past the play area. */
const WIDE: readonly Feat["kind"][] = ["dark", "mud", "wave"];

/** Lake units, over the creatures. Called once inside the play area's clip and once outside it. */
export function drawFeatScene(wide: boolean): void {
  const m = state.reel?.feat;
  if (!m || WIDE.includes(m.kind) !== wide) return;
  ctx.save(); ctx.lineCap = ctx.lineJoin = "round";
  SCENES[m.kind](m);
  ctx.restore();
}

/** Lake units: frost creeping in from the corners of the window. */
export function drawFeatFront(): void {
  const m = state.reel?.feat;
  if (m?.kind !== "freeze") return;
  const b = worldBounds(), cx = b.left + b.width / 2, cy = b.top + b.height / 2, g = ctx.createRadialGradient(cx, cy, b.height * 0.5, cx, cy, b.width * 0.56);
  g.addColorStop(0, "rgba(225,248,255,0)"); g.addColorStop(1, "rgba(225,248,255,0.6)");
  ctx.save(); ctx.globalAlpha = ease(m.t, 0.1, 1.1) * (m.doneT === null ? 1 : 1 - ease(featOver(m), 0, 0.5)); fillScreen(g); ctx.restore();
}

/* ---- the fight panel ---- */

const lampDark = (m: Feat): number => ease(m.t, 0, 0.4) * (m.doneT === null ? 1 : 1 - ease(featOver(m), 0, 0.7));

/** Over the gauge: only the lamp to follow in the dark, or mud. UI units. */
export function drawFeatGauge(x: number, y: number, w: number, h: number, zoneMid: number): void {
  const m = state.reel?.feat;
  if (m?.kind === "dark") {
    ctx.save(); ctx.globalAlpha = lampDark(m); box(x, y, w, h, "rgba(2,6,16,0.95)", 9);
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    glow(x + w / 2, zoneMid, 44, "150,255,220", 0.9); glow(x + w / 2, zoneMid, 16, "240,255,235", 1);
    ctx.restore();
  } else if (m?.kind === "mud") {
    ctx.save(); ctx.globalAlpha = ease(m.t, 0.1, 0.6) * (m.doneT !== null ? 1 - ease(featOver(m), 0, 0.4) : m.step ? 0.55 : 1); box(x, y, w, h, "#6d5534", 9); ctx.restore();
  }
}

/* ---- the words, in UI units ---- */

const dots = (x: number, y: number, n: number, lit: number): void => { for (let i = 0; i < n; i++) box(x - n * 15 + 5 + i * 30, y, 20, 20, i < lit ? C.green : C.well, 10, C.white, 2); };

const DONE: Record<Feat["kind"], readonly [string, string]> = {       // answered, missed
  spark: ["SAFE!", "ZAPPED!"], dark: ["FOUND IT!", "LOST SIGHT OF IT!"], shake: ["SHAKEN OFF!", "IT PULLED HARD!"], dive: ["PULLED IT BACK!", "IT WENT DEEP!"],
  fade: ["STILL GOT IT!", "IT MOVED OFF!"], mud: ["ALL CLEAR!", "MUD EVERYWHERE!"], gulp: ["HE GAVE UP!", "HE PULLED HARD!"], wave: ["RODE IT OUT!", "SPLASHED!"], freeze: ["ICE IS BROKEN!", "FROZEN STIFF!"]
};

/** What it is doing and what to do about it. */
export function drawFeatCall(): void {
  const m = state.reel?.feat;
  if (!m) return;
  const p = lakeToUi(state.hook.x, state.hook.y), touch = isCoarsePointer, k = m.kind, low = p.y + 88;
  const at: Record<Feat["kind"], readonly [number, number]> = {
    spark: [p.x + 40, low], dark: [p.x + 40, p.y + 108], shake: [650, 268], dive: [p.x + 200, 170], fade: [p.x + 40, low], mud: [700, 120], gulp: [650, 318], wave: [600, 330], freeze: [650, 292]
  };
  const [x, y] = [at[k][0], Math.min(at[k][1], 330)];
  if (m.doneT !== null) { fightCall(x, y, DONE[k][m.ok ? 0 : 1], "", m.ok); return; }
  const pulse = (i: number): void => { ctx.globalAlpha = ((state.time * 3 - i / 3) % 1 + 1) % 1 > 0.5 ? 1 : 0.6; };
  switch (k) {
    case "spark": fightCall(x, y, "IT'S SPARKING!", "LET GO"); break;
    case "dark": fightCall(x, y, "LIGHTS OUT!", "FOLLOW THE LAMP"); break;
    case "fade": fightCall(x, y, "IT'S FADING!", "HOLD THE SPOT"); break;
    case "wave": fightCall(x, y, "BIG WAVE!", "LET GO UNTIL IT PASSES"); break;
    case "shake": {
      const cx = fightCall(x, y, "IT SHAKES ITS HEAD!", touch ? "SWIPE THE OTHER WAY" : "PRESS THE OTHER ARROW", false, 32);
      dots(cx, y + 60, FEAT_STEPS.shake!, m.step);
      for (let i = 0; i < 3; i++) { pulse(i); chevron(cx - m.dir * (i - 1) * 30, y - 52, -m.dir); }
      break;
    }
    case "dive": {
      const cx = fightCall(x, y, "IT'S DIVING!", touch ? "SWIPE UP" : "PRESS UP");
      for (let i = 0; i < 3; i++) { pulse(i); ctx.save(); ctx.translate(cx, y + 86 + (2 - i) * 24); ctx.rotate(-Math.PI / 2); chevron(0, 0, 1); ctx.restore(); }
      break;
    }
    case "mud": { const cx = fightCall(x, y, "MUDDY WATER!", touch ? "WIPE LEFT AND RIGHT" : "PRESS LEFT AND RIGHT", false, 32); dots(cx, y + 60, FEAT_STEPS.mud!, m.step); break; }
    case "freeze": { const cx = fightCall(x, y, "THE LINE IS FREEZING!", touch ? "TAP TAP TAP" : "PRESS SPACE 3 TIMES", false, 32); dots(cx, y + 60, FEAT_STEPS.freeze!, m.step); break; }
    case "gulp": {
      const cx = fightCall(x, y, "BIG GULP!", "HOLD ON TIGHT", false, 30), full = clamp(m.count / FEAT_HOLD, 0, 1);
      box(cx - 80, y + 62, 160, 16, C.well, 8, C.white, 2);
      if (full > 0.02) box(cx - 78, y + 64, 156 * full, 12, C.green, 6);
    }
  }
  ctx.globalAlpha = 1;
}
