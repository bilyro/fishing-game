import { ctx } from "./render-scene";
import { C, ui, at, cover, box, panel, card, icon, label, lakeLabel, row, pill, word, sign, button, goButton, tappable, creature, picture } from "./ui";
import type { Bit } from "./ui";
import type { IconName } from "./ui-icons";
import { SPECIES, TITLE_ENTER_DURATION, COIN_FLY_DURATION, fmtKg } from "./config";
import { state, setPhase, openLog, nextLocation, HUD_SCALE_STEPS } from "./state";
import { startRound, resumeRound, quitRound } from "./update";
import { leaveTreasure, openChest } from "./bonus";
import { persist, storageOK } from "./storage";
import { clamp, lerp } from "./util";
import type { CatchRecord, HudScale, Location } from "./types";

/* ------------------------ TITLE, ROUND OVER, PAUSE, OPTIONS ---------------
   Menus are laid out on a 932 x 430 sheet, the size they were designed at,
   whose middle is kept in the middle of the screen.                        */

export function onSheet(draw: () => void): void { at((ui.W - 932) / 2, (ui.H - 430) / 2, draw); }

export const coinPill = (coins = state.coins): void => { pill([sign("coin", 23), word(String(coins), 18)], ui.W - 12, 14, 36, "right"); };

/** The dimmed lake, a way back, a title and the panel shared by the shop, logbook and options. */
export function sheetFrame(title: string, back: () => void, badge: Bit[]): void {
  cover();
  onSheet(() => {
    button("back", 62, 14, 44, 36, [sign("left", 22)], back);
    label(title, 120, 32, 25);
    pill(badge, 870, 14, 36, "right");
    panel(62, 64, 808, 352);
  });
}

export function tabs<T extends string>(list: readonly [T, string][], on: T, pick: (t: T) => void): void {
  list.forEach(([id, name], i) => {
    const x = 80 + i * 126;
    if (id === on) card(x, 78, 118, 38, true); else box(x, 78, 118, 38, C.button, 16, "rgba(255,255,255,0.2)");
    label(name, x + 59, 97, 15, id === on ? C.gold : C.white, "center");
    tappable("tab-" + id, x, 78, 118, 38, () => pick(id));
  });
}

/* --------------------------------- TITLE --------------------------------- */

export const PLACE_NAMES: Record<Location, string> = { dock: "The Dock", reef: "The Reef", channel: "Deep Channel" };
const TIMES = { auto: ["clock", "Changing"], day: ["sun", "Day"], night: ["moon", "Night"] } as const;
const NEXT_TIME = { auto: "day", day: "night", night: "auto" } as const;

/** A button with a small caption over its value. */
function choice(id: string, x: number, y: number, i: IconName, c: string, caption: string, value: string, act: () => void): void {
  button(id, x, y, 146, 56, [], act);
  icon(i, x + 28, y + 28, 25, c);
  label(caption, x + 50, y + 18, 11, C.dim);
  label(value, x + 50, y + 36, 16, C.white, "left", 88);
}

export function drawTitle(): void {
  if (state.phase !== "ready") return;
  const e = clamp(state.titleEnterT / TITLE_ENTER_DURATION, 0, 1), enter = e * e * (3 - 2 * e);
  ctx.save(); ctx.globalAlpha = enter;
  at((ui.W - 932) / 2, (ui.H - 430) / 2 - (1 - enter) * 16, () => {
    const x = 521;
    ctx.save(); ctx.shadowColor = "rgba(4, 16, 30, 0.5)"; ctx.shadowBlur = 14 * ui.scale; ctx.shadowOffsetY = 4 * ui.scale;
    label("Dockside", x + 150, 84, 72, C.white, "center");
    ctx.restore();
    goButton("play", x, 136, 300, 70, [sign("play", 32, C.ink), word("PLAY", 32, C.ink)], startRound);
    choice("place", x, 222, "pin", C.white, "PLACE", PLACE_NAMES[state.location], () => { state.location = nextLocation(); });
    const [i, name] = TIMES[state.fishingMode];
    choice("time", x + 154, 222, i, C.gold, "TIME", name, () => { state.fishingMode = NEXT_TIME[state.fishingMode]; });
    ([["shop", "bag", "SHOP", () => setPhase("shop")],
      ["logbook", "book", "LOGBOOK", () => openLog("creatures")],
      ["options", "cog", "OPTIONS", () => { state.settingsOpen = true; }]] as const).forEach(([id, ic, name, act], q) => {
      const bx = x + q * 102;
      button(id, bx, 294, 96, 62, [], act);
      icon(ic, bx + 48, 316, 25); label(name, bx + 48, 341, 12.5, C.white, "center");
    });
    if (state.best > 0) lakeLabel("BEST " + state.best, x + 150, 382, 16, C.coin);
  });
  coinPill();
  ctx.restore();
}

