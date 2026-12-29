import { ctx, roundRect, tierColor } from "./render-scene";
import { C, box, card, meter, icon, label, row, paragraph, word, sign, button, tappable, creature, picture } from "./ui";
import type { Bit } from "./ui";
import type { IconName } from "./ui-icons";
import { sheetFrame, onSheet, tabs } from "./screen-menus";
import { replayGuide } from "./update";
import { pageCount, pageOf, swimmer } from "./ui-layout";
import { BOSSES, SPECIES, speciesById, ACHIEVEMENTS, ROD_COSMETICS, LOCATIONS, PLACE_GOAL_COINS, CONFIG, fmtKg } from "./config";
import { state, openLog, roundOn } from "./state";
import { FEAT_CARDS, trickOf, TRICK_CARDS } from "./tricks";
import { isBoss } from "./bosses";
import { achievedCount } from "./achievements";
import { persist, storageOK } from "./storage";
import { medal, medalKg, MEDAL_COLORS, MEDAL_NAMES } from "./medals";
import { LOOKS, RARE, looksOf } from "./rares";
import { placeGoals } from "./mastery";
import type { LogTab, Look, PlaceGoalId, Species, Tier } from "./types";

/* ------------------------------- LOGBOOK ---------------------------------
   Five tabs: every creature with your best weight, a tank they swim in, the
   long goals of each place, the awards with your records and rod colours, and how to play.               */

export const LOG_TABS: readonly [LogTab, string][] =
  [["creatures", "FISH"], ["tank", "TANK"], ["goals", "GOALS"], ["achievements", "AWARDS"], ["howto", "HELP"]];

const caught = (sp: Species): number => state.stats.species[sp.id]?.count ?? 0;
/** The sneaker and the can have a page each, but they are not fish to find. */
const FISH = SPECIES.filter((s) => !s.junk);
const BY_VALUE = SPECIES.slice().sort((a, b) => a.junk !== b.junk ? (a.junk ? 1 : -1) : a.points - b.points);

export function drawLogbook(): void {
  if (!state.logOpen || state.logTab !== "creatures") open = null;
  if (!state.logOpen) return;
  const awards = state.logTab === "achievements";
  const badge: Bit[] = !storageOK ? [word("Can't save here", 15, C.red)]
    : awards ? [sign("trophy", 20, C.gold), word(achievedCount() + " / " + ACHIEVEMENTS.length + " won", 16)]
    : [sign("star", 20, C.gold), word(FISH.filter(caught).length + " / " + FISH.length + " found", 16)];
  sheetFrame("LOGBOOK", () => { state.logOpen = false; }, badge);
  onSheet(() => {
    tabs(LOG_TABS, state.logTab, (t) => { closeFish(); openLog(t); }, 122);
    if (state.logTab === "creatures") drawFish();
    else if (state.logTab === "tank") drawTank();
    else if (state.logTab === "goals") drawGoals();
    else if (awards) drawAwards();
    else drawHelp();
  });
}

/** Turns the page, going round at either end. Returns the page showing. */
function pager(pages: number): number {
  const page = Math.min(state.logPage, pages - 1), turn = (d: number) => (): void => { state.logPage = (page + d + pages) % pages; };
  button("prev", 700, 78, 44, 38, [sign("left", 20)], turn(-1));
  label(page + 1 + " / " + pages, 776, 97, 15, C.white, "center");
  button("next", 808, 78, 44, 38, [sign("right", 20)], turn(1));
  return page;
}

let open: Species | null = null;           // the fish whose own page is showing
/** Back to all the fish. False when none was open. */
export function closeFish(): boolean { const was = open !== null; open = null; return was; }

const LIVES = { dock: "The Dock", reef: "The Reef", channel: "Deep Channel", ice: "Frozen Lake" } as const;

