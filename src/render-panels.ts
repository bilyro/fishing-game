import { ctx, font, text, roundRect, tierColor, worldBounds, fitFontSize } from "./render-scene";
import { wrapToWidth } from "./render-hud";
import {
  CONFIG, UPGRADES, SKILLS, BAITS, MAX_LEVEL, SKILL_MAX_LEVEL, ACHIEVEMENTS, fmtKg,
  SHOP_SEL_GLOW_MIN, SHOP_SEL_GLOW_RANGE, SHOP_SEL_PULSE_SPEED,
  TITLE_ENTER_DURATION, TITLE_DROP_PX
} from "./config";
import { state, PROMPTS, HUD_SCALE_STEPS } from "./state";
import { lvl, upgradeCost, skillLevel, skillCost } from "./gear";
import { achievedCount } from "./achievements";
import { SHOP, REEF_INDEX, CHANNEL_INDEX, GO_INDEX, shopCardRect, recommendedShopCard } from "./shop-layout";
import { clamp } from "./util";
import type { GearIcon, LogTab, HudScale } from "./types";

/* The four steps of a catch, in order, with the control that drives each one.
   This is the whole game — if a first-time player reads only this, they can play. */
const HOW_TO_PLAY = [
  { n: "1", head: "CAST",   key: "hold SPACE, then let go",
    body: "The power bar sweeps left to right. Let go to drop your lure where the\nring shows — near the dock for small fry, far out for the big money." },
  { n: "2", head: "HUNT",   key: "arrow keys / on-screen pad",
    body: "Steer the lure while it's down: ◀ ▶ reels it in and out, ▲ ▼ changes depth.\nEach creature lives at its own depth and distance, so go to where yours is." },
  { n: "3", head: "JIG",    key: "tap SPACE",
    body: "You cannot see what is down there. A twitch of the lure pulls nearby\ncreatures in — watch the water for a stirring ring and a “!”. Jig one that is\nalready coming, though, and you may spook it (“?”) and lose it." },
  { n: "4", head: "FIGHT",  key: "hold and release SPACE",
    body: "Something bites — tap fast to set the hook. Only then do you see what\nyou caught. Hold to raise the yellow marker, release to let it fall,\nand keep it in the moving green zone. CATCH fills while you're on it,\nSTRAIN while you're off it — a full STRAIN bar snaps the line." }
];

const HELP_FOOT = "M mutes  ·  L opens your logbook  ·  H opens this help any time — the round pauses";

function howToPanelHeight(): number {
  let h = 82;
  HOW_TO_PLAY.forEach((st) => { h += 36 + st.body.split("\n").length * 21 + 16; });
  return h + 34;
}

