import { BoxGeometry, BufferGeometry, CylinderGeometry, IcosahedronGeometry, TorusGeometry } from "three";
import type { Location } from "../types";
import { mixHex } from "../util";
import { toWorldX } from "./projection";
import { GeoBuilder, fromTriangles, makeRandom, tube } from "./geo";
import { finish, type Steps } from "./steps";

/* --------------------------------- PIER ----------------------------------
   What the fisherman sits on: a timber pier, a bamboo pier on the reef, a
   small boat in the channel, or the edge of the ice. All four share the deck's height and reach, so
   he, his things and the line stay where they are.                         */

type V3 = [number, number, number];

const FRONT = 74, BACK = -118;

/** Wood and trim; the two piers differ only in these and their posts. */
interface Timber { plank: [string, string]; beam: string; post: [string, string]; wet: string; ring: string; }
const TIMBER: Record<"dock" | "reef", Timber> = {
  dock: { plank: ["#b98350", "#7d5230"], beam: "#6b4527", post: ["#7a5030", "#5c3a20"], wet: "#4a5a3c", ring: "#d9cba8" },
  reef: { plank: ["#ecd29c", "#c09a66"], beam: "#a98250", post: ["#d9b866", "#b8934a"], wet: "#c2ad63", ring: "#f3e6c4" }
};

/** A rope sagging between two points. */
function rope(b: GeoBuilder, p: V3, q: V3, sag: number, color = "#e8d6a8"): void {
  const pts = Array.from({ length: 7 }, (_, i): V3 => {
    const t = i / 6;
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * Math.PI) * sag, p[2] + (q[2] - p[2]) * t];
  });
  b.add(tube(pts, 2.1, 2.1, 4), color);
}

function* pier(deck: number, loc: "dock" | "reef"): Steps<GeoBuilder> {
  const b = new GeoBuilder(), rnd = makeRandom(3), k = TIMBER[loc], bamboo = loc === "reef";
  const right = toWorldX(300), left = right - 1500;
  for (let x = right - 12; x > left; x -= 25) {
    b.add(new BoxGeometry(23, 7, FRONT - BACK + rnd(-6, 8)), mixHex(k.plank[0], k.plank[1], rnd(0, 0.75)),
          { at: [x, deck - 3.5 + rnd(-0.8, 0.8), (FRONT + BACK) / 2 + rnd(-3, 3)], rot: [0, rnd(-0.012, 0.012), 0] });
    yield;
  }
  for (const z of [FRONT - 14, BACK + 14]) b.add(new BoxGeometry(1500, 11, 9), k.beam, { at: [(left + right) / 2, deck - 13, z] });
  // Bamboo takes more triangles, so it stops just past the widest screen.
  for (let x = right - 26; x > (bamboo ? toWorldX(-320) : left); x -= 150) {
    for (const z of [FRONT - 6, BACK + 8]) {
      const top = z > 0 ? deck + 5 : deck + 24, foot = -500;
      b.add(new CylinderGeometry(bamboo ? 7.5 : 8, bamboo ? 8 : 10, top - foot, 7), (c) => (c.y < -4 ? k.wet : mixHex(k.post[0], k.post[1], rnd())),
            { at: [x, (top + foot) / 2, z] });
      b.add(new CylinderGeometry(9.5, 9.5, 5, 7), k.ring, { at: [x, top - 4, z] });
      if (!bamboo) continue;
      // Bamboo has knuckles, and a second lashing under the deck.
      for (let y = -36; y > -440; y -= 66) b.add(new CylinderGeometry(9.2, 9.2, 4, 7, 1, true), "#8d8a45", { at: [x, y, z] });
      b.add(new CylinderGeometry(9.8, 9.8, 7, 7, 1, true), k.ring, { at: [x, deck - 16, z] });
    }
    if (bamboo) {
      rope(b, [x, deck + 19, BACK + 8], [x - 150, deck + 19, BACK + 8], 11);
      rope(b, [x, deck - 14, FRONT], [x - 150, deck - 14, FRONT], 14);
    }
    yield;
  }
  if (bamboo) net(b, deck);
  return b;
}

