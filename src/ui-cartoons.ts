/* ----------------------------- CARTOON ICONS ------------------------------
   Icons of things: gear, skills and menus. Each is a pile of colored shapes on
   a 64 x 64 grid, back to front, with one dark outline round them all and a
   little shine. Drawn once for each size and kept.                         */

/** Color, path, and how: a line this wide, "flat" for a small detail, or else a
    filled shape with its own outline and shine. */
type Layer = readonly [string, string, (number | "flat")?];

const STEEL = "#dfe8f0", STEEL_DARK = "#a9b9c8", GOLD = "#ffc83a", GOLD_DARK = "#e09a1c", RED = "#f0503c", INK = "#22384e",
  CREAM = "#fff7e4", WOOD = "#a8683a", TEAL = "#35c7b0", TEAL_DARK = "#1f9484", BLUE = "#3f9be0", BLUE_DARK = "#2872b4", OUTLINE = "#14202e";

const oval = (x: number, y: number, a: number, b: number): string =>
  `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`;
const circle = (x: number, y: number, r: number): string => oval(x, y, r, r);
/** A box with round corners. */
const slab = (x: number, y: number, w: number, h: number, r = 0): string =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const polygon = (points: [number, number][]): string => "M" + points.map(([x, y]) => x.toFixed(1) + " " + y.toFixed(1)).join("L") + "z";
const cogShape = (): string => polygon(Array.from({ length: 8 }, (_, i) =>
  ([[-0.3, 20], [-0.18, 27], [0.18, 27], [0.3, 20]] as const).map(([off, r]): [number, number] => {
    const a = i * Math.PI / 4 + off;
    return [32 + Math.cos(a) * r, 32 + Math.sin(a) * r];
  })).flat());
const starShape = (x: number, y: number, size: number, inner = 0.46): string => polygon(Array.from({ length: 10 }, (_, i): [number, number] => {
  const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? size * inner : size;
  return [x + Math.cos(a) * r, y + Math.sin(a) * r];
}));
const fish = (x: number, y: number, s: number): string => oval(x + s * 0.15, y, s, s * 0.62) + `M${x - s * 0.6} ${y}l${-s * 0.9} ${-s * 0.6}v${s * 1.2}z`;

