import { CONFIG } from "./config";
import { state } from "./state";
import { clamp } from "./util";
import type { InputState, Pad, PadButton } from "./types";

/* ------------------------------- INPUT ---------------------------------- */
// One primary input across keyboard, mouse and touch, plus four steering keys
// mirrored by on-screen buttons so touch has full control. `justPressed` and
// `justReleased` are edge triggered and consumed once, so mashing cannot queue.

export const input: InputState = { pressed: false, justPressed: false, justReleased: false, dx: 0, dy: 0, swipe: 0, swipeY: 0, at: null };

export function consumePress(): boolean   { if (!input.justPressed)   return false; input.justPressed   = false; return true; }
export function consumeRelease(): boolean { if (!input.justReleased) return false; input.justReleased = false; return true; }

/** `at` is where a finger or the mouse landed, in lake units. */
export function press(at: InputState["at"] = null): void { input.at = at; input.pressed = true; input.justPressed = true; }
export function release(): void { if (input.pressed) input.justReleased = true; input.pressed = false; }
/** Drops everything held, without it counting as a release. */
export function letGo(): void { input.pressed = input.justPressed = input.justReleased = false; input.dx = input.dy = input.swipe = input.swipeY = 0; }

// Coarse/touch-primary pointer (no physical keyboard) — used to hide
// keyboard-shortcut hints that don't apply on touch devices.
export const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

/* The steering pad and the JIG button, in UI units (ui-layout.ts). The pad is
   bottom LEFT because a long, deep cast lands in the bottom right corner. Both
   grow on small screens until they clear the platforms' minimum touch size. */
export const PAD: Pad = { x: 12, y: 222, s: 58, gap: 4, base: 58 };
export const PAD_BUTTONS: PadButton[] = [
  { id: "up",    dx: 0,  dy: -1, cx: 1, cy: 0 },
  { id: "down",  dx: 0,  dy:  1, cx: 1, cy: 2 },
  { id: "left",  dx: -1, dy:  0, cx: 0, cy: 1 },
  { id: "right", dx:  1, dy:  0, cx: 2, cy: 1 }
];
const padSpan = (): number => PAD.s * 3 + PAD.gap * 2;

export function resizePad(cssPerUnit: number, uiH: number): void {
  PAD.s = clamp(CONFIG.MIN_TOUCH_PX / cssPerUnit, PAD.base, 84);
  PAD.y = uiH - padSpan() - 22;
}

export function padRect(b: PadButton): { x: number; y: number; w: number; h: number } {
  return { x: PAD.x + b.cx * (PAD.s + PAD.gap), y: PAD.y + b.cy * (PAD.s + PAD.gap), w: PAD.s, h: PAD.s };
}

export const steering = (): boolean => state.phase === "waiting" || state.phase === "sinking";

export function padHit(x: number, y: number): boolean {
  return steering() && PAD_BUTTONS.some((b) => {
    const r = padRect(b);
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  });
}

/** Steers by where a thumb is on the pad, so it can slide from arrow to arrow. */
export function steerAt(x: number, y: number): void {
  const ox = x - PAD.x - padSpan() / 2, oy = y - PAD.y - padSpan() / 2;
  input.dx = input.dy = 0;
  if (Math.hypot(ox, oy) < PAD.s * 0.25) return;
  if (Math.abs(ox) > Math.abs(oy)) input.dx = Math.sign(ox); else input.dy = Math.sign(oy);
}