/* ------------------------------- ROUND OVER ------------------------------ */

export function bestLandedCatch(): CatchRecord | null {
  let best: CatchRecord | null = null;
  for (const c of state.round.catches) if (c.landed && (!best || c.points > best.points)) best = c;
  return best;
}

/** Ignores the taps of a fight that ran into the end of the round. */
const settled = (act: () => void) => (): void => { if (state.coinFlyT > 0.6) act(); };

export function drawRoundOver(): void {
  if (state.phase !== "over") return;
  cover();
  const best = bestLandedCatch(), e = clamp(state.coinFlyT / COIN_FLY_DURATION, 0, 1), paid = Math.round(lerp(0, state.earned, e * e * (3 - 2 * e)));
  coinPill(state.coins - state.earned + paid);
  onSheet(() => {
    panel(186, 30, 560, 370);
    label("TIME'S UP", 466, 60, 24, C.white, "center");
    label(String(state.round.score), 466, state.newRecord ? 106 : 118, 62, C.gold, "center");
    if (state.newRecord) pill([word("NEW RECORD", 13, C.ink)], 466, 142, 26, "center", 14, C.gold);
    const cell = (i: number, name: string, bits: Bit[]): void => {
      const x = 210 + i * 174;
      card(x, 178, 164, 58); label(name, x + 82, 195, 11.5, C.dim, "center"); row(bits, x + 82, 217, "center", 5);
    };
    cell(0, "CAUGHT", [word(String(state.round.catches.filter((c) => c.landed).length), 20)]);
    cell(1, state.round.bonus ? "COINS, WITH " + state.round.bonus + " BONUS" : "COINS", [sign("coin", 20), word("+" + paid, 20, C.coin)]);
    cell(2, "ALL-TIME BEST", [word(String(state.best), 20)]);
    card(210, 246, 512, 68);
    const sp = best && SPECIES.find((s) => s.id === best.speciesId);
    if (best && sp) {
      creature(sp, 292, 280, 120, 54, { phase: state.time * 4 });
      label("BEST CATCH", 372, 268, 11.5, C.dim); label(sp.name, 372, 289, 18, C.white, "left", 210);
      label(fmtKg(best.kg ?? 0), 702, 280, 18, C.gold, "right");
    } else label("Nothing landed this time", 466, 280, 17, C.dim, "center");
    button("home", 210, 330, 160, 54, [sign("home", 22), word("HOME", 16)], settled(() => setPhase("ready")));
    button("shop", 380, 330, 130, 54, [sign("bag", 22), word("SHOP", 16)], settled(() => setPhase("shop")));
    goButton("again", 520, 330, 202, 54, [sign("play", 24, C.ink), word("AGAIN", 22, C.ink)], settled(startRound));
  });
}

/* -------------------------------- TREASURE ------------------------------- */

