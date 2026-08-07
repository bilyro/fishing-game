import { CONFIG, ROD_BEND_MAX_ANGLE, ROD_BEND_STRETCH } from "./config";
import { state, dayFrac } from "./state";
import { rand, rng, lerp } from "./util";
import { SCENERY, ANGLER } from "./scenery";
import type { Tier, View, SceneryItem } from "./types";

/* ------------------------------- RENDER --------------------------------- */

export const canvas = document.getElementById("game") as HTMLCanvasElement;
export const ctx = canvas.getContext("2d")!;
export const view: View = { scale: 1, offX: 0, offY: 0 };

export const TIER_COLOR: Record<Tier, string> = {
  Easy:   "#7ce8a4",
  Fair:   "#b8e07c",
  Tricky: "#ffdf6b",
  Tough:  "#ffb454",
  Brutal: "#ff7a5f",
  Monstrous: "#ff4d6d",
  Abyssal: "#a64dff"
};

export function font(size: number, weight?: number): void {
  ctx.font = (weight || 600) + " " + size + 'px ui-sans-serif, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
}

export function text(
  str: string, x: number, y: number, size: number, color: string,
  align?: CanvasTextAlign, weight?: number
): void {
  font(size, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align || "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(str, x, y);
}

export function roundRect(x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* Path2D objects are built once and reused every frame — rebuilding them per
   frame would parse the path strings 60 times a second for no reason. */
const SCENERY_PATHS: Record<string, { fill: string; path: Path2D }[]> = {};
function sceneryPaths(key: string): { fill: string; path: Path2D }[] {
  if (!SCENERY_PATHS[key]) {
    SCENERY_PATHS[key] = SCENERY[key]!.layers.map((l) => ({ fill: l[0], path: new Path2D(l[1]) }));
  }
  return SCENERY_PATHS[key]!;
}

/* Kenney's palette is bright surface art; down here everything is mixed toward
   the deep-water blue so the plants belong to this lake rather than sit on top
   of it. Deeper and further back = more mixing. */
function sinkColour(hex: string, t: number): string {
  const r = parseInt(hex.slice(1, 3), 16),
        g = parseInt(hex.slice(3, 5), 16),
        b = parseInt(hex.slice(5, 7), 16);
  return "rgb(" + Math.round(lerp(r, 12, t)) + "," +
                  Math.round(lerp(g, 46, t)) + "," +
                  Math.round(lerp(b, 74, t)) + ")";
}

function drawScenery(): void {
  for (const s of state.scenery) {
    const art = SCENERY[s.key]!;
    const paths = sceneryPaths(s.key);
    // Plants bend with the current from the base up; rocks sit still.
    const sway = s.plant ? Math.sin(state.time * 0.55 + s.phase) * s.bend : 0;

    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.globalAlpha = s.alpha;
    if (s.flip) ctx.scale(-1, 1);
    ctx.rotate(sway);
    ctx.scale(s.scale, s.scale);
    ctx.translate(-art.w / 2, -art.h);      // anchor at the foot, centred
    for (const l of paths) {
      ctx.fillStyle = sinkColour(l.fill, s.sink);
      ctx.fill(l.path);
    }
    ctx.restore();
  }
}

/* Placed once, from the seeded RNG, so a given SEED always grows the same lake.
   Plants are sorted back-to-front and the far ones are smaller, dimmer and more
   mixed into the water, which reads as distance. */
export function plantLakebed(): void {
  const plants = ["weedA", "weedB", "weedC", "weedD", "weedE", "grassA", "grassB"];
  const rocks = ["rockA", "rockB"];
  const bedY = (x: number) => 700 + Math.sin(x * 0.01) * 10;   // follows the drawn lakebed
  const out: SceneryItem[] = [];

  for (let i = 0; i < 26; i++) {                     // background band
    const x = rand(-40, CONFIG.VW + 40);
    out.push({ key: plants[Math.floor(rng() * plants.length)]!, plant: true,
               x: x, y: bedY(x) + rand(-2, 6), scale: rand(0.85, 1.5),
               alpha: rand(0.26, 0.42), sink: rand(0.60, 0.80),
               phase: rand(0, Math.PI * 2), bend: rand(0.03, 0.09),
               flip: rng() < 0.5, depth: 0 });
  }
  for (let i = 0; i < 7; i++) {                      // rocks sit between the bands
    const x = rand(0, CONFIG.VW);
    out.push({ key: rocks[Math.floor(rng() * rocks.length)]!, plant: false,
               x: x, y: bedY(x) + rand(0, 5), scale: rand(0.9, 2.1),
               alpha: rand(0.45, 0.68), sink: rand(0.34, 0.55),
               phase: 0, bend: 0, flip: rng() < 0.5, depth: 1 });
  }
  for (let i = 0; i < 16; i++) {                     // foreground band
    const x = rand(-40, CONFIG.VW + 40);
    out.push({ key: plants[Math.floor(rng() * plants.length)]!, plant: true,
               x: x, y: bedY(x) + rand(0, 8), scale: rand(1.25, 2.3),
               alpha: rand(0.42, 0.62), sink: rand(0.34, 0.54),
               phase: rand(0, Math.PI * 2), bend: rand(0.04, 0.11),
               flip: rng() < 0.5, depth: 2 });
  }

  out.sort((a, b) => a.depth - b.depth);
  state.scenery = out;
}

/* Same lerp-and-round pattern as sinkColour above, generalised to two arbitrary
   #rrggbb colours instead of one fixed deep-water anchor. */
function mixHex(hexA: string, hexB: string, t: number): string {
  const ra = parseInt(hexA.slice(1, 3), 16), ga = parseInt(hexA.slice(3, 5), 16), ba = parseInt(hexA.slice(5, 7), 16);
  const rb = parseInt(hexB.slice(1, 3), 16), gb = parseInt(hexB.slice(3, 5), 16), bb = parseInt(hexB.slice(5, 7), 16);
  return "rgb(" + Math.round(lerp(ra, rb, t)) + "," + Math.round(lerp(ga, gb, t)) + "," + Math.round(lerp(ba, bb, t)) + ")";
}

// Same idea as mixHex, but keeping the components apart so an alpha can be
// tacked on — used for the sun/moon circle, which also fades its opacity.
function mixHexAlpha(hexA: string, hexB: string, t: number, alphaA: number, alphaB: number): string {
  const ra = parseInt(hexA.slice(1, 3), 16), ga = parseInt(hexA.slice(3, 5), 16), ba = parseInt(hexA.slice(5, 7), 16);
  const rb = parseInt(hexB.slice(1, 3), 16), gb = parseInt(hexB.slice(3, 5), 16), bb = parseInt(hexB.slice(5, 7), 16);
  return "rgba(" + Math.round(lerp(ra, rb, t)) + "," + Math.round(lerp(ga, gb, t)) + "," +
                    Math.round(lerp(ba, bb, t)) + "," + lerp(alphaA, alphaB, t).toFixed(2) + ")";
}

/* The three sky moods the cycle blends between. DUSK is the game's original,
   fixed gradient — kept intact as the midpoint of the transition rather than
   replaced, since it's the look the rest of the scene was designed around. */
const SKY_DAY   = { top: "#2f6fb0", mid: "#69b6dd", bottom: "#eaf6ff" };
const SKY_DUSK  = { top: "#0d1b3a", mid: "#2a4a7a", bottom: "#e8935a" };
const SKY_NIGHT = { top: "#020611", mid: "#0a1830", bottom: "#16233f" };

/* 1 = full day (dayFrac ≈ 0.25), 0 = full night (dayFrac ≈ 0.75), 0.5 = dusk/dawn
   (dayFrac 0 and 0.5) — a cosine so the whole cycle eases in and out smoothly
   rather than snapping between moods. */
function dayNight(): number {
  return (Math.cos((dayFrac() - 0.25) * Math.PI * 2) + 1) / 2;
}

/* Triangular blend through the three sky moods: night -> dusk -> day -> dusk -> night. */
function skyBlend(dn: number): { top: string; mid: string; bottom: string } {
  const from = dn < 0.5 ? SKY_NIGHT : SKY_DUSK;
  const to   = dn < 0.5 ? SKY_DUSK  : SKY_DAY;
  const t = dn < 0.5 ? dn * 2 : (dn - 0.5) * 2;
  return {
    top:    mixHex(from.top, to.top, t),
    mid:    mixHex(from.mid, to.mid, t),
    bottom: mixHex(from.bottom, to.bottom, t)
  };
}

export function drawSky(): void {
  const dn = dayNight();
  const sky = skyBlend(dn);

  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.WATER_TOP);
  g.addColorStop(0, sky.top);
  g.addColorStop(0.55, sky.mid);
  g.addColorStop(1, sky.bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.VW, CONFIG.WATER_TOP);

  // One circle plays both roles: it sweeps left-to-right across the day half
  // of the cycle as the sun, then again across the night half as the moon,
  // rising and setting in a shallow arc each time.
  const t = dayFrac();
  const half = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
  const bodyX = lerp(130, 1150, half);
  const bodyY = 230 - 55 * Math.sin(Math.PI * half);
  const bodyR = lerp(34, 46, dn);
  ctx.fillStyle = mixHexAlpha("#e2ecff", "#ffd696", dn, 0.65, 0.9);   // pale moon -> warm sun
  ctx.beginPath(); ctx.arc(bodyX, bodyY, bodyR, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = "#16233f";
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.WATER_TOP);
  ctx.lineTo(0, 190);
  ctx.quadraticCurveTo(170, 110, 340, 186);
  ctx.quadraticCurveTo(520, 130, 700, 196);
  ctx.quadraticCurveTo(900, 140, 1080, 200);
  ctx.quadraticCurveTo(1180, 176, 1280, 206);
  ctx.lineTo(1280, CONFIG.WATER_TOP);
  ctx.closePath();
  ctx.fill();
}

export function drawWater(): void {
  // Same "deeper = more mixed toward the abyssal colour" logic the gradient
  // already uses, just with the night portion of the cycle mixing harder —
  // the whole water column cools and darkens together with the sky.
  const nightT = 1 - dayNight();
  const NIGHT_DEEP = "#020b14";

  const g = ctx.createLinearGradient(0, CONFIG.WATER_TOP, 0, CONFIG.VH);
  g.addColorStop(0,    mixHex("#1d5f86", NIGHT_DEEP, nightT * 0.6));
  g.addColorStop(0.45, mixHex("#0f3f63", NIGHT_DEEP, nightT * 0.8));
  g.addColorStop(1,    mixHex("#04182c", NIGHT_DEEP, nightT));
  ctx.fillStyle = g;
  ctx.fillRect(0, CONFIG.WATER_TOP, CONFIG.VW, CONFIG.VH - CONFIG.WATER_TOP);

  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = "#bfe7ff";
  for (let i = 0; i < 5; i++) {
    const x = 160 + i * 250 + Math.sin(state.time * 0.3 + i) * 26;
    ctx.beginPath();
    ctx.moveTo(x, CONFIG.WATER_TOP); ctx.lineTo(x + 60, CONFIG.WATER_TOP);
    ctx.lineTo(x + 190, CONFIG.VH); ctx.lineTo(x - 40, CONFIG.VH);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Lake bed
  ctx.fillStyle = mixHex("#08202f", "#02090f", nightT);
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.VH);
  ctx.lineTo(0, 700);
  for (let x = 0; x <= CONFIG.VW; x += 40) {
    ctx.lineTo(x, 700 + Math.sin(x * 0.01) * 10);
  }
  ctx.lineTo(CONFIG.VW, CONFIG.VH);
  ctx.closePath(); ctx.fill();

  drawScenery();

  // Animated surface
  ctx.strokeStyle = "rgba(190, 233, 255, 0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= CONFIG.VW; x += 8) {
    const y = CONFIG.WATER_TOP + Math.sin(x * 0.021 + state.time * 1.7) * 4
                              + Math.sin(x * 0.007 - state.time * 1.1) * 3;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

/* Where the angler sits, and where the rod leaves their hands. Tuned once here
   rather than scattered through drawDock(). */
/* Placed so the clip line (ANGLER.clipY) lands exactly on the dock deck, which
   makes the figure sit on the boards rather than float above them. handX/handY
   is where the rod leaves their grip. */
const ANGLER_POSE = { x: 81, scale: 13, handX: 193, handY: 177, y: 0 };
ANGLER_POSE.y = (CONFIG.WATER_TOP - 34) - ANGLER.clipY * ANGLER_POSE.scale;

// The rod curve's own control point (drawn in drawDock) — fixed, since it
// sits near the angler's grip; only the tip end swings with the bend.
const ROD_CTRL_X = 255, ROD_CTRL_DY = 46;

// The rod's own curve (drawn in drawDock) leaves the tip heading in this
// direction at rest. The fishing line (drawLineAndHook, render-creatures.ts)
// departs along the same tangent so the two curves read as one continuous
// line instead of meeting at a kink. Kept as the bend=0 case of getRodTip().
export const ROD_TIP_DIR = (function () {
  const dx = CONFIG.ROD_X - ROD_CTRL_X, dy = ROD_CTRL_DY;
  const len = Math.hypot(dx, dy);
  return { x: dx / len, y: dy / len };
})();

/* Where the rod tip actually is this frame, and the tangent it leaves along,
   given the current eased bend amount (state.rodBend, 0..1 — see update.ts's
   updateRig()). At bend 0 this returns exactly CONFIG.ROD_X/ROD_Y and
   ROD_TIP_DIR. Under tension the tip rotates slightly further round its
   fixed control point and reaches a little further out, which is what
   "the rod bends" looks like when only the tip end is free to move — the
   control point (near the angler's grip) never moves, so the butt doesn't.
   drawDock() and drawLineAndHook() both call this with the same state, so
   the rod's drawn tip and the line's departure point/angle can never drift
   apart — the exact bug this replaces once already fixed the static case. */
export function getRodTip(bend: number): { x: number; y: number; dirX: number; dirY: number } {
  const cx = ROD_CTRL_X, cy = CONFIG.ROD_Y - ROD_CTRL_DY;
  const baseX = CONFIG.ROD_X - cx, baseY = CONFIG.ROD_Y - cy;
  const angle = bend * ROD_BEND_MAX_ANGLE;
  const cosA = Math.cos(angle), sinA = Math.sin(angle);
  const rx = baseX * cosA - baseY * sinA;
  const ry = baseX * sinA + baseY * cosA;
  const len = Math.hypot(rx, ry) || 1;
  const stretch = 1 + bend * ROD_BEND_STRETCH;
  return { x: cx + rx * stretch, y: cy + ry * stretch, dirX: rx / len, dirY: ry / len };
}

let ANGLER_PATHS: { body: Path2D; head: Path2D } | null = null;

function drawAngler(): void {
  if (!ANGLER_PATHS) {
    ANGLER_PATHS = { body: new Path2D(ANGLER.body), head: new Path2D(ANGLER.head) };
  }
  const p = ANGLER_POSE;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.scale, p.scale);
  ctx.beginPath();                        // drop the icon's own rod and line
  ctx.rect(0, 0, ANGLER.clipX, ANGLER.clipY);
  ctx.clip();
  ctx.fillStyle = "#171b26";
  ctx.fill(ANGLER_PATHS.body);
  ctx.fill(ANGLER_PATHS.head);
  ctx.restore();
}

export function drawDock(): void {
  // The angler goes down first and the deck is laid over the top, so the icon's
  // own pier and the angler's legs are hidden by the real dock — they read as
  // sitting on the edge instead of floating above a second, smaller pier.
  drawAngler();

  ctx.fillStyle = "#3a2b1f";
  ctx.fillRect(0, CONFIG.WATER_TOP - 34, 300, 34);
  ctx.fillStyle = "#2a1f16";
  ctx.fillRect(0, CONFIG.WATER_TOP, 300, 10);
  for (let i = 0; i < 3; i++) ctx.fillRect(40 + i * 100, CONFIG.WATER_TOP + 8, 16, 90);

  // The rod runs from the angler's hands to CONFIG.ROD_X/ROD_Y, which is where
  // the line leaves and the cast arc begins — so the resting tip is fixed by
  // the game, not by the artwork. While fighting a fish, the tip swings a
  // little further round the curve's control point (getRodTip) — the line
  // drawn in drawLineAndHook() reads the same bend so the two stay joined.
  const tip = getRodTip(state.rodBend);
  ctx.strokeStyle = "#c9b391";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(ANGLER_POSE.handX, ANGLER_POSE.handY);
  ctx.quadraticCurveTo(ROD_CTRL_X, CONFIG.ROD_Y - ROD_CTRL_DY, tip.x, tip.y);
  ctx.stroke();
}
