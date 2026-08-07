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

// Steering pad, bottom right. Live while the line is in the water.
// Kept bottom-LEFT: a long, deep cast lands in the bottom-right corner, and the
// pad must never sit on top of the lure the player is steering.
/* The pad is the only thing you actually aim at, so its size is derived from the
   live view scale rather than fixed: at 62 virtual units it lands at ~34 CSS px on
   a phone, under both Apple's 44px and Android's 48px minimums. `s` is recomputed
   in resize() so drawing and hit-testing always agree — both read PAD.s. */
export const PAD: Pad = { x: 40, y: CONFIG.VH - 214, s: 62, gap: 6, base: 62 };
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
