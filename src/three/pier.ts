import { BoxGeometry, BufferGeometry, CylinderGeometry, IcosahedronGeometry, TorusGeometry } from "three";
import type { Location } from "../types";
import { mixHex } from "../util";
import { toWorldX } from "./projection";
import { GeoBuilder, fromTriangles, makeRandom, tube } from "./geo";
import { finish, type Steps } from "./steps";

/* --------------------------------- PIER ----------------------------------
   What the fisherman sits on: a timber pier, a bamboo pier on the reef, or a
   small boat in the channel. All three share the deck's height and reach, so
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

export function* placeSteps(loc: Location, deck: number): Steps<BufferGeometry> {
  return (yield* loc === "channel" ? boat(deck) : pier(deck, loc)).build();
}

export const buildPlace = (loc: Location, deck: number): BufferGeometry => finish(placeSteps(loc, deck));
