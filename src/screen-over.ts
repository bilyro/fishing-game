import { ctx } from "./render-scene";
import { C, at, cover, box, panel, card, icon, label, row, pill, word, sign, button, goButton, tappable, creature, meter } from "./ui";
import { onSheet, coinPill, PLACE_NAMES } from "./screen-menus";
import { speciesById, CONFIG, COIN_FLY_DURATION, SKILLS, SPECIES, UPGRADES, fmtKg } from "./config";
import { state, setPhase, isLocationUnlocked, openLog } from "./state";
import { startRound } from "./update";
import { medal, MEDAL_COLORS, MEDAL_NAMES } from "./medals";
import { skillCost, upgradeCost } from "./gear";
import { clamp, lerp, smooth } from "./util";
import type { CatchRecord, GameState, Location, Species } from "./types";

/* ------------------------------- ROUND OVER ------------------------------
   What you caught, what was new, and one thing to want next.               */

/** The fish that live in a place, easiest first. */
const fishAt = (loc: Location): Species[] => SPECIES.filter((s) => !s.junk && s.location === loc).sort((a, b) => a.points - b.points);

/** The shop page with something you can pay for, or the one last open. */
export function affordableTab(): GameState["shopTab"] {
  const can = (cost: number | null): boolean => cost !== null && cost <= state.coins;
  if ((!state.unlocks.reef && can(CONFIG.REEF_COST)) || (state.unlocks.reef && !state.unlocks.channel && can(CONFIG.CHANNEL_COST))) return "places";
  if (UPGRADES.some((u) => can(upgradeCost(u.id)))) return "gear";
  return SKILLS.some((s) => can(skillCost(s.id))) ? "skills" : state.shopTab;
}

const nameOf = (loc: Location): string => "the " + PLACE_NAMES[loc].replace("The ", "");

interface Group { species: Species; n: number; kg: number; points: number; isNew: boolean; record: boolean; medal: number; }

/** This round's catches, one per kind, the news first. */
function groups(catches: CatchRecord[]): Group[] {
  const by = new Map<string, Group>();
  for (const c of catches) {
    if (!c.landed) continue;
    const species = speciesById(c.speciesId) as Species;
    const g = by.get(c.speciesId) ?? { species, n: 0, kg: 0, points: 0, isNew: false, record: false, medal: 0 };
    g.n++; g.kg = Math.max(g.kg, c.kg ?? 0); g.points += c.points;
    const was = state.round.before[c.speciesId];
    g.isNew = !species.junk && !was?.count;
    g.record = !species.junk && !!was?.count && g.kg > was.heaviest;
    const won = g.record ? medal(species, { ...was!, heaviest: g.kg }) : 0;
    g.medal = won > medal(species, was) ? won : 0;                   // a better size than before the round
    by.set(c.speciesId, g);
  }
  return [...by.values()].sort((a, b) => +b.isNew - +a.isNew || +b.record - +a.record || b.points - a.points);
}

interface Want { title: string; note: string; from: number; to: number; end: string; fish: Species[]; act: () => void; ready?: boolean; }

/** The one thing to want: the next place when it is in reach, else fish not yet
    found here, else the cheapest gear. */
function nextWant(): Want {
  const before = state.coins - state.earned;
  const coins = (cost: number, title: string, note: string, fish: Species[], act: () => void): Want => ({
    title, note, fish, act, ready: state.coins >= cost,
    from: clamp(before / cost, 0, 1), to: clamp(state.coins / cost, 0, 1), end: Math.min(state.coins, cost) + " / " + cost
  });
  const shop = (tab: "places" | "gear") => (): void => { state.shopTab = tab; setPhase("shop"); };
  const place = ([["reef", CONFIG.REEF_COST], ["channel", CONFIG.CHANNEL_COST]] as [Location, number][])
    .find(([id]) => !isLocationUnlocked(id));
  const forPlace = (): Want => {
    const [id, cost] = place!, name = nameOf(id);
    return state.coins >= cost
      ? coins(cost, "You can open " + name + " now", "Tap here to go to the shop", fishAt(id).slice(0, 3), shop("places"))
      : coins(cost, cost - state.coins + " more coins for " + name, "New fish live there", fishAt(id).slice(0, 3), shop("places"));
  };
  if (place && state.coins >= place[1] / 2) return forPlace();

  const here = fishAt(state.location), have = (s: Species): boolean => !!state.stats.species[s.id]?.count;
  const missing = here.filter((s) => !have(s));
  if (missing.length) {
    const found = here.length - missing.length, was = here.filter((s) => !!state.round.before[s.id]?.count).length;
    return {
      title: missing.length + " fish left to find at " + nameOf(state.location),
      note: "Tap here to see your logbook", fish: missing.slice(0, 3), act: () => openLog("creatures"),
      from: was / here.length, to: found / here.length, end: found + " / " + here.length
    };
  }
  if (place) return forPlace();
  const gear = UPGRADES.map((u) => ({ u, cost: upgradeCost(u.id) })).filter((g) => g.cost !== null)
    .sort((a, b) => a.cost! - b.cost!)[0];
  if (gear) return coins(gear.cost!, state.coins >= gear.cost! ? "You can buy a better " + gear.u.name : gear.cost! - state.coins + " more coins for a better " + gear.u.name,
    gear.u.blurb, [], shop("gear"));
  return { title: "You have found every fish here", note: "Tap to see your logbook", fish: here.slice(-3), act: () => openLog("creatures"), from: 1, to: 1, end: "" };
}

