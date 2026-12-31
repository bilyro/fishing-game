import { sfxTap } from "./audio";
import { canvas, ctx, font, roundRect, view } from "./render-scene";
import { fitUi, inRect, nextInDirection } from "./ui-layout";
import type { Rect } from "./ui-layout";
import { cartoon, isCartoon } from "./ui-cartoons";
import { iconPath, SOLID } from "./ui-icons";
import type { IconName } from "./ui-icons";
import { drawPicture, drawSprite, pictureOf } from "./three/sprites";
import { haloOf } from "./rares";
import { state } from "./state";
import type { AnySpecies, Look } from "./types";

/* --------------------------------- UI -------------------------------------
   The toolkit every menu and the HUD are drawn with: colours, text, panels,
   icons and buttons. A button is drawn and made tappable by the same call, so
   what you see and what you can press cannot drift apart.                  */

export const C = {
  white: "#ffffff", soft: "#d5e4f0", dim: "#a9c3d8", gold: "#ffd75e", coin: "#ffe28a", ink: "#43290a",
  green: "#8df09a", red: "#ff9d9d", sky: "#8fd6ff", violet: "#c9a6ff",
  panel: "rgba(11, 36, 56, 0.85)", button: "rgba(11, 36, 56, 0.79)", card: "rgba(255, 255, 255, 0.08)",
  faint: "rgba(255, 255, 255, 0.18)", well: "rgba(0, 0, 0, 0.35)", veil: "rgba(4, 16, 26, 0.55)"
};

/* The fishing screen wears sea glass instead of the menus' dark blue, so the lake
   shows through. Words on it get a dark edge, as there is no dark box to read them on. */
const GLASS = { top: "rgba(190, 255, 246, 0.42)", foot: "rgba(70, 200, 200, 0.34)", rim: "rgba(235, 255, 252, 0.75)", edge: "rgba(6, 26, 44, 0.88)", dim: "#e4f1fb" };
let onGlass = false;
/** Everything drawn inside is sea glass: panels, pills, buttons and the words on them. */
export function glass(draw: () => void): void {
  const was = onGlass; onGlass = true;
  try { draw(); } finally { onGlass = was; }
}
/** A dark pane, or a sea glass one inside `glass`. */
function pane(x: number, y: number, w: number, h: number, r: number, fill: string, line: string): void {
  if (!onGlass) { box(x, y, w, h, fill, r, line); return; }
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, GLASS.top); g.addColorStop(1, GLASS.foot);
  box(x, y, w, h, g, r, GLASS.rim, 1.5);
}

/** The UI's own units on the canvas: see ui-layout.ts. */
export const ui = { scale: 1, offX: 0, offY: 0, W: 832, H: 430 };

export function resizeUi(left: number, top: number, w: number, h: number): void {
  Object.assign(ui, fitUi(w, h)); ui.offX = left; ui.offY = top;
}
export function startUi(shakeX: number, shakeY: number): void {
  ctx.setTransform(ui.scale, 0, 0, ui.scale, ui.offX + shakeX, ui.offY + shakeY);
}
/** From the lake's units to the UI's. */
export const lakeToUi = (x: number, y: number): { x: number; y: number } => ({
  x: (x * view.scale + view.offX - ui.offX) / ui.scale, y: (y * view.scale + view.offY - ui.offY) / ui.scale
});

/* ------------------------------- BUTTONS --------------------------------- */

interface Hot extends Rect { id: string; act: () => void; main: boolean; r: number; }
let hots: Hot[] = [];
let originX = 0, originY = 0;
let focus: string | null = null;          // the button the arrow keys are on; null until they are used

/** Draws in a block placed at (x, y); buttons inside follow it. */
export function at(x: number, y: number, draw: () => void): void {
  ctx.save(); ctx.translate(x, y); originX += x; originY += y;
  draw();
  originX -= x; originY -= y; ctx.restore();
}

/** Forgets every button so far: called each frame, and by a screen that covers others. */
export function clearButtons(): void { hots = []; }

