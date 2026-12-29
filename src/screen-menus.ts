import { ctx } from "./render-scene";
import { C, ui, at, cover, box, panel, card, icon, label, lakeLabel, row, pill, word, sign, button, goButton, tappable, creature, picture } from "./ui";
import type { Bit } from "./ui";
import type { IconName } from "./ui-icons";
import { BAITS, speciesById, DAILY_REWARD, TITLE_ENTER_DURATION, fmtKg } from "./config";
import { state, setPhase, openLog, nextLocation, HUD_SCALE_STEPS } from "./state";
import { goTo, startRound, resumeRound, quitRound } from "./update";
import { canUpgrade, currentBait } from "./gear";
import { dailyNow } from "./daily";
import { goalList } from "./render-hud";
import { leaveTreasure, openChest } from "./bonus";
import { persist, storageOK } from "./storage";
import { audio } from "./audio";
import { clamp, lerp } from "./util";
import type { Rect } from "./ui-layout";
import type { HudScale, Location } from "./types";

/* ------------------------ TITLE, ROUND OVER, PAUSE, OPTIONS ---------------
   Menus are laid out on a 932 x 430 sheet, the size they were designed at,
   whose middle is kept in the middle of the screen.                        */

export function onSheet(draw: () => void): void { at((ui.W - 932) / 2, (ui.H - 430) / 2, draw); }

export const coinPill = (coins = state.coins): Rect => pill([sign("coin", 23), word(String(coins), 18)], ui.W - 12, 14, 36, "right");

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

export function tabs<T extends string>(list: readonly [T, string][], on: T, pick: (t: T) => void, step = 126): void {
  list.forEach(([id, name], i) => {
    const x = 80 + i * step, w = step - 8;
    if (id === on) card(x, 78, w, 38, true); else box(x, 78, w, 38, C.button, 16, "rgba(255,255,255,0.2)");
    label(name, x + w / 2, 97, 15, id === on ? C.gold : C.white, "center");
    tappable("tab-" + id, x, 78, w, 38, () => pick(id));
  });
}

/* --------------------------------- TITLE --------------------------------- */

export const PLACE_NAMES: Record<Location, string> = { dock: "The Dock", reef: "The Reef", channel: "Deep Channel", ice: "Frozen Lake" };
/** The title's buttons have less room. */
const SHORT: Record<Location, string> = { dock: "The Dock", reef: "The Reef", channel: "Channel", ice: "Ice Lake" };
const TIMES = { auto: ["clock", "Changing"], day: ["sun", "Day"], night: ["moon", "Night"] } as const;
const NEXT_TIME = { auto: "day", day: "night", night: "auto" } as const;

/** A button with a small caption over its value. Without an icon it shows the bait. */
function choice(id: string, x: number, y: number, i: IconName | null, c: string, caption: string, value: string, act: () => void): void {
  button(id, x, y, 120, 56, [], act);
  if (i) icon(i, x + 23, y + 28, 24, c); else picture(currentBait().picture, x + 23, y + 28, 30, 42);
  label(caption, x + 43, y + 17, 13, C.dim);
  label(value, x + 43, y + 37, 16, C.white, "left", 72);
}

export function drawTitle(): void {
  if (state.phase !== "ready") return;
  const e = clamp(state.titleEnterT / TITLE_ENTER_DURATION, 0, 1), enter = e * e * (3 - 2 * e);
  ctx.save(); ctx.globalAlpha = enter;
  at((ui.W - 932) / 2, (ui.H - 430) / 2 - (1 - enter) * 16, () => {
    const x = 485;
    ctx.save(); ctx.shadowColor = "rgba(4, 16, 30, 0.85)"; ctx.shadowBlur = 20 * ui.scale; ctx.shadowOffsetY = 4 * ui.scale;
    label("Dockside", x + 186, 84, 72, C.white, "center");
    ctx.restore();
    goButton("play", x, 136, 372, 70, [sign("play", 32, C.ink), word("PLAY", 32, C.ink)], startRound);
    choice("place", x, 222, "pin", C.white, "PLACE", SHORT[state.location], () => goTo(nextLocation()));
    const [i, name] = TIMES[state.fishingMode];
    choice("bait", x + 252, 222, null, C.white, "BAIT", currentBait().name.split(" ").pop()!, () => { const i = BAITS.findIndex((b) => b.id === state.baitId); state.baitId = BAITS[(i + 1) % BAITS.length]!.id; });
    choice("time", x + 126, 222, i, C.gold, "TIME", name, () => { state.fishingMode = NEXT_TIME[state.fishingMode]; });
    ([["shop", "bag", "SHOP", () => setPhase("shop")],
      ["logbook", "book", "LOGBOOK", () => openLog("creatures")],
      ["options", "cog", "OPTIONS", () => { state.settingsOpen = true; }]] as const).forEach(([id, ic, name, act], q) => {
      const bx = x + q * 126;
      button(id, bx, 294, 120, 62, [], act);
      icon(ic, bx + 60, 313, 25); label(name, bx + 60, 341, 13, C.white, "center");
      if (id === "shop" && canUpgrade()) { box(bx + 101, 288, 26, 26, C.gold, 13, "#10293d", 3); label("!", bx + 114, 301, 17, C.ink, "center"); }
    });
    drawDaily(x, 364);
  });
  const coins = coinPill();
  if (state.best > 0) pill([word("BEST", 12, C.dim), word(String(state.best), 17, C.coin)], coins.x - 8, 14, 36, "right");
  ctx.restore();
}