const CARTOONS = {
  hook: [
    [STEEL, "M42 20V40a13 13 0 0 1-26 0V34", 7],
    [STEEL, "M13 38V22l14 15z"],
    [STEEL, circle(42, 12, 5.5), 5],
    [RED, "M42 22v9", 9.5]
  ],
  line: [
    [TEAL, "M46 41c9 1 10 9 5 17", 4.5],
    [TEAL, slab(16, 14, 32, 36, 2)],
    [TEAL_DARK, "M16 25l32-5M16 34l32-5M16 43l32-5", 3.4],
    [WOOD, slab(10, 7, 44, 10, 4)],
    [WOOD, slab(10, 47, 44, 10, 4)]
  ],
  reel: [
    [WOOD, slab(14, 4, 36, 7, 3.5)],
    [GOLD_DARK, slab(28, 9, 8, 9)],
    [GOLD, circle(32, 37, 22)],
    [GOLD_DARK, circle(32, 24.5, 4) + circle(44, 33, 4) + circle(39.5, 47, 4) + circle(24.5, 47, 4) + circle(20, 33, 4), "flat"],
    [INK, "M32 37L45 49", 5.5],
    [RED, circle(47, 51, 6)],
    [INK, circle(32, 37, 4.5)]
  ],
  lure: [
    [STEEL_DARK, "M24 42v7a5 5 0 0 0 10 0M24 49a5 5 0 0 1-10 0", 3.6],
    ["#ff9a3c", "M46 29l14-12c-3 8-3 16 0 24z"],
    ["#5fe39a", "M5 31C13 13 38 12 51 29 38 47 13 48 5 31z"],
    ["#d9ffe6", "M8 36C18 47 37 45 48 32 36 39 18 40 8 36z"],
    ["#26a566", "M27 17c4 5 5 10 3 16M36 20c3 4 4 8 2 12", 3.2],
    [CREAM, circle(16.5, 27, 5), "flat"],
    [INK, circle(16, 27, 2.6)]
  ],
  nerve: [
    [GOLD_DARK, slab(26, 3, 12, 8, 3)],
    [GOLD_DARK, "M32 10v6M50 19l4-4", 6],
    [GOLD, circle(32, 38, 22)],
    [CREAM, circle(32, 38, 16), "flat"],
    ["#55d07c", "M32 38V22a16 16 0 0 1 16 16z"],
    [INK, "M32 38V27M32 38h8", 4],
    [INK, circle(32, 38, 3.4)]
  ],
  bait: [
    ["#ff8f85", "M21 36V20c0-9-12-9-12 1M33 36c0-7-5-9-4-17s11-9 12-1M44 36c0-8 1-12 6-13s7 5 6 9", 7],
    ["#4fb46a", slab(12, 33, 40, 26, 4)],
    [STEEL, slab(10, 30, 44, 7, 3.5)],
    [CREAM, fish(33, 48, 8), "flat"]
  ],
  chum: [
    ["#ff9a56", "M17 34C12 20 18 8 26 2c10 5 15 18 11 32z"],
    [CREAM, circle(24.5, 14, 4), "flat"],
    [INK, circle(24.2, 14, 2)],
    ["#e8703a", "M20 25c4 2 8 2 12 0", 3],
    ["#ffd166", "M40 34c-2-9 1-16 8-20 6 6 7 13 4 20z"],
    [INK, circle(47.5, 22, 2.2), "flat"],
    [BLUE, "M12 33h40l-4 24a4 4 0 0 1-4 3H20a4 4 0 0 1-4-3z"],
    [BLUE_DARK, slab(8, 29, 48, 8, 4)],
    [CREAM, "M17 47h30", 4.5]
  ],
  trophy: [
    [GOLD_DARK, "M18 13H9c0 11 4 15 11 16M46 13h9c0 11-4 15-11 16", 5],
    [GOLD_DARK, slab(28, 36, 8, 12)],
    [GOLD, "M16 6h32v15c0 11-7 18-16 18S16 32 16 21z"],
    [CREAM, starShape(32, 20, 8.5), "flat"],
    [WOOD, slab(17, 46, 30, 12, 3.5)]
  ],
  grip: [
    [RED, slab(19, 47, 26, 13, 4)],
    [STEEL_DARK, slab(12, 18, 40, 32, 10)],
    [STEEL, slab(11, 9, 11, 26, 5.5)],
    [STEEL, slab(21, 6, 11, 29, 5.5)],
    [STEEL, slab(31, 7, 11, 28, 5.5)],
    [STEEL, slab(41, 11, 11, 24, 5.5)],
    [INK, "M21.5 15v17M31.5 12v20M41.5 15v17", 2],
    [STEEL, "M17 40h20", 11],
    [INK, "M13 34.2h26c5 0 6 9 0 11.8", 2]
  ],
  haul: [
    [GOLD, "M38 3L11 36h16l-5 25 31-36H35z"],
    ["#fff0b0", "M33 13L20 30", 4]
  ],
  pin: [
    [RED, "M32 61C16 43 11 35 11 25a21 21 0 0 1 42 0c0 10-5 18-21 36z"],
    [CREAM, circle(32, 25, 8.5), "flat"]
  ],
  clock: [
    [BLUE, circle(32, 32, 27)],
    [CREAM, circle(32, 32, 20), "flat"],
    [INK, "M32 32V19M32 32l9 6", 5]
  ],
  sun: [
    ["#ff9d2e", "M32 5v7M32 52v7M5 32h7M52 32h7M13 13l5 5M46 46l5 5M51 13l-5 5M18 46l-5 5", 6],
    [GOLD, circle(32, 32, 14.5)]
  ],
  moon: [
    ["#c9d6ff", "M54 40A26 26 0 1 1 27 6a21 21 0 0 0 27 34z"],
    ["#9fb0ea", circle(18, 34, 3.4) + circle(28, 47, 2.6), "flat"],
    [GOLD, starShape(47, 16, 8)]
  ],
  bag: [
    [WOOD, "M22 24v-6a10 10 0 0 1 20 0v6", 5],
    ["#ff9440", "M11 20h42l4 37a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z"],
    [CREAM, fish(33.5, 41, 10), "flat"]
  ],
  book: [
    [BLUE_DARK, "M32 15C23 9 14 9 4 11v42c10-2 19-2 28 4 9-6 18-6 28-4V11c-10-2-19-2-28 4z"],
    [CREAM, "M32 14C24 8 16 7 8 8v39c8-1 16 0 24 6 8-6 16-7 24-6V8c-8-1-16 0-24 6z"],
    ["#cdbf9a", "M32 15v36M14 18c5 0 9 1 12 3M14 27c5 0 9 1 12 3", 3],
    [RED, fish(45, 27, 6), "flat"]
  ],
  cog: [
    ["#a9bccd", cogShape()],
    [INK, circle(32, 32, 8.5), "flat"]
  ],
  star: [
    [GOLD, starShape(32, 34, 29, .5)]
  ],
  home: [
    [CREAM, "M13 30L32 13l19 17v27a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3z"],
    [RED, "M6 32L32 9l26 23", 8],
    [WOOD, "M26 60V46a6 6 0 0 1 12 0v14z", "flat"]
  ],
  lock: [
    [STEEL_DARK, "M20 30V20a12 12 0 0 1 24 0v10", 7],
    [GOLD, slab(10, 28, 44, 32, 7)],
    [INK, circle(32, 41, 4.5) + "M30 42h4l1.5 10h-7z", "flat"]
  ]
} satisfies Record<string, readonly Layer[]>;

