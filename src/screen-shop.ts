import { ART } from "./three/art-data";
import { PHOTOS } from "./three/photo-data";
import { frameAt } from "./three/sprites";
import { ctx, roundRect } from "./render-scene";
import { C, cover, button, box, card, icon, label, row, pill, word, sign, goButton, tappable, creature, picture, angler, anglerPart } from "./ui";
import { sheetFrame, onSheet, tabs, PLACE_NAMES } from "./screen-menus";
import { PLACE_COSTS, UPGRADES, SKILLS, BAITS, SPECIES, MAX_LEVEL } from "./config";
import { state, setPhase, isLocationUnlocked } from "./state";
import { ASK_FROM, lvl, upgradeCost, skillLevel, skillCost } from "./gear";
import { goTo, startRound, buyUpgrade, buySkill, buyPlace, wear } from "./update";
import { HATS, COATS, PETS } from "./outfits";
import { buyPet, callPet } from "./pets";
import type { Location, ShopTab } from "./types";

/* --------------------------------- SHOP ---------------------------------- */

export const SHOP_TABS: readonly [ShopTab, string][] =
  [["gear", "GEAR"], ["skills", "SKILLS"], ["bait", "BAIT"], ["places", "PLACES"], ["clothes", "CLOTHES"], ["pets", "PETS"]];

const NOTES: Record<ShopTab, string> = {
  gear: "Gear you buy is kept forever.",
  skills: "Skills work on their own. No button to press.",
  bait: "Bait is free. Pick one before each trip.",
  places: "Buy a place once and it stays open.",
  clothes: "Just for looks. Tap to buy, tap again to change.",
  pets: "Just for company. Tap to buy, tap again to call or send home."
};

/* A purchase waiting for a yes. Only dear things ask first. */
interface Ask { name: string; cost: number; buy: () => void; draw: () => void; since: number; }
let ask: Ask | null = null;
/** Forgets the question. False when none was open. */
export function closeAsk(): boolean { const was = ask !== null; ask = null; return was; }
function spend(name: string, cost: number, buy: () => void, draw: () => void): void {
  if (cost >= ASK_FROM && state.coins >= cost) ask = { name, cost, buy, draw, since: state.time }; else buy();
}
function drawAsk(): void {
  const a = ask;
  if (!a) return;
  cover();
  onSheet(() => {
    box(286, 70, 360, 300, "#12304a", 22, "rgba(255,255,255,0.25)", 1.5);
    a.draw();
    label("Buy " + a.name + "?", 466, 234, 24, C.white, "center", 320);
    row([sign("coin", 20), word(String(a.cost), 17, C.coin), word("You keep " + (state.coins - a.cost), 14, C.dim)], 466, 266, "center", 8);
    button("no", 306, 296, 154, 56, [word("NOT NOW", 17)], () => { ask = null; });
    goButton("yes", 472, 296, 154, 56, [word("BUY", 21, C.ink)], () => {
      if (state.time - a.since < 0.35) return;      // the second half of a double tap
      ask = null; a.buy();
    }, false);
  });
}

export function drawShop(): void {
  if (state.phase !== "shop") { ask = null; return; }
  sheetFrame("TACKLE SHOP", () => setPhase("ready"), [sign("coin", 23), word(String(state.coins), 18)]);
  onSheet(() => {
    tabs(SHOP_TABS, state.shopTab, (t) => { state.shopTab = t; });
    ({ gear: drawGear, skills: drawSkills, bait: drawBait, places: drawPlaces, clothes: drawClothes, pets: drawPets })[state.shopTab]();
    label(NOTES[state.shopTab], 82, 375, 14, C.soft, "left", 0, 600);
    goButton("fish", 622, 348, 230, 54, [word("GO FISHING", 22, C.ink)], startRound);
  });
  drawAsk();
}

function pips(x: number, y: number, n: number): void {
  for (let i = 0; i < MAX_LEVEL; i++) box(x + i * 16, y - 6, 12, 12, i < n ? "#ffc52e" : C.faint, 6);
}
/** What the next level costs, or that there is none. `x` is the right edge. */
function price(x: number, y: number, cost: number | null): void {
  if (cost === null) row([sign("check", 17, C.green), word("MAX", 15, C.green)], x, y, "right", 4);
  else row([sign("coin", 20), word(String(cost), 16, state.coins >= cost ? C.coin : "#e59a9a")], x, y, "right", 4);
}

/** The cheapest thing on this page you can pay for now gets a gold edge. */
const bestBuy = (costs: (number | null)[]): number => {
  const can = costs.filter((c): c is number => c !== null && c <= state.coins);
  return can.length ? costs.indexOf(Math.min(...can)) : -1;
};