export function drawHowToPanel(x: number, y: number, w: number, titleText: string): number {
  const h = howToPanelHeight();
  ctx.fillStyle = "rgba(6, 18, 34, 0.94)";
  roundRect(x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = "rgba(190, 233, 255, 0.30)"; ctx.lineWidth = 2;
  roundRect(x, y, w, h, 20); ctx.stroke();

  text(titleText, x + w / 2, y + 42, 28, "#ffffff", "center", 800);

  let ly = y + 82;
  HOW_TO_PLAY.forEach((st) => {
    ctx.fillStyle = "rgba(120, 200, 255, 0.16)";
    ctx.beginPath(); ctx.arc(x + 44, ly + 4, 17, 0, Math.PI * 2); ctx.fill();
    text(st.n, x + 44, ly + 11, 20, "#8fd4ff", "center", 800);

    text(st.head, x + 74, ly + 12, 22, "#ffffff", "left", 800);
    font(22, 800);
    text("— " + st.key, x + 74 + ctx.measureText(st.head).width + 10, ly + 12,
         18, "#ffdf6b", "left", 600);

    const lines = st.body.split("\n");
    lines.forEach((line, i) => {
      text(line, x + 74, ly + 36 + i * 21, 17, "rgba(216,232,246,0.88)", "left", 500);
    });
    ly += 36 + lines.length * 21 + 16;
  });

  text(HELP_FOOT, x + w / 2, y + h - 16, 16, "rgba(207,233,255,0.55)", "center", 500);
  return h;
}

/* The title screen's big, chunky 3D buttons (▶ PLAY, THE DOCK/REEF location
   toggle, and the AUTO/DAY/NIGHT fishing-mode toggle) stacked center — see
   title-screen-big-buttons. A fixed top anchor (BIG_BTN_TOP), not
   vertical-centering on VH, so the stack can never collide with
   DOCKSIDE/the tagline above it regardless of how tall drawBigButton()'s
   bevel treatment ends up reading. */
const BIG_BTN_W = 360;
const BIG_BTN_H = 72;
const BIG_BTN_GAP = 20;
const BIG_BTN_TOP = 220;
// How much of the base shape's bottom edge peeks out below the shorter face
// rect drawBigButton() draws on top of it — the "shadow lip" that reads as
// a pressable 3D depth without an actual gradient/shader.
const BIG_BTN_SHADOW_H = 10;

/* PLAY — drawing-only: a tap here already falls through to the existing
   generic tap-to-start behavior in update.ts (state.phase === "ready", no
   other control's rect claims the tap), so this needs no rect for boot.ts
   to hit-test — see design.md decision 5. */
export function playButtonRect(): { x: number; y: number; w: number; h: number } {
  const cx = CONFIG.VW / 2;
  return { x: cx - BIG_BTN_W / 2, y: BIG_BTN_TOP, w: BIG_BTN_W, h: BIG_BTN_H };
}

/* The title-screen location toggle — "◀ THE DOCK ▶" / "◀ THE REEF ▶" —
   stacked directly below PLAY at BIG_BTN_GAP. A single click anywhere on it
   toggles state.location; no drag, no separate left/right halves. Same "one
   rect for drawing and hit-testing" pattern as titleShopRect() below —
   boot.ts's pointerdown handler tests this rect directly. */
export function locationToggleRect(): { x: number; y: number; w: number; h: number } {
  const p = playButtonRect();
  return { x: p.x, y: p.y + p.h + BIG_BTN_GAP, w: p.w, h: p.h };
}

/* The title-screen fishing-mode toggle — "◀ AUTO ▶" / "◀ DAY ▶" /
   "◀ NIGHT ▶" — third button in the stack, directly below the location
   toggle at BIG_BTN_GAP (add-day-night-fishing-mode). A single click
   anywhere on it cycles state.fishingMode auto → day → night → auto; same
   "one rect for drawing and hit-testing" pattern as locationToggleRect()
   above — boot.ts's pointerdown handler tests this rect directly. */
export function fishingModeToggleRect(): { x: number; y: number; w: number; h: number } {
  const loc = locationToggleRect();
  return { x: loc.x, y: loc.y + loc.h + BIG_BTN_GAP, w: loc.w, h: loc.h };
}

/* Small icon buttons (❓ HOW TO PLAY, ⚙ SETTINGS, the Tackle Shop entry), a
   single row directly below the location toggle — see title-screen-blue-theme
   (moved off the left/right margins title-screen-big-buttons had them on).
   Reuses drawHowToPanel()'s existing numbered-badge colors rather than a new
   palette entry (see drawIconButton() below). */
const ICON_SIZE = 64;
const ICON_RADIUS = 16;
// Gap between adjacent icons in the row, and between the row and the
// location toggle above it — the same "clear separation" value used
// elsewhere in this file for gaps between distinct controls.
const ICON_ROW_GAP = 24;

// Bottom of the three-button stack — shared by drawTitle() and the icon-row
// rects below so the row and the info-text block underneath it always sit
// relative to wherever the button stack actually ended. Same "one function,
// every call site agrees" reasoning the deleted rosterCaptionY() used to serve.
function titleStackBottom(): number {
  const mode = fishingModeToggleRect();
  return mode.y + mode.h;
}

// Top of the icon row and its shared width — one place both the row's own
// rects and drawTitle()'s info-text block (anchored below the row) read
// from, so they can never disagree about where the row actually sits.
function iconRowTop(): number {
  return titleStackBottom() + ICON_ROW_GAP;
}
function iconRowLeft(): number {
  const rowW = ICON_SIZE * 4 + ICON_ROW_GAP * 3;
  return CONFIG.VW / 2 - rowW / 2;
}

/* ❓ HOW TO PLAY — opens the existing Help overlay (drawHelp(), state.helpOpen)
   verbatim, the same content the H key has always opened. First (leftmost)
   slot in the icon row below the location toggle. Same "one rect for
   drawing and hit-testing" pattern as every other control here — boot.ts's
   pointerdown handler tests this rect directly. */
export function howToPlayButtonRect(): { x: number; y: number; w: number; h: number } {
  return { x: iconRowLeft(), y: iconRowTop(), w: ICON_SIZE, h: ICON_SIZE };
}

/* The ⚙ SETTINGS button — opens the accessibility overlay (drawSettings()
   below). Middle slot in the icon row. Same "one rect for drawing and
   hit-testing" pattern as every other title-screen control here — boot.ts's
   pointerdown handler tests this rect directly. */
export function settingsButtonRect(): { x: number; y: number; w: number; h: number } {
  const h2p = howToPlayButtonRect();
  return { x: h2p.x + ICON_SIZE + ICON_ROW_GAP, y: h2p.y, w: ICON_SIZE, h: ICON_SIZE };
}

/* One rect, used by both the drawing and the tap test, so they cannot
   disagree. Third slot in the icon row. The player's coin balance is drawn
   just below it (drawTitle()), since shrinking this to an icon loses the
   room the old labeled pill had for an inline "★ coins" readout. */
export function titleShopRect(): { x: number; y: number; w: number; h: number } {
  const s = settingsButtonRect();
  return { x: s.x + ICON_SIZE + ICON_ROW_GAP, y: s.y, w: ICON_SIZE, h: ICON_SIZE };
}

/* The 📖 LOGBOOK button — opens the same logbook overlay the L key always
   has (state.logOpen, drawLog()), landing on the "creatures" tab exactly
   like the keyboard shortcut does (add-logbook-touch-access). Fourth
   (rightmost) slot in the icon row. Same "one rect for drawing and
   hit-testing" pattern as every other title-screen control here — boot.ts's
   pointerdown handler tests this rect directly. */
export function logbookButtonRect(): { x: number; y: number; w: number; h: number } {
  const s = titleShopRect();
  return { x: s.x + ICON_SIZE + ICON_ROW_GAP, y: s.y, w: ICON_SIZE, h: ICON_SIZE };
}

// Bottom of the icon row — shared by drawTitle() so the info-text block
// below it always sits relative to wherever the row actually ended.
function iconRowBottom(): number {
  return iconRowTop() + ICON_SIZE;
}

export interface BevelColors {
  base: string; face: string; border: string;
  highlight?: string;   // default rgba(255,255,255,0.30)
  shadowH?: number;     // default BIG_BTN_SHADOW_H (10)
  radius?: number;      // default 20
}

/* The flat-shaded "chunky 3D button" look shared by PLAY and the location
   toggle — see title-screen-big-buttons design.md decision 3, recolored to
   blue/teal by title-screen-blue-theme so the two buttons read as one
   matched, static pair (see drawTitle() — PLAY no longer pulses either).
   Four layers, bottom to top: a darker base color (the part that peeks out
   below as a shadow lip), a shorter bright face on top of it, a translucent
   highlight band across the face's upper portion, then a border. Colors are
   parameterized so other screens can reuse the same bevel look — see
   drawGameOver()'s gold "Coins banked" panel — without duplicating this. */
export function drawBevelPanel(r: { x: number; y: number; w: number; h: number }, c: BevelColors): void {
  const shadowH = c.shadowH ?? BIG_BTN_SHADOW_H;
  const radius = c.radius ?? 20;

  ctx.fillStyle = c.base;
  roundRect(r.x, r.y, r.w, r.h, radius); ctx.fill();

  const faceH = r.h - shadowH;
  ctx.fillStyle = c.face;
  roundRect(r.x, r.y, r.w, faceH, radius); ctx.fill();

  ctx.save();
  roundRect(r.x, r.y, r.w, faceH, radius); ctx.clip();
  ctx.fillStyle = c.highlight ?? "rgba(255,255,255,0.30)";
  ctx.fillRect(r.x, r.y, r.w, faceH * 0.4);
  ctx.restore();

  ctx.strokeStyle = c.border; ctx.lineWidth = 3;
  roundRect(r.x, r.y, r.w, r.h, radius); ctx.stroke();
}

function drawBigButton(r: { x: number; y: number; w: number; h: number }, label: string): void {
  drawBevelPanel(r, { base: "#2a7a9e", face: "#4db8e8", border: "#1d5870" });
  const faceH = r.h - BIG_BTN_SHADOW_H;
  text(label, r.x + r.w / 2, r.y + faceH / 2 + 8, 26, "#ffffff", "center", 800);
}

/* The small icon buttons' shared look — reuses drawHowToPanel()'s existing
   numbered-badge colors (rgba(120,200,255,0.16) fill, #8fd4ff glyph) rather
   than a new palette entry, giving the buttons a cooler tone that contrasts
   with the big buttons' warm gold. */
function drawIconButton(r: { x: number; y: number; w: number; h: number }, glyph: string): void {
  ctx.fillStyle = "rgba(120,200,255,0.16)";
  roundRect(r.x, r.y, r.w, r.h, ICON_RADIUS); ctx.fill();
  ctx.strokeStyle = "rgba(143,212,255,0.5)"; ctx.lineWidth = 2;
  roundRect(r.x, r.y, r.w, r.h, ICON_RADIUS); ctx.stroke();
  text(glyph, r.x + r.w / 2, r.y + r.h / 2 + 9, 28, "#8fd4ff", "center", 700);
}

/* The order the logbook tabs are drawn/cycled in, plus their button labels —
   one shared list so drawLogbookHeader() (render.ts), boot.ts's tab-click hit
   test, and its ArrowLeft/ArrowRight cycle can never disagree about how many
   tabs there are or what order they come in. HOW TO PLAY sits first — it's
   orientation content most useful to a player opening the logbook looking
   for how things work, before the creature-collection tabs (simplify-title-screen). */
export const LOGBOOK_TABS: LogTab[] = ["howto", "creatures", "tank", "achievements"];
export const LOGBOOK_TAB_LABELS: Record<LogTab, string> = {
  howto: "HOW TO PLAY", creatures: "CREATURES", tank: "TANK", achievements: "ACHIEVEMENTS"
};

/* Same reasoning as titleShopRect(): one rect for the logbook tab bar, shared
   by drawLogbookHeader() and the pointerdown hit test. Tabs sit side by side
   left to right in LOGBOOK_TABS order — the header has the full page width
   available above the body panels, so all three fit at full size with room
   to spare. */
export function logbookTabRect(tab: LogTab): { x: number; y: number; w: number; h: number } {
  const w = 190, h = 34, gap = 14;
  const idx = LOGBOOK_TABS.indexOf(tab);
  return { x: 56 + idx * (w + gap), y: 98, w: w, h: h };
}

/* Tackle Box: a small, independent bait-flavor picker for the shop screen.
   Deliberately NOT part of shop-layout.ts's card grid (CARD_COUNT/shopRows/
   shopCardRect/CHANNEL_INDEX/GO_INDEX) — that indexed math is shared with
   arrow-key navigation and other in-flight work leans on it, so this gets
   its own rect and its own tap test instead of a new grid index. It sits in
   the untouched margin to the left of SHOP.gearX, spanning the same vertical
   run as the gear+skill grid combined, so it can never overlap either. Same
   "one rect for drawing and hit-testing" pattern as titleShopRect()/
   logbookTabRect() above — boot.ts's pointerdown handler calls
   baitChipAt() directly. */
const BAIT_W = 116;
const BAIT_GAP = 10;

function baitX(): number { return SHOP.gearX - BAIT_W - 20; }

export function baitChipRect(i: number): { x: number; y: number; w: number; h: number } {
  const top = SHOP.gearY, bottom = SHOP.skillY + SHOP.skillH;
  const h = (bottom - top - (BAITS.length - 1) * BAIT_GAP) / BAITS.length;
  return { x: baitX(), y: top + i * (h + BAIT_GAP), w: BAIT_W, h: h };
}

export function baitChipAt(vx: number, vy: number): number {
  for (let i = 0; i < BAITS.length; i++) {
    const r = baitChipRect(i);
    if (vx >= r.x && vx <= r.x + r.w && vy >= r.y && vy <= r.y + r.h) return i;
  }
  return -1;
}

// Small word-wrap for the bait chips' blurb — the only place in this file
// narrow enough to need it (gear/skill cards' blurbs already fit on one line).
// Thin wrapper over render-hud.ts's wrapToWidth() (the same greedy-wrap loop
// the catch banner uses), rather than a second full copy of it
// (codebase-cleanup-audit-fixes) — this just sets the font first, since
// wrapToWidth() measures against whatever ctx.font already is.
function wrapLines(str: string, maxWidth: number, size: number, weight: number): string[] {
  font(size, weight);
  return wrapToWidth(str, maxWidth);
}

/* The title screen's darkening overlay, split out from drawTitle() so it can
   run unclipped (before render()'s entity clip) and cover the full visible
   world width instead of stopping at the old fixed CONFIG.VW boundary —
   otherwise a window wider than 16:9 shows a visible brightness seam at that
   old edge (extend-title-shop-scrim). Replicates drawTitle()'s own entrance
   fade (same state.titleEnterT/TITLE_ENTER_DURATION smoothstep) so the two
   still fade in together; skips the buttons' vertical drop-in translate,
   since a full-bleed color fill has no edges for that few-pixel shift to
   reveal during the brief entrance. */
export function drawTitleScrim(): void {
  if (state.phase !== "ready") return;
  const enterE = clamp(state.titleEnterT / TITLE_ENTER_DURATION, 0, 1);
  const enter = enterE * enterE * (3 - 2 * enterE);
  const wb = worldBounds();
  ctx.save();
  ctx.globalAlpha = enter;
  ctx.fillStyle = state.location === "reef" ? "rgba(4, 16, 13, 0.72)"
                 : state.location === "channel" ? "rgba(3, 8, 24, 0.72)" : "rgba(3, 10, 20, 0.72)";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
  ctx.restore();
}

export function drawTitle(): void {
  if (state.phase !== "ready") return;
  // Plays once per title-screen entry (state.titleEnterT is reset to 0 only
  // by setPhase() when the phase becomes "ready" — see state.ts) rather than
  // every frame while the title is up.
  const enterE = clamp(state.titleEnterT / TITLE_ENTER_DURATION, 0, 1);
  const enter = enterE * enterE * (3 - 2 * enterE);     // smoothstep, no overshoot
  ctx.save();
  ctx.globalAlpha = enter;
  ctx.translate(0, (1 - enter) * -TITLE_DROP_PX);

  // The scrim itself is drawn by drawTitleScrim() now, unclipped and ahead of
  // this — see that function's doc comment.

  const cx = CONFIG.VW / 2;

  text("DOCKSIDE", cx, 110, 58, "#ffffff", "center", 800);
  text("a 90-second fishing mini-game", cx, 142, 21, "rgba(207,233,255,0.75)", "center", 500);

  // ▶ PLAY / THE DOCK/REEF — identical static treatment, no pulse on either
  // (see title-screen-blue-theme): the two big buttons read as one matched
  // pair, not one "special" button and one plain one.
  drawBigButton(playButtonRect(), "▶ PLAY");
  const locLabel = state.location === "reef" ? "◀ THE REEF ▶"
                  : state.location === "channel" ? "◀ THE CHANNEL ▶" : "◀ THE DOCK ▶";
  drawBigButton(locationToggleRect(), locLabel);
  const modeLabel = state.fishingMode === "day" ? "◀ DAY ▶"
                   : state.fishingMode === "night" ? "◀ NIGHT ▶" : "◀ AUTO ▶";
  drawBigButton(fishingModeToggleRect(), modeLabel);

  // ❓ HOW TO PLAY / ⚙ SETTINGS / 🎒 Tackle Shop / 📖 LOGBOOK — one row under
  // the location toggle (see title-screen-blue-theme; the logbook icon added
  // by add-logbook-touch-access). Coin balance readout just below the shop
  // icon (the old labeled pill's "★ coins" moved here).
  drawIconButton(howToPlayButtonRect(), "❓");
  drawIconButton(settingsButtonRect(), "⚙");
  const shop = titleShopRect();
  drawIconButton(shop, "🎒");
  text("★ " + state.coins, shop.x + shop.w / 2, shop.y + shop.h + 22, 15, "#ffdf6b", "center", 700);
  drawIconButton(logbookButtonRect(), "📖");

  // Info-text block, anchored below the icon row with more breathing room
  // than before — a 48px leading gap (up from 40px) and 30px between each
  // line (up from ~24-26px), per title-screen-blue-theme.
  const textTop = iconRowBottom() + 48;

  text("You cannot see them swimming — you find out what you hooked when you pull.",
       cx, textTop, 15, "rgba(207,233,255,0.62)", "center", 500);
  text("Land catches back to back for a combo, up to x" + CONFIG.COMBO_MAX + ".",
       cx, textTop + 30, 17, "#ffdf6b", "center", 600);

  if (state.best > 0) text("Best " + state.best +
    (state.heaviest > 0 ? "   ·   heaviest " + fmtKg(state.heaviest) : "") +
    (state.stats.bestCatchPoints > 0 ? "   ·   top catch " + state.stats.bestCatchPoints + " pts" : ""),
    cx, textTop + 60, 16, "#ffdf6b", "center", 700);

  ctx.restore();
}

/* ------------------------------ THE SHOP -------------------------------- */

// Small procedural icon per upgrade, drawn in the card's left gutter.
export function drawGearIcon(kind: GearIcon, cx: number, cy: number, r: number, color: string): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.16); ctx.lineCap = "round";
  switch (kind) {
    case "hook":
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, r * 0.1);
      ctx.arc(-r * 0.42, r * 0.1, r * 0.42, 0, Math.PI * 0.9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.84, r * 0.1); ctx.lineTo(-r * 0.5, -r * 0.3); ctx.stroke();
      break;
    case "line":
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        for (let t = 0; t <= 10; t++) {
          const y = -r + (t / 10) * r * 2;
          const x = Math.sin(t * 0.9 + i * 2) * r * 0.22 + i * r * 0.32;
          if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    case "reel":
      ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3);
        ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2); ctx.fill();
      break;
    case "lure": {
      const g = 0.6 + Math.sin(state.time * 4) * 0.4;
      ctx.save(); ctx.globalAlpha = g * 0.35;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.4, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "nerve":
      ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -r * 0.5); ctx.lineTo(0, 0); ctx.lineTo(r * 0.42, r * 0.2);
      ctx.stroke();
      break;
    case "bait":
      ctx.beginPath();
      ctx.moveTo(r * 0.7, 0);
      ctx.quadraticCurveTo(0, -r * 0.7, -r * 0.5, 0);
      ctx.quadraticCurveTo(0, r * 0.7, r * 0.7, 0);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, 0); ctx.lineTo(-r * 0.9, -r * 0.4);
      ctx.lineTo(-r * 0.86, r * 0.4); ctx.closePath(); ctx.fill();
      break;

    case "chum":                                     // scatter of bait in water
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4, rr = r * (0.25 + (i % 3) * 0.28);
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, r * 0.13, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 0.4;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2); ctx.stroke();
      break;
    case "trophy":                                   // a cup
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.7); ctx.lineTo(r * 0.5, -r * 0.7);
      ctx.quadraticCurveTo(r * 0.42, r * 0.25, 0, r * 0.35);
      ctx.quadraticCurveTo(-r * 0.42, r * 0.25, -r * 0.5, -r * 0.7);
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = Math.max(2, r * 0.13);
      ctx.beginPath(); ctx.moveTo(-r * 0.2, r * 0.4); ctx.lineTo(r * 0.2, r * 0.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, r * 0.35); ctx.lineTo(0, r * 0.75); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.45, r * 0.85); ctx.lineTo(r * 0.45, r * 0.85); ctx.stroke();
      break;
    case "grip":                                     // a shield
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.9);
      ctx.lineTo(r * 0.7, -r * 0.5); ctx.lineTo(r * 0.55, r * 0.45);
      ctx.lineTo(0, r * 0.9); ctx.lineTo(-r * 0.55, r * 0.45);
      ctx.lineTo(-r * 0.7, -r * 0.5);
      ctx.closePath(); ctx.fill();
      break;
    case "haul":                                     // a bolt
      ctx.beginPath();
      ctx.moveTo(r * 0.25, -r * 0.95); ctx.lineTo(-r * 0.45, r * 0.12);
      ctx.lineTo(r * 0.02, r * 0.12); ctx.lineTo(-r * 0.22, r * 0.95);
      ctx.lineTo(r * 0.55, -r * 0.18); ctx.lineTo(r * 0.05, -r * 0.18);
      ctx.closePath(); ctx.fill();
      break;
  }
  ctx.restore();
}

