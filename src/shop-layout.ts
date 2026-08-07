import { UPGRADES, SKILLS } from "./config";
import { state } from "./state";
import { clamp } from "./util";

/* --------------------------- SHOP LAYOUT ---------------------------------
   The geometry and selection-index math for the shop screen. Split out of
   render-panels.ts (which still does all the actual drawing) because
   update.ts's input handling (pressing SPACE on a selected card) and
   render-panels.ts's drawing both need the same card indices and rects — if
   either module owned this and the other imported it back, that would be a
   real load-order cycle, not just a stylistic one (see config.ts/gear.ts's
   comment on the same problem). Neither update.ts nor render-panels.ts
   invokes any of this at their own module top level, so keeping this a
   third, neutral module is the simplest way to avoid the cycle entirely. */

export const SHOP = {
  gearX: 150, gearY: 178, gearW: 320, gearH: 118, gapX: 20, gapY: 16, gearCols: 3,
  skillY: 462, skillW: 236, skillH: 118, skillCols: 4
};

// One flat list of selectable cards: 6 gear, then 4 skills, then the Deep
// Channel unlock, then GO FISHING.
export const CARD_COUNT     = (): number => UPGRADES.length + SKILLS.length + 2;
export const CHANNEL_INDEX  = (): number => UPGRADES.length + SKILLS.length;
export const GO_INDEX       = (): number => UPGRADES.length + SKILLS.length + 1;

// Rows, for arrow-key navigation across sections of different widths.
export function shopRows(): number[][] {
  const rows: number[][] = [];
  for (let i = 0; i < UPGRADES.length; i += SHOP.gearCols) {
    rows.push(Array.from({ length: Math.min(SHOP.gearCols, UPGRADES.length - i) }, (_, k) => i + k));
  }
  rows.push(SKILLS.map((_, i) => UPGRADES.length + i));
  rows.push([CHANNEL_INDEX(), GO_INDEX()]);
  return rows;
}

export interface CardRect { x: number; y: number; w: number; h: number; }

export function shopCardRect(i: number): CardRect {
  // The old single full-width GO FISHING bar, split into two side-by-side cards.
  if (i === CHANNEL_INDEX() || i === GO_INDEX()) {
    const fullW = SHOP.gearCols * SHOP.gearW + (SHOP.gearCols - 1) * SHOP.gapX;
    const halfW = (fullW - SHOP.gapX) / 2;
    const x = i === CHANNEL_INDEX() ? SHOP.gearX : SHOP.gearX + halfW + SHOP.gapX;
    return { x: x, y: 596, w: halfW, h: 64 };
  }
  if (i >= UPGRADES.length) {
    const k = i - UPGRADES.length;
    return { x: SHOP.gearX + k * (SHOP.skillW + SHOP.gapX), y: SHOP.skillY,
             w: SHOP.skillW, h: SHOP.skillH };
  }
  return {
    x: SHOP.gearX + (i % SHOP.gearCols) * (SHOP.gearW + SHOP.gapX),
    y: SHOP.gearY + Math.floor(i / SHOP.gearCols) * (SHOP.gearH + SHOP.gapY),
    w: SHOP.gearW, h: SHOP.gearH
  };
}

export function shopCardAt(vx: number, vy: number): number {
  for (let i = 0; i < CARD_COUNT(); i++) {
    const r = shopCardRect(i);
    if (vx >= r.x && vx <= r.x + r.w && vy >= r.y && vy <= r.y + r.h) return i;
  }
  return -1;
}

export function moveShopSel(dx: number, dy: number): void {
  const rows = shopRows();
  let ri = 0, ci = 0;
  rows.forEach((row, r) => {
    const c = row.indexOf(state.shopSel);
    if (c >= 0) { ri = r; ci = c; }
  });
  if (dx) ci = clamp(ci + dx, 0, rows[ri]!.length - 1);
  if (dy) {
    const nr = clamp(ri + dy, 0, rows.length - 1);
    const frac = rows[ri]!.length > 1 ? ci / (rows[ri]!.length - 1) : 0;
    ci = Math.round(frac * (rows[nr]!.length - 1));
    ri = nr;
  }
  state.shopSel = rows[ri]![ci]!;
}