/** A fishing net with two glass floats, hung to dry below the reef pier. */
function net(b: GeoBuilder, deck: number): void {
  const x0 = toWorldX(92), w = 104, y0 = deck - 9, z = FRONT + 2;
  const at = (u: number, v: number): V3 => [x0 + u * w, y0 - v * (8 + 15 * Math.sin(u * Math.PI)), z];
  for (let i = 0; i <= 8; i++) b.add(tube([at(i / 8, 0), at(i / 8, 0.5), at(i / 8, 1)], 0.8, 0.8, 3), "#d8c590");
  for (const v of [0.34, 0.68, 1]) b.add(tube(Array.from({ length: 9 }, (_, i) => at(i / 8, v)), 0.9, 0.9, 3), "#d8c590");
  for (const [u, c] of [[0.22, "#3fc7b4"], [0.74, "#57b85c"]] as const) {
    const p = at(u, 1);
    b.add(new IcosahedronGeometry(8.5, 1), c, { at: [p[0], p[1] - 3, z + 2] });
    b.add(new TorusGeometry(8.8, 1, 4, 10), "#e8d6a8", { at: [p[0], p[1] - 3, z + 3] });
  }
}

/** The boat: its stern runs off to the left, its bow ends where the pier did. */
function* boat(deck: number): Steps<GeoBuilder> {
  const b = new GeoBuilder(), rnd = makeRandom(5);
  // The stem sits well back, so the bait hanging off the rod stays in front.
  const stern = toWorldX(-300), tip = toWorldX(320), turn = toWorldX(232), mid = -60;
  // 0 amidships, 1 at the stem.
  const bow = (x: number) => Math.min(1, Math.max(0, (x - turn) / (tip - turn)));
  const front = (x: number) => FRONT + (mid - FRONT) * Math.pow(bow(x), 1.9);
  const back = (x: number) => BACK + (mid - BACK) * Math.pow(bow(x), 1.9);
  const xs = [stern];
  for (let x = toWorldX(0); x < turn; x += 80) xs.push(x);
  for (let i = 0; i <= 7; i++) xs.push(turn + (tip - turn) * i / 7);

  // Each side as strakes from the deck's lip down to the keel.
  const LAYERS: [y: number, rise: number, inset: number, color: string][] = [
    [3, 7, 0, "#d9b77a"], [-2, 6, 0, "#2f6470"], [15, 3, 1, "#244f5c"], [9, 2, 2, "#f1ead8"], [3, 1, 3, "#a8402f"], [-22, 4, 10, "#7e2f26"], [-48, 20, 40, ""]
  ];
  // The second strake sits under the lip, so it is measured from the deck.
  const height = (i: number, x: number) => {
    const [y, rise] = LAYERS[i]!;
    return (i < 2 ? deck + y : y) + rise * Math.pow(bow(x), 2);
  };
  const point = (i: number, x: number, side: number): V3 => {
    const e = side > 0 ? front(x) : back(x), inset = LAYERS[i]![2] * (1 - bow(x));
    // Toward the keel the stem rakes back.
    const rake = Math.max(0, -height(i, x) + 10) * 0.55 * bow(x);
    return [x - rake, height(i, x), e - side * inset];
  };
  for (const side of [1, -1]) for (let i = 0; i + 1 < LAYERS.length; i++) {
    for (let k = 0; k + 1 < xs.length; k++) {
      const a = point(i, xs[k]!, side), c = point(i, xs[k + 1]!, side), d = point(i + 1, xs[k]!, side), e = point(i + 1, xs[k + 1]!, side);
      const tris = side > 0 ? [...a, ...d, ...c, ...c, ...d, ...e] : [...a, ...c, ...d, ...c, ...e, ...d];
      const geo = fromTriangles(tris) as BufferGeometry;
      geo.userData.panels = true;
      b.add(geo, mixHex(LAYERS[i]![3], "#000000", (k % 3) * 0.05));
    }
    yield;
  }
  // Deck planks, cut to the hull.
  for (let x = tip - 22; x > stern; x -= 25) {
    const z0 = back(x + 8) + 2, z1 = front(x + 8) - 2;
    if (z1 - z0 < 8) continue;
    b.add(new BoxGeometry(23, 6, z1 - z0), mixHex("#b58556", "#85603c", rnd(0, 0.8)), { at: [x, deck - 3.4, (z0 + z1) / 2] });
    yield;
  }
  // The far side stands up as a low bulwark with a pale rail.
  for (let k = 0; k + 1 < xs.length; k++) {
    const x = xs[k]!, n = xs[k + 1]!, up = (v: number) => deck + 17 + 9 * Math.pow(bow(v), 2);
    b.fan([[x, deck, back(x)], [n, deck, back(n)], [n, up(n), back(n)], [x, up(x), back(x)]], "#2f6470");
    b.add(tube([[x, up(x), back(x)], [n, up(n), back(n)]], 3.4, 3.4, 5), "#d9b77a");
    b.add(tube([[x, deck + 3 + 7 * Math.pow(bow(x), 2), front(x)], [n, deck + 3 + 7 * Math.pow(bow(n), 2), front(n)]], 2.2, 2.2, 5), "#8a5c33");
    yield;
  }
  b.add(tube([[tip - 34, -46, mid], [tip - 10, -12, mid], [tip + 1, deck + 4, mid], [tip + 3, deck + 30, mid]], 4.5, 3.4, 6), "#8a5c33");
  b.add(new IcosahedronGeometry(5.5, 0), "#d9b77a", { at: [tip + 3, deck + 32, mid] });
  // A mast with its stay and a small red pennant, and the wheelhouse aft.
  const mx = toWorldX(92), mz = BACK + 16, top = deck + 176;
  b.add(new CylinderGeometry(3.4, 5, top - deck, 7), "#8a5c33", { at: [mx, (top + deck) / 2, mz] });
  b.add(new BoxGeometry(96, 4, 4), "#8a5c33", { at: [mx, deck + 148, mz] });
  b.add(tube([[mx - 44, deck + 143, mz + 3], [mx + 44, deck + 143, mz + 3]], 4.6, 4.6, 6), "#d8d0bb");  // furled sail
  b.add(tube([[mx, top, mz], [tip + 3, deck + 32, mid]], 0.7, 0.7, 3), "#8d8670");
  b.add(tube([[mx, top, mz], [toWorldX(-40), deck + 60, mz]], 0.7, 0.7, 3), "#8d8670");
  b.fan([[mx + 3, top, mz], [mx + 40, top - 9, mz], [mx + 3, top - 18, mz]], "#d8432f");
  const cx = toWorldX(-130), cz = -78;
  b.add(new BoxGeometry(128, 74, 56), "#e6dcc4", { at: [cx, deck + 37, cz] });
  b.add(new BoxGeometry(146, 9, 68), "#a8402f", { at: [cx, deck + 78, cz] });
  for (const dx of [-32, 20]) b.add(new BoxGeometry(30, 24, 2), "#35566e", { at: [cx + dx, deck + 48, cz + 29] });
  return b;
}

const hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
/** A thick shelf of ice with snow on it, and floes out on the open water. */
function* iceEdge(deck: number): Steps<GeoBuilder> {
  const b = new GeoBuilder(), rnd = makeRandom(9);
  const right = toWorldX(290), left = right - 1500, n = 40;
  const px = (i: number) => right - (right - left) * Math.pow(i / n, 1.25);
  const rows: [number, number, string][] = [[deck, 0, "#ffffff"], [deck - 9, 3, "#f4fbff"], [deck - 17, -3, "#cdeefb"], [4, -5, "#b8f1ff"], [-30, -3, "#8fe4ff"], [-62, 3, "#6ad6ff"], [-92, -6, "#52c6fb"]];
  const drop = (i: number, r: number) => r < 4 ? 0 : (hash(i, 3) - 0.45) * (r - 3) * 22 * Math.min(1, (i + 1) / 4);
  const front = (i: number, r: number): V3 => [px(i) - (r > 3 ? (r - 3) * 24 * Math.exp(-i / 3) : 0) + (i ? (hash(i, r) - 0.5) * 12 : 0), rows[r]![0] + drop(i, r) + (r === 1 ? hash(i, 8) * 5 : 0), FRONT + 4 + rows[r]![1] + (r ? (hash(i + 9, r) - 0.5) * 13 : 0)];
  const wall = (p: (i: number, r: number) => V3, m: number) => { for (let i = 0; i < m; i++) for (let r = 0; r + 1 < rows.length; r++) {
    const q = [p(i, r), p(i, r + 1), p(i + 1, r + 1), p(i + 1, r)] as const, c = (k: number) => mixHex(rows[r + (r ? 1 : 0)]![2], "#ffffff", 0.45 * hash(i * 3 + k, r));
    b.add(fromTriangles([...q[0], ...q[3], ...q[1]]), c(0)); b.add(fromTriangles([...q[1], ...q[3], ...q[2]]), c(1)); } };
  wall(front, n); yield;
  // the short end facing the open water
  const end = (i: number, r: number): V3 => { const f = front(0, r), t = i / 4; return [f[0] + (i % 4 ? (hash(i, r + 20) - 0.5) * 8 + 2 : 0), f[1], f[2] + (BACK - 40 - f[2]) * t]; };
  wall((i, r) => end(4 - i, r), 4); yield;
  // snow on top: low humps, flat where his things stand
  const top = (i: number, k: number): V3 => { const z = FRONT + 4 + (BACK - 250 - FRONT) * k / 7, x = k ? px(i) + (i ? (hash(i, k) - 0.5) * 18 : 0) : front(i, 0)[0]; return [x, deck + (z < BACK - 20 ? 5 + 12 * hash(i, k + 5) : 0), z]; };
  for (let i = 0; i < n; i++) for (let k = 0; k < 7; k++) b.add(fromTriangles([...top(i, k), ...top(i, k + 1), ...top(i + 1, k), ...top(i + 1, k), ...top(i, k + 1), ...top(i + 1, k + 1)].slice()), mixHex("#ffffff", "#d6eaf6", hash(i, k + 30)));
  yield;
  // icicles under the lip
  for (let i = 0; i < 46; i++) { const h = rnd(6, 19); b.add(new CylinderGeometry(rnd(2, 3.4), 0.2, h, 5), i % 3 ? "#ffffff" : "#d2f2ff", { at: [right - 12 - i * 12.5 + rnd(-4, 4), deck - 15 - h / 2, FRONT + 6] }); }
  // floes: flat plates of ice with a blue foot
  const floe = (x: number, z: number, w: number, d: number, t: number) => { const m = 8, a0 = rnd(0, 6), R = Array.from({ length: m }, () => rnd(0.72, 1.08));
    const at = (k: number, y: number, f: number): V3 => { const a = a0 + (k % m) / m * Math.PI * 2; return [x + Math.cos(a) * w * R[k % m]! * f, y, z + Math.sin(a) * d * R[k % m]! * f]; };
    for (let k = 0; k < m; k++) { b.add(fromTriangles([...at(k, t, 1), ...[x, t + 2, z], ...at(k + 1, t, 1)]), mixHex("#ffffff", "#dceffa", rnd()));
      for (const [y0, f0, y1, f1, c] of [[t, 1, -6, 0.97, "#b5e6f7"], [-6, 0.97, -t * 2.6, 0.6, "#5fb6dc"]] as const) b.add(fromTriangles([...at(k, y0, f0), ...at(k + 1, y0, f0), ...at(k, y1, f1), ...at(k, y1, f1), ...at(k + 1, y0, f0), ...at(k + 1, y1, f1)]), mixHex(c, "#ffffff", rnd(0, 0.25))); } };
  for (const [x, z, w, d, t] of [[-120, -330, 95, 60, 13], [130, -470, 130, 70, 14], [420, -300, 100, 60, 13], [640, -560, 150, 90, 16], [-60, -760, 170, 90, 16], [330, -900, 210, 100, 17], [780, -230, 80, 55, 12], [900, -900, 200, 120, 17], [-420, -640, 150, 90, 15]] as const) { floe(x, z, w, d, t); yield; }
  // beyond them the lake is frozen right across
  for (let x = -4200; x < 4200; x += 300) for (let k = 0; k < 4; k++) { const z = -1350 - k * 620; floe(x + (k % 2) * 150 + rnd(-40, 40), z, 205, 400, 13 + rnd(0, 5)); if (x % 900 === 0) yield; }
  // A sled of firewood behind him, clear of the trophy board.
  const sx = toWorldX(-40), sz = -66;
  for (const dz of [-16, 16]) { b.add(tube([[sx - 48, deck + 3, sz + dz], [sx + 34, deck + 3, sz + dz], [sx + 50, deck + 9, sz + dz], [sx + 55, deck + 21, sz + dz]], 2.4, 2.2, 5), "#8a3a2a"); for (const dx of [-34, 0, 28]) b.add(new BoxGeometry(4, 13, 4), "#a8663a", { at: [sx + dx, deck + 9, sz + dz] }); }
  for (let i = 0; i < 4; i++) b.add(new BoxGeometry(88, 3.4, 9), i % 2 ? "#c98a4e" : "#b5773f", { at: [sx - 2, deck + 17, sz - 15 + i * 10] });
  for (const [dy, dz] of [[25, -11], [25, 1], [25, 13], [35, -5], [35, 7], [45, 1]] as const) { b.add(new CylinderGeometry(6, 6, 62, 8), "#7a5030", { at: [sx - 2, deck + dy, sz + dz], rot: [0, 0, Math.PI / 2] }); b.add(new CylinderGeometry(5, 5, 63, 8), "#efcf98", { at: [sx - 2, deck + dy, sz + dz], rot: [0, 0, Math.PI / 2] }); }
  b.add(new BoxGeometry(56, 3, 16), "#ffffff", { at: [sx - 2, deck + 51, sz + 1] });
  return b;
}

export function* placeSteps(loc: Location, deck: number): Steps<BufferGeometry> {
  return (yield* loc === "ice" ? iceEdge(deck) : loc === "channel" ? boat(deck) : pier(deck, loc)).build();
}

export const buildPlace = (loc: Location, deck: number): BufferGeometry => finish(placeSteps(loc, deck));