/* A pulsing outer glow on whichever shop card is currently selected, so
   selection reads as alive rather than a flat border swap. Drawn as an extra
   pass around the card's existing rect — additive, does not touch the card's
   own fill/stroke. */
function drawSelGlow(r: { x: number; y: number; w: number; h: number }): void {
  const pulse = 0.5 + Math.sin(state.time * SHOP_SEL_PULSE_SPEED) * 0.5;
  ctx.save();
  ctx.shadowColor = "#ffdf6b";
  ctx.shadowBlur = SHOP_SEL_GLOW_MIN + pulse * SHOP_SEL_GLOW_RANGE;
  ctx.strokeStyle = "rgba(255, 223, 107, " + (0.3 + pulse * 0.4).toFixed(2) + ")";
  ctx.lineWidth = 2;
  roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 16);
  ctx.stroke();
  ctx.restore();
}

/* Opening the shop (openShop(), update.ts) otherwise has no way back to the
   title screen short of starting a round — reloading the page was the only
   escape. Always returns to "ready" (see boot.ts), never state.prevPhase:
   arriving here from the game-over screen makes prevPhase "over," whose only
   action loops straight back into the shop, a dead end rather than a way
   out. One rect, same drawing-and-hit-testing pattern as titleShopRect()/
   locationToggleRect(), in the otherwise-empty top-left corner (the Tackle
   Box column starts at SHOP.gearY below this, and the title/wallet text
   above is centered). */