/** The goal of the day: what, how far, and what it pays. */
function drawDaily(x: number, y: number): void {
  const d = dailyNow();
  if (d.done) box(x, y, 372, 52, C.panel, 16, C.green, 1.5); else box(x, y, 372, 52, C.panel, 16, "rgba(255,255,255,0.2)");
  icon(d.done ? "check" : "ring", x + 28, y + 26, 25, d.done ? C.green : C.gold);
  label(d.done ? "DAILY GOAL DONE" : "DAILY GOAL", x + 50, y + 16, 11, d.done ? C.green : C.dim);
  label(d.done ? "New goal tomorrow" : d.goal.text, x + 50, y + 35, 15, C.white, "left", 256);
  if (d.done) return;
  row([sign("coin", 18), word("+" + DAILY_REWARD, 15, C.coin)], x + 358, d.goal.target > 1 ? y + 17 : y + 26, "right", 5);
  if (d.goal.target > 1) label(d.got + " / " + d.goal.target, x + 358, y + 37, 12, C.soft, "right");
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
  // On a narrower screen the menu moves over, so the goals fit beside it.
  const right = Math.min(904, (932 + ui.W) / 2 - 12), aside = state.guide || right > 890 ? 0 : 72;
  at(-aside, 0, () => onSheet(() => {
    panel(306, 44, 320, 342);
    label("PAUSED", 466, 80, 30, C.white, "center");
    goButton("resume", 330, 112, 272, 58, [sign("play", 24, C.ink), word("KEEP FISHING", 22, C.ink)], resumeRound);
    button("howto", 330, 182, 272, 52, [sign("question", 22), word("HOW TO PLAY", 16)], () => openLog("howto"));
    button("options", 330, 244, 272, 52, [sign("cog", 22), word("OPTIONS", 16)], () => { state.settingsOpen = true; });
    button("end", 330, 306, 272, 52, [sign("home", 22), word("END ROUND", 16)], quitRound);
    if (!state.guide) goalList(right + aside, 112, 1);     // the round's goals, beside the menu
  }));
}

/* -------------------------------- OPTIONS -------------------------------- */

const SIZE_NAMES: Record<HudScale, string> = { 0.85: "Small", 1: "Normal", 1.2: "Large" };

export function drawOptions(): void {
  if (!state.settingsOpen) return;
  const s = state.settings;
  sheetFrame("OPTIONS", () => { state.settingsOpen = false; },
    storageOK ? [sign("check", 18, C.green), word("Saved", 14, C.dim)] : [word("Can't save here", 14, C.red)]);
  // Two columns of three: sound and touch on the left, what you see on the right.
  onSheet(() => {
    const at2 = (col: number, i: number, name: string, about: string, nameY: number): [number, number] => {
      const x = 80 + col * 390, y = 80 + i * 110;
      card(x, y, 382, 104); label(name, x + 18, y + nameY, 18); label(about, x + 18, y + nameY + 22, 13, C.dim, "left", 270, 600);
      return [x, y];
    };
    const toggle = (col: number, i: number, id: string, name: string, about: string, on: boolean, flip: () => void): void => {
      const [x, y] = at2(col, i, name, about, 41);
      box(x + 298, y + 34, 66, 36, on ? "#5fd36a" : C.faint, 18);
      box(x + (on ? 332 : 302), y + 38, 28, 28, C.white, 14);
      tappable(id, x, y, 382, 104, () => { flip(); persist(); });
    };
    toggle(0, 0, "sound", "Sound", "Everything you hear", !audio.muted, () => { audio.muted = !audio.muted; });
    toggle(0, 1, "music", "Music", "Effects still play when this is off", !s.muteMusic, () => { s.muteMusic = !s.muteMusic; });
    toggle(0, 2, "vibration", "Vibration", "Buzz on bites and catches", !s.noVibration, () => { s.noVibration = !s.noVibration; });
    const [sx, sy] = at2(1, 0, "Text size", "Score, timer and hints", 22);
    HUD_SCALE_STEPS.forEach((k, i) => {
      const x = sx + 18 + i * 117, y = sy + 54, on = s.hudScale === k;
      if (on) card(x, y, 112, 44, true); else box(x, y, 112, 44, C.card, 14);
      label(SIZE_NAMES[k], x + 56, y + 22, 14, on ? C.gold : C.white, "center");
      tappable("size-" + i, x, y, 112, 44, () => { s.hudScale = k; persist(); });
    });
    toggle(1, 1, "camera", "Calmer camera", "Less shaking when a fish pulls", s.reduceShake, () => { s.reduceShake = !s.reduceShake; });
    toggle(1, 2, "colours", "Color-blind colors", "Easier to tell apart", s.colorblind, () => { s.colorblind = !s.colorblind; });
  });
}