/** One fish, large: where it lives, what it does and which sizes you have. */
function drawOne(sp: Species): void {
  const n = caught(sp), rec = state.stats.species[sp.id], won = medal(sp, rec), trick = trickOf(sp);
  button("all", 700, 78, 152, 38, [sign("left", 18), word("ALL FISH", 14)], () => { open = null; });
  ctx.save(); roundRect(80, 128, 350, 272, 16); ctx.clip();
  const g = ctx.createLinearGradient(0, 128, 0, 400); g.addColorStop(0, "#4fb4d8"); g.addColorStop(1, "#134f78");
  ctx.fillStyle = g; ctx.fillRect(80, 128, 350, 272);
  const looks = looksOf(rec); if (wear && !looks.includes(wear)) wear = null;
  creature(sp, 255, 236, 290, 170, { shape: !n, phase: state.time * 4, look: wear }); ctx.restore();
  if (n) drawLooks(sp, looks);
  label(n ? sp.name : "? ? ?", 452, 148, 27, C.white, "left", 290); label(sp.tier, 852, 149, 16, tierColor(sp.tier), "right");
  const line = (y: number, i: IconName, head: string, body: string): void => { card(446, y, 406, 50); icon(i, 470, y + 25, 24, C.sky); label(head, 496, y + 16, 13, C.dim, "left", 340); label(body, 496, y + 35, 16, C.white, "left", 344); };
  const m = sp.depth.map((d) => Math.max(0, Math.round((d - CONFIG.WATER_TOP) / 10)));
  line(174, "pin", "LIVES IN", LIVES[sp.location] + ", " + m[0] + " to " + m[1] + " m deep");
  line(230, "haul", n && trick ? "TRICK: " + trick.does.toUpperCase() : "TRICK", !n ? "Catch one to find out" : trick ? trick.answer : "None. Just keep the mark on it.");
  line(286, "star", n ? "YOUR BEST" : "NOT CAUGHT YET", n ? fmtKg(rec!.heaviest) + ", caught " + rec!.count + (rec!.count === 1 ? " time" : " times") : "Look for this shape");
  for (let k = 1; k <= 3; k++) {
    const x = 446 + (k - 1) * 137, got = won >= k;
    card(x, 344, 132, 56);
    ctx.beginPath(); ctx.arc(x + 25, 372, 13, 0, Math.PI * 2); ctx.fillStyle = got ? MEDAL_COLORS[k]! : C.well; ctx.fill(); ctx.strokeStyle = got ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.3)"; ctx.lineWidth = 2; ctx.stroke();
    label(MEDAL_NAMES[k]!, x + 47, 362, 14, got ? C.white : C.dim); label(k === 1 ? "any size" : fmtKg(medalKg(sp, k)), x + 47, 382, 13, got ? C.soft : C.dim, "left", 80);
  }
}

let wear: Look | null = null;              // the rare colour it is shown in
/** Under the fish: its usual colours, then each rare one. Tap one you have landed to see it. */
function drawLooks(sp: Species, have: Look[]): void {
  ([null, ...LOOKS] as (Look | null)[]).forEach((l, i) => {
    const x = 87 + i * 67.5, y = 336, got = !l || have.includes(l);
    box(x, y, 64, 57, wear === l ? "rgba(6,26,46,0.85)" : "rgba(6,26,46,0.55)", 11, wear === l ? C.gold : "rgba(255,255,255,0.18)", wear === l ? 2 : 1);
    creature(sp, x + 32, y + 22, 52, 32, { shape: !got, look: got ? l : null, halo: 0 });
    label(!l ? "Usual" : got ? RARE[l].name : "? ? ?", x + 32, y + 47, 10.5, !got ? C.dim : l ? RARE[l].color : C.white, "center", 60);
    if (got) tappable("look-" + (l ?? "usual"), x, y, 64, 57, () => { wear = l; });
  });
}

const GOAL_ICONS: Record<PlaceGoalId, IconName> = { find: "book", many: "haul", gold: "star", rare: "lure", score: "coin", giant: "trophy" };

/** The six long goals of one place, a page for each. */
function drawGoals(): void {
  const loc = LOCATIONS[pager(LOCATIONS.length)]!, goals = placeGoals(loc), won = goals.filter((g) => g.done).length, rod = ROD_COSMETICS.find((c) => c.achievementId === "master_" + loc)!;
  label(PLACE[loc], 82, 142, 18, C.gold); label(won + " of 6 done", 850, 142, 14, C.soft, "right");
  goals.forEach((g, i) => {
    const x = 80 + (i % 2) * 390, y = 160 + Math.floor(i / 2) * 60;
    card(x, y, 382, 54);
    icon(g.done ? "check" : GOAL_ICONS[g.id], x + 26, y + 27, 24, g.done ? C.green : C.sky);
    label(g.text, x + 50, y + 18, 15, g.done ? C.green : C.white, "left", 230);
    if (!g.done) { meter(x + 50, y + 34, 190, 9, g.have / g.need, C.gold); label(g.have + " / " + g.need, x + 250, y + 39, 12, C.dim); }
    else label("Done", x + 50, y + 38, 12, C.dim);
    if (!g.done) row([sign("coin", 17), word("+" + PLACE_GOAL_COINS[loc], 14, C.coin)], x + 370, y + 18, "right", 5);
  });
  const all = won === 6;
  box(80, 344, 772, 58, all ? "rgba(255,215,94,0.16)" : "rgba(255,255,255,0.05)", 16, all ? C.gold : "rgba(255,255,255,0.15)", 1.5);
  picture("rod_" + rod.id, 166, 373, 140, 40);
  label(all ? "ALL SIX DONE" : "FINISH ALL SIX TO WIN", 252, 360, 12, C.gold);
  label("The " + rod.name + " rod, and twice as many rare colors here", 252, 382, 16, C.white, "left", 590);
}