export function shopBackRect(): { x: number; y: number; w: number; h: number } {
  return { x: 20, y: 20, w: 108, h: 34 };
}

/* Same reasoning as drawTitleScrim() above — split out so it can run
   unclipped and cover the full visible world width instead of stopping at
   the old fixed CONFIG.VW boundary (extend-title-shop-scrim). No entrance
   animation to replicate here, unlike the title screen. */
export function drawShopScrim(): void {
  if (state.phase !== "shop") return;
  const wb = worldBounds();
  ctx.fillStyle = "rgba(3, 10, 20, 0.86)";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}

export function drawShop(): void {
  if (state.phase !== "shop") return;
  // The scrim itself is drawn by drawShopScrim() now, unclipped and ahead of
  // this — see that function's doc comment.

  const back = shopBackRect();
  ctx.fillStyle = "rgba(10, 22, 36, 0.85)";
  roundRect(back.x, back.y, back.w, back.h, 10); ctx.fill();
  ctx.strokeStyle = "rgba(190,233,255,0.30)"; ctx.lineWidth = 1.5;
  roundRect(back.x, back.y, back.w, back.h, 10); ctx.stroke();
  text("◀ BACK", back.x + back.w / 2, back.y + back.h / 2 + 6, 15, "rgba(207,233,255,0.8)", "center", 700);

  text("TACKLE SHOP", CONFIG.VW / 2, 62, 38, "#ffffff", "center", 800);
  text("Everything here is permanent and passive. Gear shifts your numbers; skills watch for a moment and act.",
       CONFIG.VW / 2, 88, 17, "rgba(207,233,255,0.7)", "center", 500);

  // Wallet
  const walletW = 300;
  ctx.fillStyle = "rgba(255, 223, 107, 0.10)";
  roundRect((CONFIG.VW - walletW) / 2, 102, walletW, 34, 17); ctx.fill();
  text("★ " + state.coins + " coins", CONFIG.VW / 2, 126, 22, "#ffdf6b", "center", 800);
  if (state.earned > 0) {
    text("+" + state.earned + " banked from that round",
         CONFIG.VW / 2 + walletW / 2 + 18, 126, 17, "rgba(124,232,164,0.9)", "left", 600);
  }

  // ---- Tackle Box: which bait flavor loads for the round ahead ----
  text("TACKLE BOX", baitX() + BAIT_W / 2, SHOP.gearY - 12, 14, "rgba(207,233,255,0.75)", "center", 700);
  BAITS.forEach((b, i) => {
    const r = baitChipRect(i);
    const sel = state.baitId === b.id;

    ctx.fillStyle = sel ? "rgba(255, 223, 107, 0.14)" : "rgba(10, 22, 36, 0.85)";
    roundRect(r.x, r.y, r.w, r.h, 12); ctx.fill();
    ctx.strokeStyle = sel ? "#ffdf6b" : "rgba(190,233,255,0.22)";
    ctx.lineWidth = sel ? 3 : 2;
    roundRect(r.x, r.y, r.w, r.h, 12); ctx.stroke();
    if (sel) drawSelGlow(r);

    text(b.name, r.x + r.w / 2, r.y + 22, 13, "#ffffff", "center", 700);
    wrapLines(b.blurb, r.w - 16, 11, 500).forEach((line, li) =>
      text(line, r.x + r.w / 2, r.y + 39 + li * 13, 11, "rgba(216,232,246,0.82)", "center", 500));
    text(b.tag, r.x + r.w / 2, r.y + r.h - 10, 11,
         sel ? "#ffdf6b" : "rgba(207,233,255,0.55)", "center", 700);
  });

  text("GEAR — always on", SHOP.gearX, SHOP.gearY - 12, 19, "rgba(207,233,255,0.75)", "left", 700);
  UPGRADES.forEach((u, i) => {
    const r = shopCardRect(i);
    const lv = lvl(u.id);
    const cost = upgradeCost(u.id);
    const maxed = cost === null;
    const afford = !maxed && state.coins >= cost;
    const sel = state.shopSel === i;

    ctx.fillStyle = maxed ? "rgba(124, 232, 164, 0.12)"
                          : (afford ? "rgba(10, 30, 52, 0.95)" : "rgba(10, 22, 36, 0.8)");
    roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill();
    ctx.strokeStyle = sel ? "#ffdf6b"
                          : (maxed ? "rgba(124,232,164,0.5)" : "rgba(190,233,255,0.22)");
    ctx.lineWidth = sel ? 3 : 2;
    roundRect(r.x, r.y, r.w, r.h, 14); ctx.stroke();
    if (sel) drawSelGlow(r);

    const dim = afford || maxed ? 1 : 0.45;
    ctx.save();
    ctx.globalAlpha = dim;
    drawGearIcon(u.icon, r.x + 42, r.y + 52, 22, maxed ? "#7ce8a4" : "#8fd4ff");
    text(u.name, r.x + 78, r.y + 34, 21, "#ffffff", "left", 700);
    text(u.blurb, r.x + 78, r.y + 56, 15, "rgba(216,232,246,0.8)", "left", 500);
    text(lv > 0 ? u.detail(lv) : "not owned yet",
         r.x + 78, r.y + 78, 15, lv > 0 ? "#7ce8a4" : "rgba(207,233,255,0.45)", "left", 600);
    ctx.restore();

    // Level pips
    for (let k = 0; k < MAX_LEVEL; k++) {
      ctx.fillStyle = k < lv ? "#7ce8a4" : "rgba(190,233,255,0.18)";
      roundRect(r.x + 78 + k * 20, r.y + 92, 14, 7, 3.5); ctx.fill();
    }

    if (maxed) {
      text("MAXED", r.x + r.w - 16, r.y + 108, 18, "#7ce8a4", "right", 800);
    } else {
      text("★ " + cost, r.x + r.w - 16, r.y + 108, 20,
           afford ? "#ffdf6b" : "rgba(255,140,140,0.8)", "right", 800);
      if (sel) {
        text(afford ? "SPACE to buy" : "not enough coins", r.x + r.w - 16, r.y + 30, 15,
             afford ? "#ffdf6b" : "rgba(255,140,140,0.75)", "right", 600);
      }
    }
  });

  // ---- skills: the active half ----
  text("SKILLS — passive, they act on their own", SHOP.gearX, SHOP.skillY - 12, 19,
       "rgba(207,233,255,0.75)", "left", 700);

  SKILLS.forEach((k, i) => {
    const idx = UPGRADES.length + i;
    const r = shopCardRect(idx);
    const lv = skillLevel(k.id);
    const cost = skillCost(k.id);
    const maxed = cost === null;
    const afford = !maxed && state.coins >= cost;
    const sel = state.shopSel === idx;

    ctx.fillStyle = maxed ? "rgba(124, 232, 164, 0.12)"
                          : (afford ? "rgba(14, 26, 52, 0.95)" : "rgba(10, 22, 36, 0.8)");
    roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill();
    ctx.strokeStyle = sel ? "#ffdf6b"
                          : (maxed ? "rgba(124,232,164,0.5)" : "rgba(160,190,255,0.28)");
    ctx.lineWidth = sel ? 3 : 2;
    roundRect(r.x, r.y, r.w, r.h, 14); ctx.stroke();
    if (sel) drawSelGlow(r);

    ctx.save();
    ctx.globalAlpha = afford || maxed ? 1 : 0.45;
    drawGearIcon(k.icon, r.x + 34, r.y + 52, 18, maxed ? "#7ce8a4" : "#c9a6ff");
    text("AUTO", r.x + 34, r.y + 86, 11, "rgba(201,166,255,0.8)", "center", 800);

    text(k.name, r.x + 62, r.y + 30, 18, "#ffffff", "left", 700);
    text(k.blurb, r.x + 62, r.y + 50, 13, "rgba(216,232,246,0.8)", "left", 500);
    text(lv > 0 ? k.detail(lv) : "not owned yet",
         r.x + 62, r.y + 70, 13, lv > 0 ? "#7ce8a4" : "rgba(207,233,255,0.45)", "left", 600);
    ctx.restore();

    for (let j = 0; j < SKILL_MAX_LEVEL; j++) {
      ctx.fillStyle = j < lv ? "#7ce8a4" : "rgba(190,233,255,0.18)";
      roundRect(r.x + 62 + j * 18, r.y + 80, 12, 6, 3); ctx.fill();
    }

    if (maxed) text("MAXED", r.x + r.w - 14, r.y + 100, 16, "#7ce8a4", "right", 800);
    else text("★ " + cost, r.x + r.w - 14, r.y + 100, 18,
              afford ? "#ffdf6b" : "rgba(255,140,140,0.8)", "right", 800);
  });

  // Explain whatever is selected, so a skill is never bought blind.
  if (state.shopSel >= UPGRADES.length && state.shopSel < REEF_INDEX()) {
    const k = SKILLS[state.shopSel - UPGRADES.length]!;
    text(k.help, CONFIG.VW / 2, 690, 16, "rgba(224,238,250,0.9)", "center", 500);
  }

  // The Reef unlock — same card treatment as Deep Channel below (add-location-tiers)
  const rf = shopCardRect(REEF_INDEX());
  const rfSel = state.shopSel === REEF_INDEX();
  const rfUnlocked = state.unlocks.reef;
  const rfAfford = !rfUnlocked && state.coins >= CONFIG.REEF_COST;

  ctx.fillStyle = rfUnlocked ? "rgba(124, 232, 164, 0.12)"
                 : (rfAfford ? "rgba(10, 30, 52, 0.95)" : "rgba(10, 22, 36, 0.8)");
  roundRect(rf.x, rf.y, rf.w, rf.h, 16); ctx.fill();
  ctx.strokeStyle = rfSel ? "#ffdf6b"
                   : (rfUnlocked ? "rgba(124,232,164,0.5)" : "rgba(190,233,255,0.28)");
  ctx.lineWidth = rfSel ? 3 : 2;
  roundRect(rf.x, rf.y, rf.w, rf.h, 16); ctx.stroke();
  if (rfSel) drawSelGlow(rf);

  const rfDim = rfUnlocked || rfAfford ? 1 : 0.5;
  ctx.save();
  ctx.globalAlpha = rfDim;
  text("The Reef", rf.x + 20, rf.y + 26, 20, "#ffffff", "left", 800);
  text("unlocks The Reef — tougher mid-water catches", rf.x + 20, rf.y + 47,
       13, "rgba(216,232,246,0.8)", "left", 500);
  ctx.restore();

  if (rfUnlocked) {
    text("UNLOCKED", rf.x + rf.w - 16, rf.y + 18, 18, "#7ce8a4", "right", 800);
  } else {
    const rfLabel = "★ " + CONFIG.REEF_COST
      + (rfSel ? (rfAfford ? " · SPACE to buy" : " · not enough coins") : "");
    text(rfLabel, rf.x + rf.w - 16, rf.y + 18, 20,
         rfAfford ? "#ffdf6b" : "rgba(255,140,140,0.8)", "right", 800);
  }

  // Deep Channel unlock
  const ch = shopCardRect(CHANNEL_INDEX());
  const chSel = state.shopSel === CHANNEL_INDEX();
  const chUnlocked = state.unlocks.channel;
  const chAfford = !chUnlocked && state.coins >= CONFIG.CHANNEL_COST;

  ctx.fillStyle = chUnlocked ? "rgba(124, 232, 164, 0.12)"
                 : (chAfford ? "rgba(10, 30, 52, 0.95)" : "rgba(10, 22, 36, 0.8)");
  roundRect(ch.x, ch.y, ch.w, ch.h, 16); ctx.fill();
  ctx.strokeStyle = chSel ? "#ffdf6b"
                   : (chUnlocked ? "rgba(124,232,164,0.5)" : "rgba(190,233,255,0.28)");
  ctx.lineWidth = chSel ? 3 : 2;
  roundRect(ch.x, ch.y, ch.w, ch.h, 16); ctx.stroke();
  if (chSel) drawSelGlow(ch);

  const chDim = chUnlocked || chAfford ? 1 : 0.5;
  ctx.save();
  ctx.globalAlpha = chDim;
  text("Deep Channel", ch.x + 20, ch.y + 26, 20, "#ffffff", "left", 800);
  text("unlocks the Deep Channel — the hardest catches", ch.x + 20, ch.y + 47,
       13, "rgba(216,232,246,0.8)", "left", 500);
  ctx.restore();

  if (chUnlocked) {
    text("UNLOCKED", ch.x + ch.w - 16, ch.y + 18, 18, "#7ce8a4", "right", 800);
  } else {
    const chLabel = "★ " + CONFIG.CHANNEL_COST
      + (chSel ? (chAfford ? " · SPACE to buy" : " · not enough coins") : "");
    text(chLabel, ch.x + ch.w - 16, ch.y + 18, 20,
         chAfford ? "#ffdf6b" : "rgba(255,140,140,0.8)", "right", 800);
  }

  // GO FISHING
  const g = shopCardRect(GO_INDEX());
  const goSel = state.shopSel === GO_INDEX();
  ctx.fillStyle = goSel ? "rgba(124, 232, 164, 0.22)" : "rgba(10, 30, 52, 0.95)";
  roundRect(g.x, g.y, g.w, g.h, 16); ctx.fill();
  ctx.strokeStyle = goSel ? "#ffdf6b" : "rgba(190,233,255,0.28)";
  ctx.lineWidth = goSel ? 3 : 2;
  roundRect(g.x, g.y, g.w, g.h, 16); ctx.stroke();
  if (goSel) drawSelGlow(g);
  const pulse = goSel ? 0.7 + Math.sin(state.time * 5) * 0.3 : 1;
  ctx.save(); ctx.globalAlpha = pulse;
  text("GO FISHING", g.x + g.w / 2, g.y + 43, 30, "#ffffff", "center", 800);
  ctx.restore();

  // Recommended-card highlight — drawn last, on top of whichever card it
  // points at, so it reads clearly even when that card isn't the one the
  // keyboard cursor currently has selected (those are two independently-true
  // facts about a card and need two distinct looks: gold ring = "selected",
  // this soft cyan ring = "recommended"). A single post-pass here is simpler
  // than threading a "is this the recommended one" flag through every
  // card-drawing block above.
  //
  // The label naming *what's* recommended lives in the header, centered
  // under the wallet block, instead of floating above the card itself — an
  // earlier version floated it above the card and it collided with the
  // "GEAR — always on" section label whenever a row-0 gear card was the
  // recommendation (verified visually, not just reasoned about). A fixed
  // header position has no such row-dependent collision risk. (Previously
  // anchored off the now-removed savings-priority toggle's rect —
  // remove-shop-savings-priority — this now anchors directly off the
  // wallet block's own position/size instead.)
  {
    const rec = recommendedShopCard();
    const rr = shopCardRect(rec);
    ctx.save();
    ctx.strokeStyle = "rgba(120,200,255,0.65)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    roundRect(rr.x - 4, rr.y - 4, rr.w + 8, rr.h + 8, 18); ctx.stroke();
    ctx.restore();

    const recName = rec === REEF_INDEX() ? "The Reef"
                   : rec === CHANNEL_INDEX() ? "Deep Channel"
                   : rec === GO_INDEX() ? ""
                   : rec < UPGRADES.length ? UPGRADES[rec]!.name
                   : SKILLS[rec - UPGRADES.length]?.name ?? "";
    if (recName) {
      text("★ " + recName, CONFIG.VW / 2, 102 + 34 + 16, 13, "#8fd4ff", "center", 700);
    }
  }

  text(PROMPTS.shop + "   ·   L logbook (" + achievedCount() + "/" + ACHIEVEMENTS.length + ")",
       CONFIG.VW / 2, CONFIG.VH - 6, 17, "rgba(207,233,255,0.6)", "center", 500);
}

