/* ------------------------------- UI ICONS ---------------------------------
   Line icons on a 24 x 24 grid, as SVG path data.                          */

const dot = (x: number, y: number, r: number): string =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

function cog(): string {
  const p: string[] = [];
  for (let i = 0; i < 8; i++) {
    for (const [off, r] of [[-0.29, 7], [-0.19, 9.8], [0.19, 9.8], [0.29, 7]] as const) {
      const a = i * Math.PI / 4 + off;
      p.push((12 + Math.cos(a) * r).toFixed(2) + " " + (12 + Math.sin(a) * r).toFixed(2));
    }
  }
  return "M" + p.join("L") + "Z" + dot(12, 12, 3);
}

const clock = dot(12, 12, 9) + "M12 7v5l3 2";

const PATHS = {
  hook: dot(14, 4, 2) + "M14 6v9a5 5 0 0 1-10 0l3 2",
  line: "M7 3c8 5 8 7 0 12M17 3c-8 5-8 7 0 12M7 15c3 2 5 4 5 6M17 15c-3 2-5 4-5 6",
  reel: dot(12, 12, 9) + dot(12, 12, 2.5) + "M12 3v6M12 15v6M3 12h6M15 12h6",
  lure: "M12 3c5 4 5 10 0 14-5-4-5-10 0-14zM12 17v4M9 21h6",
  nerve: clock,
  bait: "M3 15c3-6 6-6 8-2s5 4 7-1 3-3 3-3",
  chum: dot(7, 8, 2) + dot(15, 6, 2) + dot(12, 13, 2) + dot(18, 15, 2) + dot(7, 18, 2),
  trophy: "M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 14v4M8 20h8",
  grip: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
  haul: "M13 3L5 13h6l-1 8 8-11h-6z",
  clock, cog: cog(),
  book: "M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13",
  bag: "M5 8h14l1 12H4zM9 8V6a3 3 0 0 1 6 0v2",
  sun: dot(12, 12, 4) + "M12 3v2M12 19v2M3 12h2M19 12h2M6 6l1.4 1.4M16.6 16.6L18 18M18 6l-1.4 1.4M7.4 16.6L6 18",
  moon: "M19 14.5A8 8 0 1 1 9.5 5a6.5 6.5 0 0 0 9.5 9.5z",
  pin: "M12 21c-5-6-7-8-7-11a7 7 0 0 1 14 0c0 3-2 5-7 11z" + dot(12, 10, 2.5),
  pause: "M9 6v12M15 6v12",
  home: "M4 11l8-7 8 7v9h-5v-6h-6v6H4z",
  play: "M7 4l13 8-13 8z",
  lock: "M7 11h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3",
  check: "M5 12l5 5 9-10",
  star: "M12 4l2.5 5 5.5.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.5-.8z",
  question: "M8 9a4 4 0 1 1 5 4c-1 .5-1 1-1 2M12 19v.1",
  ring: dot(12, 12, 8),
  up: "M6 15l6-6 6 6", down: "M6 9l6 6 6-6", left: "M15 6l-6 6 6 6", right: "M9 6l6 6-6 6",
  coin: dot(12, 12, 9),
  coinStar: "M12 7l1.6 3.3 3.6.4-2.7 2.4.8 3.5-3.3-1.8-3.3 1.8.8-3.5-2.7-2.4 3.6-.4z"
};

export type IconName = keyof typeof PATHS;
/** Drawn solid instead of as an outline. */
export const SOLID: ReadonlySet<IconName> = new Set<IconName>(["play", "coin", "coinStar"]);

const made = new Map<IconName, Path2D>();
export function iconPath(name: IconName): Path2D {
  let p = made.get(name);
  if (!p) { p = new Path2D(PATHS[name]); made.set(name, p); }
  return p;
}