function drawFish(): void {
  if (open) { drawOne(open); return; }
  const page = pager(pageCount(BY_VALUE.length, 12));
  pageOf(BY_VALUE, page, 12).forEach((sp, q) => {
    const x = 80 + (q % 6) * 130, y = 128 + Math.floor(q / 6) * 140, n = caught(sp);
    if (n) card(x, y, 122, 132); else box(x, y, 122, 132, "rgba(255,255,255,0.04)", 16, "rgba(255,255,255,0.08)");
    creature(sp, x + 61, y + (sp.junk ? 48 : 40), 96, 54, { shape: !n, phase: state.time * 2 + q });
    const low = sp.junk ? 94 : 80;
    label(n ? sp.name : "? ? ?", x + 61, y + low, 12.5, n ? C.white : C.dim, "center", 112);
    if (n) row([word("x" + n, 12.5, C.gold), word(fmtKg(state.stats.species[sp.id]!.heaviest), 12.5, C.dim)], x + 61, y + low + 18, "center");
    if (!sp.junk) { drawMedals(sp, x, y + 117); tappable("fish-" + sp.id, x, y, 122, 132, () => { open = sp; wear = null; }); }
  });
}

/** The three sizes of a fish: those won, and the weight that wins the next. */
function drawMedals(sp: Species, x: number, y: number): void {
  const won = medal(sp, state.stats.species[sp.id]), next = won > 0 && won < 3, left = next ? x + 18 : x + 43;
  for (let m = 1; m <= 3; m++) {
    ctx.beginPath(); ctx.arc(left + (m - 1) * 18, y, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = won >= m ? MEDAL_COLORS[m]! : C.well; ctx.fill();
    ctx.strokeStyle = won >= m ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.22)"; ctx.lineWidth = 1.5; ctx.stroke();
  }
  if (next) label(fmtKg(medalKg(sp, won + 1)), x + 114, y, 11, MEDAL_COLORS[won + 1]!, "right", 46);
}

/* Everything you have landed, drifting about without ever overlapping. */
function drawTank(): void {
  const list = BY_VALUE.filter(caught), x = 80, y = 128, w = 772, h = 272;
  ctx.save(); roundRect(x, y, w, h, 16); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "#5fc6e8"); g.addColorStop(0.6, "#1d78a8"); g.addColorStop(1, "#134f78");
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#d4bb86"; ctx.fillRect(x, y + h - 30, w, 30);
  for (const [px, tall] of [[90, 60], [360, 64], [610, 84], [700, 54]] as const) {
    for (let i = 0; i < 3; i++) {
      const bx = x + px + i * 13, top = y + h - 24 - tall + i * 14, sway = Math.sin(state.time * 1.1 + px + i) * 5;
      ctx.fillStyle = i % 2 ? "#2f9a6a" : "#247a5a";
      ctx.beginPath(); ctx.moveTo(bx, y + h - 22); ctx.quadraticCurveTo(bx, top + 20, bx + 5 + sway, top);
      ctx.quadraticCurveTo(bx + 11, top + 20, bx + 11, y + h - 22); ctx.fill();
    }
  }
  if (!list.length) {
    label("Nothing swims here yet", x + w / 2, y + 116, 20, C.white, "center");
    label("Land a fish and it moves in.", x + w / 2, y + 144, 15, C.soft, "center", 0, 600);
  }
  const onSand = (sp: Species): boolean => sp.shape === "crab" || !!sp.junk;
  const size = (sp: Species): number => Math.min(130, Math.max(54, sp.length * 0.75));
  const swimmers = list.filter((sp) => !onSand(sp)), sand = list.filter(onSand);
  swimmers.forEach((sp, i) => {
    const s = swimmer(i, swimmers.length, state.time, w, h - 50);
    creature(sp, x + s.x, y + 4 + s.y, Math.min(size(sp), s.w), Math.min(size(sp) * 0.8, s.h), { dir: s.dir, phase: state.time * 2 + i });
  });
  // On the sand each has its own patch: crabs wander in theirs, junk lies still.
  sand.forEach((sp, i) => {
    const patch = w / sand.length, wide = Math.min(size(sp), patch - 8, 60), t = state.time * 0.2 + i * 2.4;
    const roam = sp.junk ? 0 : Math.sin(t) * Math.min(120, (patch - wide - 8) / 2);
    creature(sp, x + patch * (i + 0.5) + roam, y + h - 22, wide, 40, { dir: Math.cos(t) >= 0 ? 1 : -1, phase: state.time * 2 + i });
  });
  ctx.restore();
}

