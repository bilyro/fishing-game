import { CONFIG } from "./config";
import { state } from "./state";
import type { InputState, Pad, PadButton } from "./types";

/* ------------------------------- INPUT ---------------------------------- */
// One primary input across keyboard, mouse and touch, plus four steering keys
// mirrored by on-screen buttons so touch has full control. `justPressed` and
// `justReleased` are edge triggered and consumed once, so mashing cannot queue.

export const input: InputState = {
  pressed: false, justPressed: false, justReleased: false, hitTitleShop: false,
  dx: 0, dy: 0, btn: 0, px: 0, py: 0,
  stepX: 0, stepY: 0        // edge-triggered menu movement, consumed by the shop
};

export function consumePress(): boolean   { if (!input.justPressed)   return false; input.justPressed   = false; return true; }
export function consumeRelease(): boolean { if (!input.justReleased) return false; input.justReleased = false; return true; }

// Shared AABB hit-test — every "did this tap land on this UI rect" check
// (boot.ts's pointerdown handler, panel buttons/toggles/chips) reduces to
// this one containment test instead of each call site hand-writing it.
export function pointInRect(r: { x: number; y: number; w: number; h: number }, x: number, y: number): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// Coarse/touch-primary pointer (no physical keyboard) — used to hide
// keyboard-shortcut hints that don't apply on touch devices. Read once at
// module load rather than tracked live: this project's target platforms
// (native wrapped apps, mobile/desktop browsers) don't meaningfully change
// input class mid-session for a game session this length.
export const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

// Steering pad, bottom right. Live while the line is in the water.
// Kept bottom-LEFT: a long, deep cast lands in the bottom-right corner, and the
// pad must never sit on top of the lure the player is steering.
/* The pad is the only thing you actually aim at, so its size is derived from the
   live view scale rather than fixed: at 74 virtual units it lands comfortably
   above both Apple's 44px and Android's 48px minimums even before resize()'s own
   clamp grows it further on a real device (user feedback: the old 62 read too
   small to steer confidently). `s` is recomputed in resize() so drawing and
   hit-testing always agree — both read PAD.s. */
export const PAD: Pad = { x: 40, y: CONFIG.VH - 214, s: 74, gap: 6, base: 74 };
export const PAD_BUTTONS: PadButton[] = [
  { id: "up",    dx: 0,  dy: -1, cx: 1, cy: 0, glyph: "▲" },
  { id: "down",  dx: 0,  dy:  1, cx: 1, cy: 2, glyph: "▼" },
  { id: "left",  dx: -1, dy:  0, cx: 0, cy: 1, glyph: "◀" },
  { id: "right", dx:  1, dy:  0, cx: 2, cy: 1, glyph: "▶" }
];

export function padRect(b: PadButton): { x: number; y: number; w: number; h: number } {
  return {
    x: PAD.x + b.cx * (PAD.s + PAD.gap),
    y: PAD.y + b.cy * (PAD.s + PAD.gap),
    w: PAD.s, h: PAD.s
  };
}

export function padHit(vx: number, vy: number): PadButton | null {
  if (state.phase !== "waiting" && state.phase !== "sinking") return null;
  for (const b of PAD_BUTTONS) {
    const r = padRect(b);
    if (vx >= r.x && vx <= r.x + r.w && vy >= r.y && vy <= r.y + r.h) return b;
  }
  return null;
}