/** Dims everything drawn so far and takes over all input. */
export function cover(alpha = 1): void {
  clearButtons();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = alpha; ctx.fillStyle = C.veil; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}

/** Makes a rect pressable. `main` is what Space does before any arrow key. */
export function tappable(id: string, x: number, y: number, w: number, h: number, act: () => void, main = false, r = 16): void {
  hots.push({ id, x: x + originX, y: y + originY, w, h, act, main, r });
}

export function tap(x: number, y: number): boolean {
  focus = null;
  for (let i = hots.length - 1; i >= 0; i--) if (inRect(hots[i]!, x, y)) { sfxTap(); hots[i]!.act(); return true; }
  return false;
}
const mainButton = (): number => Math.max(0, hots.findIndex((h) => h.main));
export function moveFocus(dx: number, dy: number): void {
  if (!hots.length) return;
  const i = hots.findIndex((h) => h.id === focus);
  focus = hots[i < 0 ? mainButton() : nextInDirection(hots, i, dx, dy)]!.id;
}
export function pressFocus(): void {
  const h = hots.find((b) => b.id === focus) ?? hots[mainButton()];
  if (h) { sfxTap(); h.act(); }
}
/** Ring round the button the arrow keys are on. Drawn last. */
export function drawFocus(): void {
  const h = hots.find((b) => b.id === focus);
  if (!h) return;
  ctx.strokeStyle = C.white; ctx.lineWidth = 2.5;
  roundRect(h.x - 4, h.y - 4, h.w + 8, h.h + 8, h.r + 4); ctx.stroke();
}

/* -------------------------------- SHAPES --------------------------------- */

export function box(x: number, y: number, w: number, h: number, fill: string | CanvasGradient, r = 16, line?: string, lineW = 1): void {
  ctx.fillStyle = fill; roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); ctx.fill();
  if (line) {
    ctx.strokeStyle = line; ctx.lineWidth = lineW;
    const i = lineW / 2;
    roundRect(x + i, y + i, w - lineW, h - lineW, Math.max(1, Math.min(r, w / 2, h / 2) - i)); ctx.stroke();
  }
}
export const panel = (x: number, y: number, w: number, h: number, r = 22): void => pane(x, y, w, h, r, C.panel, "rgba(255,255,255,0.15)");
export const card = (x: number, y: number, w: number, h: number, on = false): void =>
  on ? box(x, y, w, h, "rgba(255,215,94,0.15)", 16, C.gold, 2) : box(x, y, w, h, C.card, 16, "rgba(255,255,255,0.12)");

/** The empty part of a bar or a gauge. */
export function well(x: number, y: number, w: number, h: number, r: number): void {
  if (!onGlass) { box(x, y, w, h, C.well, r); return; }
  box(x - 2, y - 2, w + 4, h + 4, "rgba(6, 40, 56, 0.42)", r + 2, GLASS.rim, 2);
}

/** Part of a bar, 0..1 full, with round ends that stay inside it. */
export function meter(x: number, y: number, w: number, h: number, v: number, fill: string | CanvasGradient, upright = false): void {
  const r = Math.min(w, h) / 2;
  well(x, y, w, h, r);
  if (v <= 0) return;
  ctx.save(); roundRect(x, y, w, h, r); ctx.clip();
  ctx.fillStyle = fill;
  if (upright) ctx.fillRect(x, y + h * (1 - v), w, h * v); else ctx.fillRect(x, y, w * v, h);
  ctx.restore();
}