/* -------------------------------- AWARDS --------------------------------- */

const PER_PAGE = 8;

const PLACE = { dock: "THE DOCK", reef: "THE REEF", channel: "THE DEEP CHANNEL", ice: "THE FROZEN LAKE" } as const;

/** The giants: dark shapes until landed. */
function drawGiants(): void {
  BOSSES.forEach((b, i) => {
    const x = 80 + i * 195, y = 128, kg = state.trophies[b.id];
    if (kg) card(x, y, 187, 218); else box(x, y, 187, 218, "rgba(255,255,255,0.04)", 16, "rgba(255,255,255,0.08)");
    label(PLACE[b.location], x + 93, y + 20, 13, kg ? C.gold : C.dim, "center", 171);
    creature(b, x + 93, y + 90, 171, 100, { shape: !kg, phase: state.time * 2 + i * 2 });
    label(kg ? b.name : "? ? ?", x + 93, y + 164, 17, kg ? C.white : C.dim, "center", 171);
    if (kg) row([sign("trophy", 18, C.gold), word(fmtKg(kg), 16, C.gold)], x + 93, y + 192, "center", 6);
    else label("Not landed yet", x + 93, y + 192, 13, C.dim, "center");
  });
}

function drawAwards(): void {
  const pages = pageCount(ACHIEVEMENTS.length, PER_PAGE), page = pager(pages + 2) - 1;   // the giants come first, your records last
  if (page < 0) drawGiants();
  else if (page === pages) drawRecords();
  else pageOf(ACHIEVEMENTS, page, PER_PAGE).forEach((a, q) => {
    const x = 80 + (q % 2) * 390, y = 128 + Math.floor(q / 2) * 56, won = !!state.achieved[a.id];
    card(x, y, 382, 50);
    icon(won ? "trophy" : "lock", x + 24, y + 25, won ? 24 : 20, won ? C.gold : C.dim);
    label(a.name, x + 48, y + 17, 14.5, won ? C.white : C.soft); label(a.desc, x + 48, y + 35, 12, C.dim, "left", won ? 280 : 236, 600);
    if (won) { icon("check", x + 356, y + 25, 22, C.green); return; }
    const [have, need] = a.goal?.(state.stats) ?? [0, 1];
    meter(x + 294, y + 21, 74, 9, Math.min(1, have / need), C.gold);
  });
  drawRodColours();
}

function drawRecords(): void {
  const s = state.stats, of = (name: string, v: string): string => name ? name + ", " + v : v;
  const cells: [string, string][] = [
    ["HEAVIEST", s.heaviest > 0 ? of(s.heaviestName, fmtKg(s.heaviest)) : "-"],
    ["BEST CATCH", s.bestCatchPoints > 0 ? of(s.bestCatchName, s.bestCatchPoints + " pts") : "-"],
    ["LONGEST FIGHT", s.longestFight > 0 ? of(s.longestFightName, s.longestFight.toFixed(1) + " s") : "-"],
    ["FASTEST CLEAN CATCH", s.fastestClean > 0 ? of(s.fastestCleanName, s.fastestClean.toFixed(1) + " s") : "-"],
    ["BEST ROUND", String(s.bestRound)], ["BEST COMBO", "x" + (s.bestCombo || 1)], ["TOTAL WEIGHT", fmtKg(s.totalKg)],
    ["CAUGHT", String(s.catches)], ["GOT AWAY", String(s.lost)], ["ROUNDS", String(s.rounds)],
    ["JUNK", String(s.junk)], ["THIS VISIT", state.session.catches + " caught, " + state.session.points + " pts"]
  ];
  cells.forEach(([name, v], q) => {
    const x = 80 + (q % 3) * 260, y = 128 + Math.floor(q / 3) * 56;
    card(x, y, 252, 50); label(name, x + 14, y + 16, 11, C.dim); label(v, x + 14, y + 34, 15, C.white, "left", 224);
  });
}