function drawGear(): void {
  const costs = UPGRADES.map((u) => upgradeCost(u.id)), pick = bestBuy(costs);
  UPGRADES.forEach((u, q) => {
    const x = 80 + (q % 3) * 260, y = 130 + Math.floor(q / 3) * 104, n = lvl(u.id);
    card(x, y, 250, 94, q === pick);
    icon(u.icon, x + 34, y + 46, 38);
    label(u.name, x + 68, y + 18, 17); label(u.blurb, x + 68, y + 37, 13, C.dim, "left", 174, 600);
    if (n) label(u.detail(n), x + 68, y + 55, 11.5, C.green, "left", 174, 600);
    pips(x + 68, y + 75, n); price(x + 238, y + 75, costs[q]!);
    tappable("gear-" + u.id, x, y, 250, 94, () => spend(u.name, costs[q] ?? 0, () => { buyUpgrade(u.id); }, () => icon(u.icon, 466, 150, 90)));
  });
}

function drawSkills(): void {
  const costs = SKILLS.map((k) => skillCost(k.id)), pick = bestBuy(costs);
  SKILLS.forEach((k, q) => {
    const x = 80 + (q % 2) * 390, y = 130 + Math.floor(q / 2) * 104, n = skillLevel(k.id);
    card(x, y, 382, 94, q === pick);
    icon(k.icon, x + 41, y + 47, 42);
    label(k.name, x + 86, y + 21, 18); label(k.blurb, x + 86, y + 41, 13, C.dim, "left", 280, 600);
    if (n) label(k.detail(n), x + 86, y + 57, 12, C.green, "left", 280, 600);
    pips(x + 86, y + 76, n); price(x + 368, y + 75, costs[q]!);
    tappable("skill-" + k.id, x, y, 382, 94, () => spend(k.name, costs[q] ?? 0, () => { buySkill(k.id); }, () => icon(k.icon, 466, 150, 90)));
  });
}

const species = (id: string) => SPECIES.find((s) => s.id === id)!;
const BAIT_FISH: Record<string, string[]> = {
  plain: ["sardine", "trout", "reefshark"], light: ["minnow", "sardine", "clown"], heavy: ["tigershark", "marlin"], gold: ["trout"]
};

function drawBait(): void {
  BAITS.forEach((b, q) => {
    const x = 80 + q * 195, on = state.baitId === b.id, fish = (BAIT_FISH[b.id] ?? []).map(species), h = 96 / fish.length;
    card(x, 130, 187, 206, on);
    picture(b.picture, x + 44, 185, 72, 96, frameAt(state.time * (b.goldMult ? 6 : 3), ART[b.picture]!.n));
    fish.forEach((s, i) => creature(s, x + 130, 137 + h * (i + 0.5), b.goldMult ? 78 : 92, h - 4, { phase: state.time * 3 + i, look: b.goldMult ? "golden" : null, halo: 0.6 }));
    label(b.name, x + 93, 248, 18, C.white, "center"); label(b.blurb, x + 93, 270, 13, C.dim, "center", 170, 600);
    if (on) pill([word("IN USE", 13, C.ink)], x + 93, 294, 30, "center", 14, C.gold);
    else pill([word("USE", 13)], x + 93, 294, 30, "center", 22, C.button);
    tappable("bait-" + b.id, x, 130, 187, 206, () => { state.baitId = b.id; });
  });
}

interface Place { id: Location; about: string; fish: string[]; water: [string, string]; }
const PLACES: Place[] = [
  { id: "dock", about: "Easy fish to start", fish: ["trout", "clown", "bluegill"], water: ["#5fc6e8", "#2a86b0"] },
  { id: "reef", about: "Tougher fish", fish: ["lionfish", "moray", "reefoctopus"], water: ["#38b8a8", "#1a6f80"] },
  { id: "channel", about: "The hardest fish", fish: ["lantern_ghost", "void_ray", "abyssal_leviathan"], water: ["#3a3f8c", "#15183f"] },
  { id: "ice", about: "Snow and rich fish", fish: ["arctic_char", "crystal_icefish", "ice_crab"], water: ["#a5e0f2", "#2f7fa6"] }
];

