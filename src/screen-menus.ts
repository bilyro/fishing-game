import { ctx } from "./render-scene";
import { C, ui, at, cover, box, panel, card, icon, label, lakeLabel, row, pill, word, sign, button, goButton, tappable, creature, picture } from "./ui";
import { pictureOf } from "./three/sprites";
import type { Bit } from "./ui";
import type { IconName } from "./ui-icons";
import { BAITS, speciesById, DAILY_REWARD, TITLE_ENTER_DURATION, TREASURE_SHOW, fmtKg } from "./config";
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

/** The chest with its foot at (x, y), `wide` across. `k` 0 to 1 is how far its lid is up; null is shut. */
function chestAt(k: number | null, x: number, y: number, wide: number): void {
  const id = k === null ? "chest" : "chest_open", a = pictureOf(id), n = 7;
  picture(id, x + a.x * wide, y - a.y * wide, a.w / a.ppl * wide, a.h / a.ppl * wide, k === null ? 0 : Math.min(n - 1, Math.floor(k * n)));
}

export function drawTreasure(): void {
  const t = state.treasure;
  if (state.phase !== "treasure" || !t) return;
  cover();
  onSheet(() => {
    const picked = t.pick !== null, { lid, coins, others } = TREASURE_SHOW, shown = picked && t.t > coins;
    const lidOf = (from: number): number | null => t.t < from ? null : clamp((t.t - from) / 0.34, 0, 1);
    panel(196, 40, 540, 350);
    label(shown ? "YOU FOUND " + t.prizes[t.pick!] + " COINS!" : "TREASURE!", 466, 78, 28, C.gold, "center");
    label(picked && t.t > others ? "The others are open too, so you can look." : picked ? "" : "Pick one chest. It is free.", 466, 108, 15, C.soft, "center", 0, 600);
    t.prizes.forEach((prize, i) => {
      const x = 216 + i * 170, mine = t.pick === i, k = !picked ? null : lidOf(mine ? lid : others), open = k !== null, late = clamp((t.t - (mine ? coins : others + 0.2)) / 0.25, 0, 1);
      ctx.save(); if (picked && !mine) ctx.globalAlpha *= 1 - 0.4 * clamp(t.t / 0.3, 0, 1);
      card(x, 130, 160, 170, mine);
      ctx.save(); ctx.translate(x + 80, 254);
      if (mine) {
        // It rattles harder and harder, squashes, and springs open.
        const shake = t.t < lid ? t.t / lid : 0, pop = Math.exp(-Math.max(0, t.t - lid) * 7) * Math.sin(Math.max(0, t.t - lid) * 26) * 0.12;
        if (open) shine(clamp((t.t - lid) / 0.4, 0, 1));
        ctx.rotate(Math.sin(t.t * 62) * 0.075 * shake); ctx.translate(Math.sin(t.t * 47) * 3 * shake, -Math.abs(Math.sin(t.t * 31)) * 5 * shake); ctx.scale(1 - pop, 1 + pop);
      } else if (!picked) { const hop = Math.max(0, Math.sin(state.time * 1.7 - i * 1.1) - 0.9) * 10; ctx.rotate(Math.sin(state.time * 40) * 0.04 * hop); }     // now and then one stirs
      chestAt(k, 0, 0, 104); ctx.restore();
      if (open && late > 0) { ctx.save(); ctx.globalAlpha *= late; ctx.translate(x + 80, 278); ctx.scale(0.7 + 0.3 * late, 0.7 + 0.3 * late); row([sign("coin", 22), word(String(mine ? Math.round(prize * clamp((t.t - coins) / 0.7, 0, 1)) : prize), 20, C.coin)], 0, 0, "center", 5); ctx.restore(); }
      else if (!picked) label("OPEN", x + 80, 280, 15, C.white, "center");
      ctx.restore();
      // A finger still tapping JIG must not choose a chest.
      if (!picked) tappable("chest-" + i, x, 130, 160, 170, () => { if (t.t > 0.5) openChest(i); }, i === 1);
    });
    if (picked) goButton("on", 330, 316, 272, 56, [sign("play", 24, C.ink), word("KEEP FISHING", 22, C.ink)], () => { if (t.t > 0.4) leaveTreasure(); });
    else label("The clock is stopped. Take your time.", 466, 344, 14, C.dim, "center", 0, 600);
    if (picked) fountain(296 + t.pick! * 170, 196, t.t - coins + 0.08, 14 + Math.round(clamp(t.prizes[t.pick!]! / 25, 0, 16)));
  });
}

/** Light out of the open chest, its mouth 58 above (0, 0): a glow, and slow beams. */
function shine(k: number): void {
  const y = -58, r = 88 * k;
  if (r < 2) return;
  ctx.save(); ctx.translate(0, y);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r); g.addColorStop(0, "rgba(255, 240, 176, 0.95)"); g.addColorStop(0.45, "rgba(255, 214, 92, 0.45)"); g.addColorStop(1, "rgba(255, 206, 80, 0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.33 + Math.sin(state.time * 0.9 + i * 2.1) * 0.09, w = 0.05 + 0.035 * Math.sin(state.time * 1.7 + i * 1.3), long = r * (0.9 + 0.22 * Math.sin(i * 2.7));
    const b = ctx.createRadialGradient(0, 0, 4, 0, 0, long); b.addColorStop(0, "rgba(255, 246, 200, 0.75)"); b.addColorStop(1, "rgba(255, 230, 140, 0)");
    ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, long, a - w, a + w); ctx.fill();
  }
  ctx.restore();
}

/** Coins that jump out at (x, y), turn over in the air and drop away. `t` seconds since the first. */
function fountain(x: number, y: number, t: number, count: number): void {
  if (t < 0 || t > 2.2) return;
  for (let i = 0; i < count; i++) {
    const a = Math.sin(i * 12.9898) * 43758.5453, r1 = a - Math.floor(a), b = Math.sin(i * 78.233 + 4) * 24634.6345, r2 = b - Math.floor(b), k = t - i * 0.028;
    if (k < 0) continue;
    const vx = (r1 - 0.5) * 230, px = x + (r2 - 0.5) * 30 + vx * k, py = y - (230 + 150 * r2) * k + 320 * k * k, seen = clamp((372 - py) / 40, 0, 1) * clamp(k / 0.05, 0, 1);
    if (seen <= 0) continue;
    const turn = k * (8 + 7 * r1) + i, face = Math.cos(turn), R = 8.5 + 3 * r2, thick = Math.abs(Math.sin(turn)) * 3.2, wide = Math.max(0.6, Math.abs(face) * R);
    ctx.save(); ctx.globalAlpha *= seen; ctx.translate(px, py); ctx.rotate((r1 - 0.5) * 1.4);
    ctx.fillStyle = "#a86a0c"; ctx.beginPath(); ctx.ellipse(thick, 0, wide, R, 0, 0, Math.PI * 2); ctx.ellipse(0, 0, wide, R, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(0, -R, thick, R * 2);
    const g = ctx.createLinearGradient(-wide, -R, wide, R); g.addColorStop(0, "#fff2b0"); g.addColorStop(0.45, face > 0 ? "#ffcf45" : "#f2b52e"); g.addColorStop(1, "#d9921a");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, wide, R, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(160, 100, 12, 0.65)"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(0, 0, wide * 0.7, R * 0.7, 0, 0, Math.PI * 2); ctx.stroke();
    if (Math.abs(face) > 0.93) { ctx.fillStyle = "rgba(255, 255, 255, 0.85)"; ctx.beginPath(); ctx.ellipse(-wide * 0.35, -R * 0.4, R * 0.24, R * 0.13, -0.7, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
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