const CARTOON_SCALE = 1.3;             // cartoons need a little more room than lines
/** `color` is for the line icons: a cartoon has its own. */
export function icon(name: IconName, cx: number, cy: number, size: number, color: string = C.white): void {
  if (isCartoon(name)) {
    const w = size * CARTOON_SCALE;
    ctx.drawImage(cartoon(name, Math.ceil(w * ui.scale)), cx - w / 2, cy - w / 2, w, w);
    return;
  }
  ctx.save(); ctx.translate(cx - size / 2, cy - size / 2); ctx.scale(size / 24, size / 24);
  if (name === "coin") {
    ctx.fillStyle = "#ffce45"; ctx.fill(iconPath("coin")); ctx.fillStyle = "#c98a12"; ctx.fill(iconPath("coinStar"));
  } else if (SOLID.has(name)) {
    if (onGlass) { ctx.strokeStyle = GLASS.edge; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.stroke(iconPath(name)); }
    ctx.fillStyle = color; ctx.fill(iconPath(name)); }
  else {
    ctx.lineCap = ctx.lineJoin = "round";
    if (onGlass) { ctx.strokeStyle = GLASS.edge; ctx.lineWidth = 4.6; ctx.stroke(iconPath(name)); }
    ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.stroke(iconPath(name));
  }
  ctx.restore();
}

/** Text centred on `y`. With `maxW` it shrinks to fit. */
export function label(str: string, x: number, y: number, size: number, color: string = C.white, align: CanvasTextAlign = "left", maxW = 0, weight = 800): void {
  size = Math.max(size, 13); font(size, weight);
  if (maxW) { const w = ctx.measureText(str).width; if (w > maxW) { size *= maxW / w; font(size, weight); } }
  ctx.textAlign = align; ctx.textBaseline = "alphabetic";
  if (onGlass && color !== C.ink) {
    if (color === C.dim) color = GLASS.dim;
    ctx.lineJoin = "round"; ctx.lineWidth = Math.max(3.4, size * 0.22); ctx.strokeStyle = GLASS.edge;
    ctx.strokeText(str, x, y + size * 0.355);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y + size * 0.355);
}
/** Text straight on the lake, with a soft dark edge. */
export function lakeLabel(str: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = "center"): void {
  font(size, 800); ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(2.5, size * 0.14); ctx.strokeStyle = "rgba(4, 16, 30, 0.45)";
  ctx.strokeText(str, x, y + size * 0.355); ctx.fillStyle = color; ctx.fillText(str, x, y + size * 0.355);
}
/** Text on several lines, `y` being the middle of the first. */
export function paragraph(str: string, x: number, y: number, size: number, color: string, maxW: number, align: CanvasTextAlign = "left"): void {
  font(size, 600);
  const lines: string[] = [];
  for (const word of str.split(" ")) {
    const last = lines[lines.length - 1], next = last === undefined ? word : last + " " + word;
    if (last !== undefined && ctx.measureText(next).width <= maxW) lines[lines.length - 1] = next; else lines.push(word);
  }
  lines.forEach((l, i) => label(l, x, y + i * size * 1.3, size, color, align, 0, 600));
}

/* -------------------------------- ROWS ----------------------------------- */

/** Things set side by side: words, or icons. */
export type Bit = { s: string; size: number; c?: string } | { i: IconName; size: number; c?: string };
export const word = (s: string, size: number, c?: string): Bit => ({ s, size, c });
export const sign = (i: IconName, size: number, c?: string): Bit => ({ i, size, c });

const bitWidth = (b: Bit): number => { if ("i" in b) return isCartoon(b.i) ? b.size * CARTOON_SCALE : b.size; font(Math.max(b.size, 13), 800); return ctx.measureText(b.s).width; };
export const rowWidth = (bits: Bit[], gap = 8): number => bits.reduce((w, b) => w + bitWidth(b), gap * (bits.length - 1));

/** `x` is the row's left edge, middle or right edge, by `align`. */
export function row(bits: Bit[], x: number, y: number, align: "left" | "center" | "right" = "left", gap = 8): void {
  let at = align === "left" ? x : x - rowWidth(bits, gap) / (align === "center" ? 2 : 1);
  for (const b of bits) {
    const w = bitWidth(b);
    if ("i" in b) icon(b.i, at + w / 2, y, b.size, b.c); else label(b.s, at, y, b.size, b.c);
    at += w + gap;
  }
}

