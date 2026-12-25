/* ------------------------------- UI ICONS ---------------------------------
   Signs drawn as lines on a 24 x 24 grid, as SVG path data. Icons of things
   (a hook, a book) are cartoons in color: ui-cartoons.ts.                    */
import type { CartoonIcon } from "./ui-cartoons";

const dot = (x: number, y: number, r: number): string =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const PATHS = {
  pause: "M9 6v12M15 6v12",
  play: "M7 4l13 8-13 8z",
  check: "M5 12l5 5 9-10",
  question: "M8 9a4 4 0 1 1 5 4c-1 .5-1 1-1 2M12 19v.1",
  ring: dot(12, 12, 8),
  up: "M6 15l6-6 6 6", down: "M6 9l6 6 6-6", left: "M15 6l-6 6 6 6", right: "M9 6l6 6-6 6",
  coin: dot(12, 12, 9),
  coinStar: "M12 7l1.6 3.3 3.6.4-2.7 2.4.8 3.5-3.3-1.8-3.3 1.8.8-3.5-2.7-2.4 3.6-.4z"
};

export type LineIcon = keyof typeof PATHS;
export type IconName = LineIcon | CartoonIcon;
/** Drawn solid instead of as an outline. */
export const SOLID: ReadonlySet<IconName> = new Set<LineIcon>(["play", "coin", "coinStar"]);

const made = new Map<LineIcon, Path2D>();
export function iconPath(name: LineIcon): Path2D {
  let p = made.get(name);
  if (!p) { p = new Path2D(PATHS[name]); made.set(name, p); }
  return p;
}