/* Split out from drawHelp() so it can run unclipped and cover the full
   visible world width instead of stopping at the old fixed CONFIG.VW
   boundary (extend-help-settings-scrim). Help can open over ANY phase (the
   H key has no phase restriction, unlike Settings), so — same lesson as
   drawLogbookScrim() — this has to be called from render() AFTER all normal
   phase content (HUD, dock, title, etc.) has drawn, not grouped with the
   early drawSky()/drawTitleScrim()/drawShopScrim() calls, or that content
   would draw on top of this and poke through. */
export function drawHelpScrim(): void {
  if (!state.helpOpen) return;
  const wb = worldBounds();
  ctx.fillStyle = "#04090f";                 // opaque: a full reference screen, not a HUD
                                             // — at 0.86 the title type bled through
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}

export function drawHelp(): void {
  if (!state.helpOpen) return;
  // Background is drawn by drawHelpScrim() now — see its doc comment for why
  // it has to run at a specific point in render(), not just "early".
  const w = 720, h = howToPanelHeight();
  drawHowToPanel((CONFIG.VW - w) / 2, 40, w, "HOW TO PLAY");
  const tiers = ["Easy", "Fair", "Tricky", "Tough", "Brutal", "Monstrous"] as const;
  text("Difficulty rises with value and with weight:", CONFIG.VW / 2, 40 + h + 40,
       17, "rgba(207,233,255,0.65)", "center", 500);
  font(18, 700);
  let tw = 0;
  tiers.forEach((t) => { tw += ctx.measureText(t).width + 26; });
  let tx = CONFIG.VW / 2 - tw / 2;
  tiers.forEach((t) => {
    text(t, tx, 40 + h + 70, 18, tierColor(t), "left", 700);
    tx += ctx.measureText(t).width + 26;
  });
  const pulse = 0.55 + Math.sin(state.time * 3) * 0.45;
  ctx.save(); ctx.globalAlpha = pulse;
  text("H or tap to close", CONFIG.VW / 2, CONFIG.VH - 16, 22, "#ffffff", "center", 700);
  ctx.restore();
}

