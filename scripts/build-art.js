// Dev-only: draws art/ in a headless Chrome and packs the pictures into
// src/three/art-data.ts, and photographs the creatures' models into
// src/three/photo-data.ts, with the fisherman's and the pets'. Run it after changing anything in
// art/, src/three/designs.ts, man.ts or pet-build.ts. Names redraw only those: npm run art -- clown trout
const esbuild = require("esbuild");
const fs = require("fs");
const os = require("os");
const path = require("path");
const zlib = require("zlib");
const { spawn } = require("child_process");
const { pathToFileURL } = require("url");

const root = path.resolve(__dirname, "..");
const chrome = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && fs.existsSync(p));
if (!chrome) { console.error("No Chrome found. Set CHROME to its path."); process.exit(1); }

const crcTable = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]), out = Buffer.alloc(body.length + 8);
  let c = 0xffffffff;
  for (const b of body) c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
  out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE((c ^ 0xffffffff) >>> 0, body.length + 4);
  return out;
}

/** A PNG with a palette: pixel art needs few colours, so this is far smaller than RGBA. */
function encodePng(px, w, h) {
  const count = new Map();
  for (let i = 0; i < px.length; i += 4) {
    if (!px[i + 3]) px[i] = px[i + 1] = px[i + 2] = 0;
    const k = px.readUInt32BE(i);
    count.set(k, (count.get(k) || 0) + 1);
  }
  const all = [...count].sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const pal = all.slice(0, 256);
  if (!pal.includes(0)) pal[pal.length - 1] = 0;
  const ch = (k, s) => (k >>> s) & 255, index = new Map(pal.map((k, i) => [k, i]));
  for (const k of all) if (!index.has(k)) {      // more than 256 colours: use the nearest
    let best = 0, bd = Infinity;
    pal.forEach((p, i) => { const d = [24, 16, 8, 0].reduce((a, s) => a + (ch(k, s) - ch(p, s)) ** 2 * (s ? 1 : 4), 0); if (d < bd) { bd = d; best = i; } });
    index.set(k, best);
  }
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = index.get(px.readUInt32BE((y * w + x) * 4));
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head),
    chunk("PLTE", Buffer.from(pal.flatMap((k) => [ch(k, 24), ch(k, 16), ch(k, 8)]))), chunk("tRNS", Buffer.from(pal.map((k) => k & 255))),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

/** Cuts the empty border every frame shares, then lays the frames side by side. */
function pack(s) {
  const n = s.frames.length, bytes = s.frames.map((f) => Buffer.from(f, "base64"));
  let x0 = s.w, y0 = s.h, x1 = -1, y1 = -1;
  for (const b of bytes) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (b[(y * s.w + x) * 4 + 3]) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (x1 < 0) throw new Error(s.id + " came out empty");
  // One clear pixel all round keeps neighbouring frames from bleeding into each other.
  const w = x1 - x0 + 3, h = y1 - y0 + 3, out = Buffer.alloc(w * n * h * 4);
  bytes.forEach((b, i) => { for (let y = y0; y <= y1; y++) b.copy(out, ((y - y0 + 1) * w * n + i * w + 1) * 4, (y * s.w + x0) * 4, (y * s.w + x1 + 1) * 4); });
  const r = (v) => +v.toFixed(4);
  return { w, h, n, ppl: r(s.ppl), x: r(s.cx + ((x0 + x1 + 1) / 2 - s.w / 2) / s.ppl), y: r(s.cy - ((y0 + y1 + 1) / 2 - s.h / 2) / s.ppl),
           png: encodePng(out, w * n, h).toString("base64") };
}

const mod = { exports: {} };
new Function("module", esbuild.transformSync(fs.readFileSync(path.join(root, "src/outfits.ts"), "utf8"), { loader: "ts", format: "cjs" }).code)(mod);
const men = mod.exports.MAN_PICTURES;
const pets = mod.exports.PET_PICTURES;
const tackle = mod.exports.TACKLE_PICTURES;
// Bigger families: art/<file>.ts exports draw(name) for each of these names.
const families = { props: mod.exports.PROP_PICTURES,
  trophy: ["trophy_board"] };
const everything = ["chest", "chest_open", ...tackle, ...Object.values(families).flat()];

function draw(tmp, names) {
  fs.mkdirSync(tmp);
  const has = (n) => names.includes(n);
  const entry = `import {rod, reel, worm, fly, shrimp, spinner} from "./tackle"; import {chest} from "./chest";
    ${Object.entries(families).filter(([, l]) => l.some(has)).map(([f]) => `import * as ${f} from "./${f}";`).join("\n")}
    const b64 = (d) => { let s = ""; for (let i = 0; i < d.length; i += 8192) s += String.fromCharCode(...d.subarray(i, i + 8192)); return btoa(s); };
    const out = [];
    const add = (id, s) => out.push({ id, ppl: s.ppl, cx: s.cx, cy: s.cy, w: s.frames[0].width, h: s.frames[0].height, frames: s.frames.map((f) => b64(f.data)) });
    let text;
    try {
      ${["chest", "chest_open"].filter(has).map((n) => `add("${n}", chest(${n === "chest_open"}));`).join(" ")}
      ${Object.entries(families).flatMap(([f, l]) => l.filter(has).map((n) => `add("${n}", ${f}.draw("${n}"));`)).join(" ")}
      ${tackle.filter(has).map((n) => `add("${n}", ${n.split("_")[0]}(${JSON.stringify(n.split("_")[1])}));`).join(" ")}
      text = JSON.stringify(out);
    } catch (e) { text = "ERROR " + e.stack; }
    document.body.textContent = "[[" + text + "]]";`;
  return run(tmp, entry);
}