function drawPlaces(): void {
  PLACES.forEach((p, q) => {
    const x = 80 + q * 195, cost = PLACE_COSTS[p.id], open = isLocationUnlocked(p.id), here = state.location === p.id;
    card(x, 130, 187, 206, here);
    ctx.save(); roundRect(x + 8, 138, 171, 84, 10); ctx.clip();
    const g = ctx.createLinearGradient(0, 138, 0, 222); g.addColorStop(0, p.water[0]); g.addColorStop(1, p.water[1]);
    ctx.fillStyle = g; ctx.fillRect(x + 8, 138, 171, 84);
    p.fish.forEach((id, i) => creature(species(id), x + 37 + i * 56, i % 2 ? 196 : 164, 62, 46, { phase: state.time * 2 + i }));
    ctx.restore();
    label(PLACE_NAMES[p.id], x + 93, 241, 18, C.white, "center", 171); label(p.about, x + 93, 262, 13, C.dim, "center", 171, 600);
    if (here) row([sign("check", 20, C.green), word("FISHING HERE", 14, C.green)], x + 93, 307, "center", 5);
    else if (open) pill([word("GO HERE", 13.5)], x + 93, 290, 34, "center", 22, C.button);
    else {
      const can = state.coins >= cost;
      row([sign("coin", 20), word(String(cost), 16, C.coin)], x + 93, 283, "center", 4);
      pill([word(can ? "BUY" : cost - state.coins + " MORE", 13.5, can ? C.ink : C.dim)], x + 93, 298, 32, "center", 20, can ? C.gold : C.button);
    }
    tappable("place-" + p.id, x, 130, 187, 206, () => { if (open) goTo(p.id); else if (p.id !== "dock") { const id = p.id; spend("the " + PLACE_NAMES[id].replace("The ", ""), cost, () => { buyPlace(id); }, () => p.fish.forEach((f, i) => creature(species(f), 376 + i * 90, 150, 82, 66))); } });
  });
}

/** The fisherman as he is now, then a row of hats and a row of coats, each shown on him. */
function drawClothes(): void {
  const w = state.wardrobe;
  card(80, 130, 142, 206);
  angler(w.hat, w.coat, 151, 233, 172);
  ([["hat", HATS], ["coat", COATS]] as const).forEach(([kind, list], r) => list.forEach((o, q) => {
    const x = 232 + q * 125, y = 130 + r * 104, on = w[kind] === o.id, own = !o.cost || !!w.owned[o.id];
    card(x, y, 120, 98, on);
    anglerPart(kind === "hat" ? o.id : w.hat, kind === "coat" ? o.id : w.coat, kind, x + 60, y + 32, 112, 56);
    label(o.name, x + 60, y + 69, 12.5, C.white, "center", 112);
    if (on) row([sign("check", 15, C.green), word("ON", 12.5, C.green)], x + 60, y + 86, "center", 4);
    else if (own) label("WEAR", x + 60, y + 86, 12.5, C.soft, "center");
    else row([sign("coin", 16), word(String(o.cost), 13.5, state.coins >= o.cost ? C.coin : "#e59a9a")], x + 60, y + 86, "center", 4);
    tappable(kind + "-" + o.id, x, y, 120, 98, () => { if (own) wear(kind, o); else spend(o.name, o.cost, () => { wear(kind, o); }, () => angler(kind === "hat" ? o.id : w.hat, kind === "coat" ? o.id : w.coat, 466, 148, 130)); });
  }));
}

const PET_BIG = 2.7;                 // one size for all four, so they compare true to life
function drawPets(): void {
  PETS.forEach((o, q) => {
    const x = 80 + q * 195, own = !!state.pets.owned[o.id], out = state.pets.out === o.id;
    const id = "pet_" + o.id, a = PHOTOS[id]!, big = PET_BIG / a.ppl, breath = 1 + 0.008 * Math.sin(state.time * 2.3 + q), t = state.time + q * 1.7, w = a.w * big, h = a.h * big * breath;
    card(x, 130, 187, 206, out);
    box(x + 22, 263, 143, 6, "#a8713f", 3);
    picture(id, x + 93, 266 - h / 2, w, h, t % 4.6 < 0.13 || t % 11.3 < 0.13 ? 1 : 0);
    label(o.name, x + 93, 287, 18, C.white, "center", 170);
    if (out) pill([sign("check", 15, C.ink), word("ON THE DOCK", 13, C.ink)], x + 93, 299, 30, "center", 14, C.gold, 5);
    else if (own) pill([word("CALL", 13)], x + 93, 299, 30, "center", 22, C.button);
    else row([sign("coin", 20), word(String(o.cost), 16, state.coins >= o.cost ? C.coin : "#e59a9a")], x + 93, 314, "center", 4);
    tappable("pet-" + o.id, x, 130, 187, 206, () => { if (own) callPet(o.id); else spend(o.name, o.cost, () => { buyPet(o); }, () => picture(id, 466, 148, 130 * a.w / a.h, 130)); });
  });
}