const settled = (act: () => void) => (): void => { if (state.coinFlyT > 0.6) act(); };

export function drawRoundOver(): void {
  if (state.phase !== "over") return;
  cover();
  const t = state.coinFlyT, paid = Math.round(state.earned * smooth(t / COIN_FLY_DURATION));
  coinPill(state.coins - state.earned + paid);
  onSheet(() => {
    panel(148, 12, 636, 406);
    const head = state.newRecord ? "NEW BEST SCORE" : "TIME'S UP";
    label(head, 172, 32, 14, state.newRecord ? C.gold : C.dim);
    label(String(state.round.score), 171, 67, 42, C.gold);
    row([sign("coin", 26), word("+" + paid, 28, C.coin)], 760, 56, "right", 6);
    label(state.round.bonus ? "with " + state.round.bonus + " bonus coins" : "Best score " + state.best, 760, 86, 13, C.dim, "right", 0, 600);
    drawStrip(groups(state.round.catches), t);
    drawWant(nextWant(), smooth((t - 0.7) / 0.9));
    button("home", 160, 346, 116, 60, [sign("home", 22), word("HOME", 16)], settled(() => setPhase("ready")));
    button("shop", 286, 346, 116, 60, [sign("bag", 22), word("SHOP", 16)], settled(() => { state.shopTab = affordableTab(); setPhase("shop"); }));
    goButton("again", 412, 346, 360, 60, [sign("play", 30, C.ink), word("AGAIN", 30, C.ink)], settled(startRound));
  });
}

const SLOT = 98, GAP = 5, SLOTS = 6;

function drawStrip(all: Group[], t: number): void {
  if (!all.length) {
    card(160, 108, 612, 108);
    label("Nothing landed this time", 466, 148, 20, C.white, "center");
    label("Hold the yellow mark on the fish, and let go to drop it.", 466, 178, 14, C.dim, "center", 0, 600);
    return;
  }
  const show = all.length > SLOTS ? all.slice(0, SLOTS - 1) : all;
  const count = show.length + (all.length > SLOTS ? 1 : 0), left = 466 - (count * (SLOT + GAP) - GAP) / 2;
  show.forEach((g, i) => {
    const x = left + i * (SLOT + GAP), k = smooth((t - 0.1 - i * 0.1) / 0.25);
    ctx.save(); ctx.globalAlpha *= k;
    at(0, (1 - k) * 14, () => {
      card(x, 108, SLOT, 108, g.isNew);
      creature(g.species, x + SLOT / 2, 148, 84, 46, { phase: state.time * 3 + i });
      label(g.species.name, x + SLOT / 2, 184, 12, C.white, "center", SLOT - 8);
      label((g.n > 1 ? "x" + g.n + "   " : "") + (g.species.junk ? "junk" : fmtKg(g.kg)), x + SLOT / 2, 202, 11.5, C.dim, "center", SLOT - 8);
      if (g.isNew) pill([word("NEW", 11.5, C.ink)], x + SLOT / 2, 100, 20, "center", 10, C.gold);
      else if (g.medal) pill([word(MEDAL_NAMES[g.medal]!.toUpperCase() + " SIZE", 10, C.ink)], x + SLOT / 2, 100, 20, "center", 7, MEDAL_COLORS[g.medal]!);
      else if (g.record) pill([word("BIGGEST YET", 10, C.ink)], x + SLOT / 2, 100, 20, "center", 7, C.green);
    });
    ctx.restore();
  });
  if (all.length > SLOTS) {
    const x = left + show.length * (SLOT + GAP);
    card(x, 108, SLOT, 108);
    label("+" + (all.length - show.length), x + SLOT / 2, 152, 26, C.white, "center");
    label("more kinds", x + SLOT / 2, 184, 12, C.dim, "center");
  }
}

function drawWant(w: Want, k: number): void {
  if (w.ready) box(160, 228, 612, 106, "rgba(255,215,94,0.16)", 16, C.gold, 2); else card(160, 228, 612, 106);
  tappable("want", 160, 228, 612, 106, settled(w.act));
  const x = w.fish.length ? 396 : 182, wide = 752 - x;
  const known = (s: Species): boolean => !!state.stats.species[s.id]?.count;
  if (w.fish.length) box(170, 238, 216, 86, "rgba(140, 200, 235, 0.3)", 12);     // or the shapes of unknown fish would not show
  w.fish.forEach((s, i) => creature(s, 278 + (i - (w.fish.length - 1) / 2) * 70, 281, 62, 54, { shape: !known(s), phase: state.time * 2 + i * 2 }));
  label("NEXT", x, 247, 11, C.gold);
  label(w.title, x, 269, 19, C.white, "left", wide);
  const v = lerp(w.from, w.to, k);
  meter(x, 286, wide, 14, v, "#fff0b0");            // the new part shows pale ahead of the old
  meter(x, 286, wide * Math.max(w.from, 0.001), 14, 1, "#ffc52e");
  label(w.note, x, 318, 12.5, C.dim, "left", wide - 90, 600);
  if (w.ready) icon("right", 748, 318, 20, C.gold);
  else label(w.end, 752, 318, 13, C.soft, "right");
}
