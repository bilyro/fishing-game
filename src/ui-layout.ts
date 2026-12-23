/* ------------------------------ UI LAYOUT ---------------------------------
   Pure sums behind the menus and the HUD, kept apart from the drawing so they
   can be tested. The UI has its own units: a screen is always at least
   832 x 430 of them, whatever the device, inside the safe area.            */

export interface Rect { x: number; y: number; w: number; h: number; }

export const UI_MIN_W = 832, UI_MIN_H = 430;

export function fitUi(availW: number, availH: number): { scale: number; W: number; H: number } {
  const scale = Math.min(availW / UI_MIN_W, availH / UI_MIN_H);
  return { scale, W: availW / scale, H: availH / scale };
}

export const inRect = (r: Rect, x: number, y: number): boolean =>
  x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

/** Which rect an arrow key moves to from `from`: the nearest one that way,
    preferring those in line with it. Stays put when there is none. */
export function nextInDirection(rects: readonly Rect[], from: number, dx: number, dy: number): number {
  const a = rects[from];
  if (!a) return from;
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2;
  let best = from, bestScore = Infinity;
  rects.forEach((b, i) => {
    if (i === from) return;
    const ox = b.x + b.w / 2 - ax, oy = b.y + b.h / 2 - ay;
    const along = ox * dx + oy * dy, across = Math.abs(ox * dy) + Math.abs(oy * dx);
    if (along < 6) return;
    const score = along + across * 2;
    if (score < bestScore) { best = i; bestScore = score; }
  });
  return best;
}

export const pageCount = (items: number, perPage: number): number => Math.max(1, Math.ceil(items / perPage));
export const pageOf = <T>(items: readonly T[], page: number, perPage: number): T[] =>
  items.slice(page * perPage, (page + 1) * perPage);

/* The tank. Swimmers share lanes: everyone in a lane goes the same way at the
   same speed, evenly spaced, leaving at one side and coming back at the other,
   so nobody ever swims over anybody else. `w` and `h` are the most room each may fill. */
const TANK_PAD = 65, LANE_SPEED = [15, -21, 12, -18] as const;

export function swimmer(i: number, n: number, time: number, tankW: number, tankH: number): Rect & { dir: 1 | -1 } {
  const lanes = n > 12 ? 4 : 3, lane = i % lanes, inLane = Math.ceil((n - lane) / lanes), speed = LANE_SPEED[lane]!;
  const loop = tankW + TANK_PAD * 2, gap = loop / inLane, laneH = tankH / lanes;
  const along = (Math.floor(i / lanes) * gap + lane * 290 + 180 + time * speed) % loop;
  return { x: (along + loop) % loop - TANK_PAD, y: (lane + 0.5) * laneH + Math.sin(time * 0.6 + i * 2.4) * 3,
           w: Math.min(TANK_PAD * 2, gap - 10), h: laneH - 8, dir: speed > 0 ? 1 : -1 };
}