/* ---------------------------- ⚙ SETTINGS -------------------------------- */
/* The accessibility overlay opened from settingsButtonRect() above. Same
   "own boolean, opaque full-screen, frozen underneath" shape as drawHelp()
   just above, but with one deliberate difference: drawHelp()/the logbook
   close on H/L or (for the logbook) an explicit tab-aware click; this closes
   ONLY via settingsCloseRect() or Escape (see boot.ts) — never on an
   incidental click anywhere else in the panel. That is a lesson learned
   earlier this session: the logbook used to close on any click inside it,
   which read as broken once its Tank tab invited clicking around to watch
   the fish. This panel has clickable rows too (the three toggles below), so
   the same mistake is just as reachable here if a stray click were allowed
   to fall through to "close." */

// Card metrics, same pattern as gameOverCardMetrics() (render.ts): height is
// a sum of known content-block heights rather than a fixed full-screen span,
// so the card hugs its own content instead of floating loose on an empty
// backdrop (see the redesign-settings-card change). Settings' content is
// always exactly the same three rows, so unlike gameOverCardMetrics() there's
// no conditional sizing here — just the same additive shape, for the same
// "one place this can never drift out of sync" reason.
const SETTINGS_CARD_PAD = 32;      // top and bottom padding inside the card
const SETTINGS_TITLE_BLOCK_H = 90; // title + subtitle + gap down to the first row
const SETTINGS_ROW_H = 64, SETTINGS_ROW_GAP = 18, SETTINGS_ROW_COUNT = 4;
const SETTINGS_ROWS_H = SETTINGS_ROW_H * SETTINGS_ROW_COUNT + SETTINGS_ROW_GAP * (SETTINGS_ROW_COUNT - 1);
const SETTINGS_FOOTER_GAP = 24;
const SETTINGS_FOOTER_H = 30;
const SETTINGS_ROW_INSET = 32;     // rows sit inset from the card's own edges, not flush with them