export type CartoonIcon = keyof typeof CARTOONS;
export const isCartoon = (name: string): name is CartoonIcon => name in CARTOONS;

function draw(name: CartoonIcon, px: number): HTMLCanvasElement {
  const c = document.createElement("canvas"), g = c.getContext("2d")!;
  c.width = c.height = px;
  g.scale(px / 64, px / 64); g.translate(32, 32); g.scale(0.88, 0.88); g.translate(-32, -32);      // leaves room for the outline
  g.lineJoin = g.lineCap = "round";
  const layers = (CARTOONS[name] as readonly Layer[]).map(([color, path, how]) => ({ color, line: how === "flat" ? 0 : how, flat: how === "flat", path: new Path2D(path) }));
  g.strokeStyle = g.fillStyle = OUTLINE;
  for (const { path, line } of layers) { if (!line) g.fill(path); g.lineWidth = (line ?? 0) + 8.5; g.stroke(path); }
  const shine = g.createLinearGradient(0, 4, 0, 60);
  shine.addColorStop(0, "rgba(255,255,255,0.42)"); shine.addColorStop(0.42, "rgba(255,255,255,0)");
  shine.addColorStop(0.6, "rgba(20,10,60,0)"); shine.addColorStop(1, "rgba(20,10,60,0.3)");
  for (const { color, path, line, flat } of layers) {
    if (line) { g.strokeStyle = color; g.lineWidth = line; g.stroke(path); continue; }
    g.fillStyle = color; g.fill(path);
    if (flat) continue;
    g.fillStyle = shine; g.fill(path);
    g.strokeStyle = OUTLINE; g.lineWidth = 2.2; g.stroke(path);
  }
  return c;
}

const kept = new Map<string, HTMLCanvasElement>();
/** The icon as a square picture `px` pixels wide. */
export function cartoon(name: CartoonIcon, px: number): HTMLCanvasElement {
  const key = name + px;
  let c = kept.get(key);
  if (!c) {
    if (kept.size > 150) kept.clear();        // a window being resized asks for every size on the way
    c = draw(name, px); kept.set(key, c);
  }
  return c;
}