export function drawTreasure(): void {
  const t = state.treasure;
  if (state.phase !== "treasure" || !t) return;
  cover();
  onSheet(() => {
    const picked = t.pick !== null;
    panel(196, 40, 540, 350);
    label(picked ? "YOU FOUND " + t.prizes[t.pick!] + " COINS!" : "TREASURE!", 466, 78, 28, C.gold, "center");
    label(picked ? "The others are open too, so you can look." : "Pick one chest. It is free.", 466, 108, 15, C.soft, "center", 0, 600);
    t.prizes.forEach((prize, i) => {
      const x = 216 + i * 170, mine = t.pick === i, open = picked && (mine || t.t > 0.6);
      ctx.save(); if (picked && !mine) ctx.globalAlpha *= 0.6;
      card(x, 130, 160, 170, mine);
      if (mine) goldGlow(x + 80, 206);
      picture(open ? "chest_open" : "chest", x + 80, 204 + (picked ? 0 : Math.sin(state.time * 3 + i) * 3), 124, 104);
      if (open) row([sign("coin", 22), word(String(prize), 20, C.coin)], x + 80, 280, "center", 5);
      else if (!picked) label("OPEN", x + 80, 280, 15, C.white, "center");
      ctx.restore();
      // A finger still tapping JIG must not choose a chest.
      if (!picked) tappable("chest-" + i, x, 130, 160, 170, () => { if (t.t > 0.5) openChest(i); }, i === 1);
    });
    if (picked) goButton("on", 330, 316, 272, 56, [sign("play", 24, C.ink), word("KEEP FISHING", 22, C.ink)], () => { if (t.t > 0.4) leaveTreasure(); });
    else label("The clock is stopped. Take your time.", 466, 344, 14, C.dim, "center", 0, 600);
  });
}

function goldGlow(x: number, y: number): void {
  const g = ctx.createRadialGradient(x, y, 8, x, y, 78);
  g.addColorStop(0, "rgba(255, 220, 100, 0.75)"); g.addColorStop(1, "rgba(255, 220, 100, 0)");
  ctx.fillStyle = g; ctx.fillRect(x - 78, y - 74, 156, 150);
}

/* --------------------------------- PAUSE --------------------------------- */

export function drawPause(): void {
  if (state.phase !== "paused") return;
  cover();
  onSheet(() => {
    panel(306, 44, 320, 342);
    label("PAUSED", 466, 80, 30, C.white, "center");
    goButton("resume", 330, 112, 272, 58, [sign("play", 24, C.ink), word("KEEP FISHING", 22, C.ink)], resumeRound);
    button("howto", 330, 182, 272, 52, [sign("question", 22), word("HOW TO PLAY", 16)], () => openLog("howto"));
    button("options", 330, 244, 272, 52, [sign("cog", 22), word("OPTIONS", 16)], () => { state.settingsOpen = true; });
    button("end", 330, 306, 272, 52, [sign("home", 22), word("END ROUND", 16)], quitRound);
  });
}

/* -------------------------------- OPTIONS -------------------------------- */

const SIZE_NAMES: Record<HudScale, string> = { 0.85: "Small", 1: "Normal", 1.2: "Large" };

export function drawOptions(): void {
  if (!state.settingsOpen) return;
  const s = state.settings;
  sheetFrame("OPTIONS", () => { state.settingsOpen = false; },
    storageOK ? [sign("check", 18, C.green), word("Saved", 14, C.dim)] : [word("Can't save here", 14, C.red)]);
  onSheet(() => {
    const line = (i: number, name: string, about: string): number => {
      const y = 82 + i * 82;
      card(80, y, 772, 72); label(name, 100, y + 25, 18); label(about, 100, y + 48, 13, C.dim, "left", 0, 600);
      return y;
    };
    const toggle = (i: number, id: string, name: string, about: string, on: boolean, flip: () => void): void => {
      const y = line(i, name, about);
      box(766, y + 18, 66, 36, on ? "#5fd36a" : C.faint, 18);
      box(on ? 800 : 770, y + 22, 28, 28, C.white, 14);
      tappable(id, 80, y, 772, 72, () => { flip(); persist(); });
    };
    toggle(0, "music", "Music", "Sound effects still play when this is off", !s.muteMusic, () => { s.muteMusic = !s.muteMusic; });
    const y = line(1, "Text size", "Score, timer and hints");
    HUD_SCALE_STEPS.forEach((k, i) => {
      const x = 574 + i * 88, on = s.hudScale === k;
      if (on) card(x, y + 17, 82, 38, true); else box(x, y + 17, 82, 38, C.card, 14);
      label(SIZE_NAMES[k], x + 41, y + 36, 14, on ? C.gold : C.white, "center");
      tappable("size-" + i, x, y + 17, 82, 38, () => { s.hudScale = k; persist(); });
    });
    toggle(2, "camera", "Calmer camera", "Less shaking when a big fish pulls", s.reduceShake, () => { s.reduceShake = !s.reduceShake; });
    toggle(3, "colours", "Colour-blind colours", "Easier to tell apart", s.colorblind, () => { s.colorblind = !s.colorblind; });
  });
}