function settingsCardMetrics(): { x: number; y: number; w: number; h: number } {
  const w = 640;
  const h = SETTINGS_CARD_PAD + SETTINGS_TITLE_BLOCK_H + SETTINGS_ROWS_H +
            SETTINGS_FOOTER_GAP + SETTINGS_FOOTER_H + SETTINGS_CARD_PAD;
  return { x: (CONFIG.VW - w) / 2, y: (CONFIG.VH - h) / 2 - 8, w, h };
}

/** One rect per row — same "one rect, drawing and hit-testing agree" pattern
    as every other toggle in this file. Row 0: colorblind palette. Row 1:
    reduce screen shake. Row 2: HUD text size (three pills, not one). Rows sit
    inset from the card's own left/right edges (SETTINGS_ROW_INSET), not
    spanning its full width. */
export function settingsRowRect(i: number): { x: number; y: number; w: number; h: number } {
  const c = settingsCardMetrics();
  const rowsTop = c.y + SETTINGS_CARD_PAD + SETTINGS_TITLE_BLOCK_H;
  return { x: c.x + SETTINGS_ROW_INSET, y: rowsTop + i * (SETTINGS_ROW_H + SETTINGS_ROW_GAP),
           w: c.w - SETTINGS_ROW_INSET * 2, h: SETTINGS_ROW_H };
}

/** The ON/OFF pill for rows 0 (colorblind) and 1 (reduce shake) — right-
    aligned within the row, clear of the row's own label/description text
    which sits left-aligned starting at the row's own x. */
export function settingsTogglePillRect(row: number): { x: number; y: number; w: number; h: number } {
  const r = settingsRowRect(row);
  const w = 110, h = 36;
  return { x: r.x + r.w - 40 - w, y: r.y + (r.h - h) / 2, w, h };
}

export const HUD_SCALE_LABELS: Record<HudScale, string> = { 0.85: "SMALL", 1: "NORMAL", 1.2: "LARGE" };

/** The three HUD-scale pills on row 2, one per HUD_SCALE_STEPS entry, laid
    out right-to-left of the row the same way the single toggle pill above
    is, just three of them side by side instead of one. `step` is an index
    into HUD_SCALE_STEPS, not the scale value itself. */
export function settingsScalePillRect(step: number): { x: number; y: number; w: number; h: number } {
  const r = settingsRowRect(2);
  const w = 90, h = 36, gap = 10;
  const totalW = w * HUD_SCALE_STEPS.length + gap * (HUD_SCALE_STEPS.length - 1);
  const startX = r.x + r.w - 40 - totalW;
  return { x: startX + step * (w + gap), y: r.y + (r.h - h) / 2, w, h };
}

/** The panel's own close button — top-right corner of the card itself
    (settingsCardMetrics()), clear of the centered "⚙ SETTINGS" title (which
    sits at the card's own horizontal center, well inside this button's
    x-range on paper, but the title's actual glyph run is far narrower than
    the card and centered, so it never reaches this corner). */
export function settingsCloseRect(): { x: number; y: number; w: number; h: number } {
  const c = settingsCardMetrics();
  return { x: c.x + c.w - 44 - 20, y: c.y + 20, w: 44, h: 34 };
}