function drawRodColours(): void {
  card(80, 356, 772, 48);
  label("ROD COLOR", 94, 380, 13, C.dim);
  ROD_COSMETICS.forEach((c, i) => {
    const x = 206 + i * 50, open = !c.achievementId || !!state.achieved[c.achievementId];
    ctx.save(); if (!open) ctx.globalAlpha = 0.5;
    box(x - 16, 364, 32, 32, c.rodColor, 16, "rgba(255,255,255,0.35)");
    ctx.restore();
    if (state.rodCosmetic === c.id) { ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, 380, 20, 0, Math.PI * 2); ctx.stroke(); }
    if (open) tappable("rod-" + c.id, x - 22, 358, 44, 44, () => { state.rodCosmetic = c.id; persist(); }, false, 22);
    else icon("lock", x, 380, 15);
  });
  const now = ROD_COSMETICS.find((c) => c.id === state.rodCosmetic);
  if (now) label(now.name, 842, 380, 13, C.gold, "right", 100);
}

/* --------------------------------- HELP ---------------------------------- */

const STEPS: readonly [string, string, IconName | null][] = [
  ["CAST", "Hold, then let go. Further out means bigger fish.", "hook"],
  ["HUNT", "Keep the bait moving with the arrows. Every fish has its own depth.", "lure"],
  ["JIG", "Tap JIG to pull fish closer. Too much scares them off.", "chum"],
  ["FIGHT", "Tap to strike. Hold and let go to keep the mark on the fish. If it runs, swipe back.", null]
];
const TIERS: readonly Tier[] = ["Easy", "Fair", "Tricky", "Tough", "Brutal", "Monstrous", "Abyssal"];

function drawHelp(): void {
  const page = pager(2 + pageCount(FEAT_CARDS.length, 9));
  if (page) { if (page === 1) drawTricks(); else drawFeats(page - 2); return; }
  if (!roundOn()) button("guide", 355, 372, 222, 36, [sign("play", 18, C.gold), word("Play the guide again", 14)], replayGuide);
  STEPS.forEach(([name, body, i], q) => {
    const x = 80 + q * 195;
    card(x, 132, 187, 206);
    if (i) icon(i, x + 93, 178, 50, C.sky);
    else creature(SPECIES.find((s) => s.id === "trout")!, x + 93, 178, 92, 46, { phase: state.time * 5 });
    box(x + 14, 224, 24, 24, C.gold, 12); label(String(q + 1), x + 26, 236, 14, C.ink, "center");
    label(name, x + 46, 236, 18);
    paragraph(body, x + 14, 266, 13.5, C.soft, 163);
  });
  row([word("Easy to hard:", 14, C.dim), ...TIERS.map((t) => word(t, 15, tierColor(t)))], 466, 356, "center", 18);
}

function drawFeats(page: number): void {
  pageOf(FEAT_CARDS, page, 9).forEach((id, q) => {
    const s = speciesById(id)! as Species, t = trickOf(s)!, giant = isBoss(s), x = 80 + (q % 3) * 260, y = 126 + Math.floor(q / 3) * 88;
    card(x, y, 252, 81);
    creature(s, x + 48, y + 41, 82, 54, { phase: state.time * 4 + q });
    label(s.name, x + 96, y + 18, 13, giant ? C.gold : C.dim, "left", 148); label(t.does, x + 96, y + 40, 15, C.white, "left", 148); label(t.answer, x + 96, y + 62, 14, C.green, "left", 148);
  });
}

function drawTricks(): void {
  TRICK_CARDS.forEach(({ id, title, answer, who }, q) => {
    const x = 80 + (q % 3) * 260, y = 130 + Math.floor(q / 3) * 116;
    card(x, y, 252, 108);
    creature(SPECIES.find((s) => s.id === id)!, x + 50, y + 54, 78, 66, { phase: state.time * 4 + q, puff: 1 });
    label(title, x + 98, y + 25, 16, C.gold, "left", 146); label(answer, x + 98, y + 54, 15, C.white, "left", 146); label(who, x + 98, y + 82, 13, C.dim, "left", 146, 600);
  });
  row([word("Extra coins:", 14, C.dim), word("sunken chests, the wanted fish, the daily goal and the giants", 14, C.coin)], 466, 384, "center", 10);
}
