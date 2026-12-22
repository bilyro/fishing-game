import { state } from "./state";
import type { Tier, View } from "./types";

/* ------------------------------- OVERLAY ---------------------------------
   The 2D canvas on top of the 3D lake: HUD, menus, markers and the fishing
   line, plus the text and shape helpers they share. The lake itself is drawn
   by src/three/ on its own canvas underneath.                              */

export const canvas = document.getElementById("game") as HTMLCanvasElement;
export const ctx = canvas.getContext("2d")!;
// Creature pictures are photographs of 3D models, so scale them smoothly.
ctx.imageSmoothingEnabled = true;
ctx.imageSmoothingQuality = "high";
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

/* Colorblind-safer stand-in for TIER_COLOR above, swapped in by tierColor()
   below when state.settings.colorblind is on. The default ramp leans on
   green (Easy/Fair) shading into red (Brutal/Monstrous) — exactly the axis
   deuteranopia/protanopia collapse, so adjacent tiers can read as the same
   muddy color. This ramp keeps the same seven-step "difficulty ramp" feel —
   light/cool at Easy, dark at Abyssal — but walks hue across blue → teal →
   yellow → orange → vermillion → magenta → purple instead, a path with large
   hue jumps at every step plus a steady drop in lightness, so two tiers stay
   visually distinct even with only partial hue perception. Both ends still
   land close to the original (Easy reads as a light, cool color; Abyssal is
   still purple), so the ramp's "meaning" doesn't change, only which colors
   carry it. */
export const TIER_COLOR_CB: Record<Tier, string> = {
  Easy:      "#6ec6ff",   // light sky blue
  Fair:      "#2fa6a0",   // teal
  Tricky:    "#e8c547",   // golden yellow
  Tough:     "#e08e2b",   // orange
  Brutal:    "#c8592e",   // vermillion / burnt orange
  Monstrous: "#a8407a",   // magenta / rose
  Abyssal:   "#5b3e99"    // deep indigo purple
};

/** The one place every call site should read a tier's difficulty color from —
    resolves to TIER_COLOR or TIER_COLOR_CB depending on the colorblind
    setting, so flipping the setting updates every roster label, logbook
    entry and reel-panel readout at once instead of needing a per-site edit. */
export function tierColor(tier: Tier): string {
  return state.settings.colorblind ? TIER_COLOR_CB[tier] : TIER_COLOR[tier];
}

export function font(size: number, weight?: number): void {
  ctx.font = (weight || 600) + " " + size + 'px ui-sans-serif, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
}

/* Shared "shrink to fit" sizing: try startSize, and if str measures wider
   than maxW at that size, scale down proportionally (floored at minSize).
   Leaves ctx.font set to whatever size it returns, so a caller that needs to
   keep measuring afterward (chalFit()'s ellipsis-truncation fallback) can.
   Used by both the challenge chips (render-hud.ts's chalFit(), which adds
   that fallback on top for the rare case even the floor doesn't fit) and the
   settings screen's blurb text (render-panels.ts's settingsBlurbSize()) —
   previously two separate near-identical implementations
   (codebase-cleanup-audit-fixes). */
export function fitFontSize(str: string, maxW: number, startSize: number, minSize: number, weight: number): number {
  font(startSize, weight);
  if (ctx.measureText(str).width <= maxW) return startSize;
  const size = Math.max(minSize, startSize * maxW / ctx.measureText(str).width);
  font(size, weight);
  return size;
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

/** Text that sits straight on the lake or sky: a soft dark edge keeps it
    readable over snow, sun glitter and pale sand alike. */
export function sceneText(
  str: string, x: number, y: number, size: number, color: string,
  align?: CanvasTextAlign, weight?: number
): void {
  font(size, weight);
  ctx.textAlign = align || "left";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3, size * 0.17);
  ctx.strokeStyle = "rgba(4, 16, 30, 0.55)";
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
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

/** The virtual-space rectangle the whole canvas shows. It is larger than
    1280x720 on any window that is not exactly 16:9, on whichever sides spare. */
export function worldBounds(): { left: number; right: number; top: number; bottom: number; width: number; height: number } {
  const left = -view.offX / view.scale, top = -view.offY / view.scale;
  const width = canvas.width / view.scale, height = canvas.height / view.scale;
  return { left, top, width, height, right: left + width, bottom: top + height };
}

/** Covers the whole window, bars included, with a little spare for camera shake. */
export function fillScreen(style: string | CanvasGradient): void {
  const wb = worldBounds();
  ctx.fillStyle = style;
  ctx.fillRect(wb.left - 40, wb.top - 40, wb.width + 80, wb.height + 80);
}