/** A rounded label that hugs its row. Returns its rect. */
export function pill(bits: Bit[], x: number, y: number, h: number, align: "left" | "center" | "right" = "left", pad = 14, fill = C.panel, gap = 8): Rect {
  const w = rowWidth(bits, gap) + pad * 2, left = align === "left" ? x : align === "center" ? x - w / 2 : x - w;
  if (fill === C.panel) panel(left, y, w, h); else box(left, y, w, h, fill, 22);
  row(bits, left + pad, y + h / 2, "left", gap);
  return { x: left, y, w, h };
}

/** The face of a dark button; `on` is held down. */
export function buttonFace(x: number, y: number, w: number, h: number, on = false, r = 16): void {
  if (on) box(x, y, w, h, "rgba(255,215,94,0.4)", r, C.gold, 2);
  else pane(x, y, w, h, r, C.button, "rgba(255,255,255,0.2)");
}
/** A dark button with an icon, words, or both. */
export function button(id: string, x: number, y: number, w: number, h: number, bits: Bit[], act: () => void, r = 16): void {
  buttonFace(x, y, w, h, false, r);
  row(bits, x + w / 2, y + h / 2, "center");
  tappable(id, x, y, w, h, act, false, r);
}
/** The one yellow button that moves you on. */
export function goButton(id: string, x: number, y: number, w: number, h: number, bits: Bit[], act: () => void, main = true, r = 18): void {
  goFace(x, y, w, h, r);
  row(bits, x + w / 2, y + h / 2, "center", 10);
  tappable(id, x, y, w, h, act, main, r);
}
export function goFace(x: number, y: number, w: number, h: number, r = 18): void {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "#ffd75e"); g.addColorStop(1, "#ffb52e");
  box(x, y, w, h, g, r);
}

/** Any other picture centred on (x, y): see drawPicture in three/sprites.ts. */
export function picture(id: string, x: number, y: number, w: number, h: number, frame = 0, top = 1): void {
  ctx.save(); ctx.translate(x, y); drawPicture(ctx, id, frame, w, h, ui.scale, false, top); ctx.restore();
}

/** The whole fisherman, sitting, centred on (x, y) and `h` tall. */
export function angler(hat: string, coat: string, x: number, y: number, h: number): void {
  const k = h / 130;
  for (const id of ["man_" + coat, "hat_" + hat]) { const a = pictureOf(id); picture(id, x + (a.x - 2) * k, y + (64 - a.y) * k, a.w / a.ppl * k, a.h / a.ppl * k); }
}

/** A window w x h onto him, centred on (x, y): his head in its hat, or his coat. */
export function anglerPart(hat: string, coat: string, part: "hat" | "coat", x: number, y: number, w: number, h: number): void {
  const tall = 150, up = part === "hat" ? 97 : 56;
  ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip(); angler(hat, coat, x, y + (up - 64) * tall / 130, tall); ctx.restore();
}

/* ------------------------------ CREATURES -------------------------------- */

export interface CreatureLook { dir?: number; phase?: number; puff?: number; /** A rare colour, and how strong the glow round it is. */ look?: Look | null; halo?: number; shape?: boolean; alpha?: number; }

/** A creature centred on (x, y), as large as fits in w x h. `shape` hides it as a dark
    outline; `look` paints it in a rare colour, with a halo. */
export function creature(s: AnySpecies, x: number, y: number, w: number, h: number, o: CreatureLook = {}): void {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= o.alpha ?? 1;
  if (o.look) {
    const r = w * 0.7, rgb = haloOf(o.look, state.time), g = ctx.createRadialGradient(0, 0, w * 0.08, 0, 0, r);
    g.addColorStop(0, "rgba(" + rgb + "," + (o.halo ?? 0.5) + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  }
  if ((o.dir ?? 1) < 0) ctx.scale(-1, 1);
  drawSprite(ctx, s, o.phase ?? 0, w, h, o.puff ?? 0, ui.scale, !!o.shape, o.look ?? null);
  ctx.restore();
}