/** Runs `entry` in Chrome and reads what it leaves on the page. */
function run(tmp, entry) {
  esbuild.buildSync({ stdin: { contents: entry, resolveDir: path.join(root, "art"), loader: "ts" }, bundle: true, format: "iife", outfile: path.join(tmp, "art.js"), logLevel: "warning" });
  fs.writeFileSync(path.join(tmp, "art.html"), "<!DOCTYPE html><body><script src=\"art.js\"></script></body>");
  return new Promise((resolve, reject) => {
    const p = spawn(chrome, ["--headless=new", "--user-data-dir=" + path.join(tmp, "profile"), "--no-first-run", "--disable-extensions",
      "--disable-background-networking", "--use-mock-keychain", ...(process.platform === "darwin" ? ["--use-angle=metal"] : []),
      "--timeout=100000", "--dump-dom", pathToFileURL(path.join(tmp, "art.html")).href], { stdio: ["ignore", "pipe", "ignore"] });
    const got = [], stop = setTimeout(() => { p.kill(); reject(new Error("Chrome took too long")); }, 110000);
    p.on("error", reject);
    p.stdout.on("data", (d) => { got.push(d); if (d.includes("</html>")) p.kill(); });   // Chrome itself is slow to quit
    p.on("close", () => {
      clearTimeout(stop);
      const html = Buffer.concat(got).toString(), a = html.indexOf("[[") + 2, text = html.slice(a, html.lastIndexOf("]]"));
      if (a < 2 || text.startsWith("ERROR")) reject(new Error(text || "Chrome drew nothing")); else resolve(JSON.parse(text));
    });
  });
}

/** Photographs the models: every creature but the shapes hidden ones wear, the framed giants, the fisherman in his clothes, and the pets. */
function shoot(tmp, names) {
  fs.mkdirSync(tmp);
  return run(tmp, `import { photo } from "./photos"; import { portrait } from "./fisherman"; import { mugshot } from "./pets"; import { DESIGNS } from "../src/three/designs";
    const all = Object.keys(DESIGNS).filter((id) => !/^(shadow|sh_)/.test(id)).sort(), giants = ["old_whiskers", "big_bruno", "sea_serpent", "old_frostback"].map((id) => "trophy_" + id);
    const wanted = ${JSON.stringify(names)}, men = ${JSON.stringify(men)}, pets = ${JSON.stringify(pets)}, ids = [...all, ...giants, ...men, ...pets];
    let text;
    try { text = JSON.stringify({ ids, photos: ids.filter((id) => !wanted.length || wanted.includes(id)).map((id) => men.includes(id) ? portrait(id) : pets.includes(id) ? mugshot(id) : photo(id)) }); } catch (e) { text = "ERROR " + e.stack; }
    document.body.textContent = "[[" + text + "]]";`);
}

/** Entries of a data file already made. */
const read = (file, use) => use && fs.existsSync(file) ? Object.fromEntries([...fs.readFileSync(file, "utf8").matchAll(/^  (\w+): (\{"w".*\}),?$/gm)].map((m) => [m[1], JSON.parse(m[2])])) : {};
const save = (file, head, items) => {
  fs.writeFileSync(file, `${head}\n${Object.entries(items).map(([id, a]) => `  ${id}: ${JSON.stringify(a)}`).join(",\n")}\n};\n`);
  console.log(path.basename(file) + ": " + Object.keys(items).length + " pictures, " + Math.round(fs.statSync(file).size / 1024) + " KB");
};

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dockside-art-"));
  try {
    const wanted = process.argv.slice(2), art = path.join(root, "src/three/art-data.ts"), photos = path.join(root, "src/three/photo-data.ts"), some = wanted.length > 0;
    const names = some ? wanted.filter((n) => everything.includes(n)) : everything;
    // Two browsers share the work.
    const [drawn, shot] = await Promise.all([names.length ? draw(path.join(tmp, "0"), names) : [], shoot(path.join(tmp, "1"), wanted)]);
    const bad = wanted.filter((n) => !everything.includes(n) && !shot.ids.includes(n));
    if (bad.length) throw new Error("No such picture: " + bad.join(", "));
    const made = { ...read(art, some), ...Object.fromEntries(drawn.map((s) => [s.id, pack(s)])) };
    if (names.length) save(art, `// Generated by scripts/build-art.js from art/. Do not edit.
/** Frames side by side in one PNG: frame size and count, pixels per unit, and
    where the frame's middle sits from the figure's origin (y up). */
export interface Art { w: number; h: number; n: number; ppl: number; x: number; y: number; png: string; }
export const ART: Record<string, Art> = {`, Object.fromEntries(everything.filter((n) => made[n]).map((n) => [n, made[n]])));
    const kept = { ...read(photos, some), ...Object.fromEntries(shot.photos.map(({ id, ...p }) => [id, p])) };
    if (shot.photos.length) save(photos, `// Generated by scripts/build-art.js from src/three/designs.ts, man.ts and pets.ts. Do not edit.
/** A creature's model photographed from the side, or the fisherman's or a pet's, for the menus. Sizes as in art-data.ts. */
export interface Photo { w: number; h: number; n: number; ppl: number; x: number; y: number; webp: string; }
export const PHOTOS: Record<string, Photo> = {`, Object.fromEntries(shot.ids.filter((n) => kept[n]).map((n) => [n, kept[n]])));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