/** The shared "rounded pill: fill, stroke, centered label" shape behind every
    toggle-like control in the Settings panel — the plain ON/OFF pills
    (colorblind, reduce shake, mute music) AND the three HUD-scale pills
    below, which used to hand-draw the exact same shape inline with only
    their colors/label differing (codebase-cleanup-audit-fixes). `opts` lets
    a caller override the "on" look and the label; defaults reproduce the
    original ON/OFF green exactly, so every existing call site is unchanged. */
function drawSettingsToggle(
  r: { x: number; y: number; w: number; h: number }, on: boolean,
  opts?: { label?: string; onFill?: string; onColor?: string; size?: number }
): void {
  const label = opts?.label ?? (on ? "ON" : "OFF");
  const onFill = opts?.onFill ?? "rgba(124, 232, 164, 0.20)";
  const onColor = opts?.onColor ?? "#7ce8a4";
  const size = opts?.size ?? 15;
  ctx.fillStyle = on ? onFill : "rgba(255,255,255,0.08)";
  roundRect(r.x, r.y, r.w, r.h, r.h / 2); ctx.fill();
  ctx.strokeStyle = on ? onColor : "rgba(207,233,255,0.35)"; ctx.lineWidth = 1.5;
  roundRect(r.x, r.y, r.w, r.h, r.h / 2); ctx.stroke();
  text(label, r.x + r.w / 2, r.y + r.h / 2 + 5, size, on ? onColor : "#ffffff", "center", 800);
}

// Same "measure at the target size, shrink to fit if needed, floor at a
// legible minimum" approach as chalFit() (render-hud.ts) — the blurb
// line has no fixed length (it varies per row) and the row is a fixed
// single-line height, so shrinking beats wrapping here, same reasoning that
// applied to the challenge chips. Both share fitFontSize() (render-scene.ts).
const SETTINGS_BLURB_MIN_SIZE = 11;

function settingsBlurbSize(str: string, maxW: number): number {
  return fitFontSize(str, maxW, 14, SETTINGS_BLURB_MIN_SIZE, 500);
}

function drawSettingsRowLabel(row: number, head: string, blurb: string, maxBlurbW: number): void {
  const r = settingsRowRect(row);
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(190,233,255,0.16)"; ctx.lineWidth = 1.5;
  roundRect(r.x, r.y, r.w, r.h, 14); ctx.stroke();
  text(head, r.x + 22, r.y + 26, 17, "#ffffff", "left", 700);
  const blurbSize = settingsBlurbSize(blurb, maxBlurbW);
  text(blurb, r.x + 22, r.y + 47, blurbSize, "rgba(216,232,246,0.75)", "left", 500);
}

/* Split out from drawSettings() for the same reason as drawHelpScrim() above
   (extend-help-settings-scrim) — even though Settings can only ever open
   during the title screen, drawTitle() still draws its own buttons/text
   unconditionally whenever state.phase === "ready", regardless of
   settingsOpen, so this scrim still needs to run AFTER drawTitle() to cover
   it — the same "modal on top of already-drawn content" situation as Help,
   not the simpler one drawTitleScrim()/drawShopScrim() are in. */
export function drawSettingsScrim(): void {
  if (!state.settingsOpen) return;
  const wb = worldBounds();
  // Translucent wash + an opaque card on top — same visual language as
  // drawGameOver() (render.ts), reused here instead of drawHelp()'s flat
  // opaque full-screen treatment, so a short options list reads as one
  // deliberate card instead of floating loose on an empty screen.
  ctx.fillStyle = "rgba(3, 10, 20, 0.76)";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}

export function drawSettings(): void {
  if (!state.settingsOpen) return;
  // Background is drawn by drawSettingsScrim() now — see its doc comment.

  const c = settingsCardMetrics();
  ctx.fillStyle = "rgba(8, 22, 40, 0.95)";
  roundRect(c.x, c.y, c.w, c.h, 22); ctx.fill();
  ctx.strokeStyle = "rgba(190, 233, 255, 0.35)"; ctx.lineWidth = 2;
  roundRect(c.x, c.y, c.w, c.h, 22); ctx.stroke();

  const cx = c.x + c.w / 2;
  text("⚙ SETTINGS", cx, c.y + SETTINGS_CARD_PAD + 30, 34, "#ffffff", "center", 800);
  text("Accessibility options — saved automatically", cx, c.y + SETTINGS_CARD_PAD + 58, 16,
       "rgba(207,233,255,0.6)", "center", 500);

  const close = settingsCloseRect();
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  roundRect(close.x, close.y, close.w, close.h, 10); ctx.fill();
  ctx.strokeStyle = "rgba(207,233,255,0.4)"; ctx.lineWidth = 1.5;
  roundRect(close.x, close.y, close.w, close.h, 10); ctx.stroke();
  text("✕", close.x + close.w / 2, close.y + close.h / 2 + 6, 18, "#ffffff", "center", 800);

  // Available blurb width stops 12px short of whichever pill(s) sit to the
  // right of that row — rows 0/1 have one 110px toggle, row 2 has three 90px
  // pills, so each row's limit is measured from its own actual pill rect
  // rather than a single shared constant (see fix-settings-blurb-overlap).
  const BLURB_TEXT_X = 22, BLURB_GAP = 12;

  drawSettingsRowLabel(0, "COLORBLIND-SAFE COLORS",
    "Swaps the tier and reel colors for a colorblind-safe palette.",
    settingsTogglePillRect(0).x - (settingsRowRect(0).x + BLURB_TEXT_X) - BLURB_GAP);
  drawSettingsToggle(settingsTogglePillRect(0), state.settings.colorblind);

  drawSettingsRowLabel(1, "REDUCE SCREEN SHAKE",
    "Dampens the camera shake from a big fish's lunge during a fight.",
    settingsTogglePillRect(1).x - (settingsRowRect(1).x + BLURB_TEXT_X) - BLURB_GAP);
  drawSettingsToggle(settingsTogglePillRect(1), state.settings.reduceShake);

  drawSettingsRowLabel(2, "HUD TEXT SIZE", "Scales the score, timer, and prompt text.",
    settingsScalePillRect(0).x - (settingsRowRect(2).x + BLURB_TEXT_X) - BLURB_GAP);
  HUD_SCALE_STEPS.forEach((step, i) => {
    const r = settingsScalePillRect(i);
    const on = state.settings.hudScale === step;
    drawSettingsToggle(r, on, {
      label: HUD_SCALE_LABELS[step], onFill: "rgba(255, 223, 107, 0.18)", onColor: "#ffdf6b", size: 13
    });
  });

  drawSettingsRowLabel(3, "MUTE MUSIC",
    "Silences the background music — catch and game sound effects still play.",
    settingsTogglePillRect(3).x - (settingsRowRect(3).x + BLURB_TEXT_X) - BLURB_GAP);
  drawSettingsToggle(settingsTogglePillRect(3), state.settings.muteMusic);

  const pulse = 0.55 + Math.sin(state.time * 3) * 0.45;
  ctx.save(); ctx.globalAlpha = pulse;
  text("Esc or ✕ to close", cx, c.y + c.h - SETTINGS_CARD_PAD + 4, 20, "#ffffff", "center", 700);
  ctx.restore();
}
