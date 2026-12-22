import { ctx, canvas, view, text, font, roundRect, drawSky, drawWater, drawRain, drawDock, worldBounds, dayNight } from "./render-scene";
import { drawFish, drawLineAndHook, drawCreature, drawShadow } from "./render-creatures";
import { drawCastMeter, drawSteerPad, drawReelUI, drawReelScrim, drawHUD, drawBanner, drawEffects } from "./render-hud";
import { drawTitle, drawTitleScrim, drawShop, drawShopScrim, drawHelp, drawHelpScrim, drawSettings, drawSettingsScrim, logbookTabRect, LOGBOOK_TABS, LOGBOOK_TAB_LABELS, drawHowToPanel, drawBevelPanel } from "./render-panels";
import { CONFIG, SPECIES, ACHIEVEMENTS, ROD_COSMETICS, fmtWhen, fmtKg, COIN_FLY_DURATION, COIN_FLY_COUNT } from "./config";
import { state, currentSeason } from "./state";
import { storageOK } from "./storage";
import { clamp, lerp } from "./util";
import type { Achievement, CatchRecord } from "./types";

/* -------------------------------- RENDER --------------------------------- */
/* The render root: render() is what boot.ts's frame loop calls every tick.
   Several full-screen overlays without a dedicated screen file of their own
   live here too (the logbook, the unlock toast, game-over, paused, the
   rotate prompt) — title/shop/help/settings are "full screens" in the same
   sense but each has enough of its own layout code to earn a home in
   render-panels.ts instead; nothing here is meant to be an exhaustive list
   of every overlay in the game, just the ones that didn't need one.       */

// How much the Reduce Screen Shake setting dampens state.shakeMag at render()'s
// camera-translate read site, just below — a small fraction rather than a hard
// zero, so a lunge still tells you something happened without the full-strength
// jolt.
const REDUCED_SHAKE_MULT = 0.15;

/* ------------------------------ LOGBOOK --------------------------------- */
/* Four full-screen tabs, switched with the tab bar under the header
   (state.logTab). HOW TO PLAY: the same CAST/HUNT/JIG/FIGHT reference the H
   key opens at any time (see simplify-title-screen) — first in the tab order
   since it's what a player opening the logbook for the first time is most
   likely looking for. CREATURES: every species, how many you have landed and
   your personal best weight for it — never-landed species stay as a
   silhouette with a "?", the logbook is itself something to fill in. TANK: the
   same landed species, but swimming freely and continuously — pure delight,
   no data, distinct from CREATURES' static table. ACHIEVEMENTS: lifetime
   totals plus the achievement grid, since both are about lifetime
   accomplishment.                                                            */

const LOGBOOK_BODY_TOP = 140, LOGBOOK_BODY_BOTTOM = 700;
const LOGBOOK_LEFT = 56, LOGBOOK_RIGHT = CONFIG.VW - 56;

function drawLogbookHeader(): void {
  const st = state.stats;

  text("LOGBOOK", 56, 62, 38, "#ffffff", "left", 800);
  text(st.catches + " landed  ·  " + st.lost + " lost  ·  " + st.rounds + " rounds fished",
       56, 88, 17, "rgba(207,233,255,0.7)", "left", 500);

  const ses = state.session;
  const sessionLine = "   ·   this session: " + ses.catches + " landed, " + ses.points + " pts";
  font(17, 500);
  const totalsW = ctx.measureText(st.catches + " landed  ·  " + st.lost + " lost  ·  " +
                                  st.rounds + " rounds fished").width;
  text(sessionLine, 56 + totalsW, 88, 15, "rgba(124,232,164,0.9)", "left", 700);
  text(storageOK ? ("session " + ses.n + "  ·  saved automatically" +
                    (ses.lastPlayed ? "  ·  last visit " + fmtWhen(ses.lastPlayed) : ""))
                 : "STORAGE BLOCKED — this session will not be saved",
       CONFIG.VW - 56, 88, 15,
       storageOK ? "rgba(207,233,255,0.5)" : "#ff9d9d", "right", 600);

  LOGBOOK_TABS.forEach((tab) => {
    const r = logbookTabRect(tab);
    const active = state.logTab === tab;
    ctx.fillStyle = active ? "rgba(255,223,107,0.14)" : "rgba(10,22,36,0.6)";
    roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = active ? "#ffdf6b" : "rgba(190,233,255,0.22)";
    ctx.lineWidth = active ? 3 : 1.5;
    roundRect(r.x, r.y, r.w, r.h, 10); ctx.stroke();
    text(LOGBOOK_TAB_LABELS[tab], r.x + r.w / 2, r.y + r.h / 2 + 6,
         16, active ? "#ffdf6b" : "rgba(207,233,255,0.55)", "center", active ? 800 : 600);
  });

  const pulse = 0.55 + Math.sin(state.time * 3) * 0.45;
  ctx.save(); ctx.globalAlpha = pulse;
  text("L or tap to close", CONFIG.VW - 56, 62, 19, "#ffffff", "right", 700);
  ctx.restore();
}

/* Real creatures by value, junk last — the boot is not the headline act. Split
   down the middle into two side-by-side columns so a growing roster adds rows
   to both at once instead of stretching one long list. */
function drawLogbookCreatures(): void {
  const st = state.stats;
  const list = SPECIES.slice().sort((a, b) => {
    if (a.junk !== b.junk) return a.junk ? 1 : -1;
    return a.points - b.points;
  });
  const half = Math.ceil(list.length / 2);
  const groups = [list.slice(0, half), list.slice(half)];

  const gap = 28, colW = (LOGBOOK_RIGHT - LOGBOOK_LEFT - gap) / 2;
  const cols = [LOGBOOK_LEFT, LOGBOOK_LEFT + colW + gap];
  const maxRows = Math.max(groups[0]!.length, groups[1]!.length);
  // Row layout has to keep every icon — including its up-to-±0.05L idle bob,
  // see drawCreatureSprite() — fully inside the panel, not just fit row
  // CENTERS between two fixed margins. That's what let the last row's icon
  // clip through the panel's bottom edge once the roster grew past ~12
  // rows/column (fix-logbook-creatures-row-overflow). K reserves a fraction
  // of rowH above and below each row's center for the icon; 0.65 comfortably
  // covers the worst-case sprite extent (L/2 + 0.05L = 0.55*iconCap =
  // 0.5775*rowH) with headroom for non-sprite silhouette/fin shapes that can
  // run a bit larger.
  const TOP = LOGBOOK_BODY_TOP + 42, BOTTOM = LOGBOOK_BODY_BOTTOM - 6, K = 0.65;
  // 46px is the comfortable spacing this layout is designed for; it only
  // starts compressing once a column needs more rows than that leaves room for.
  const rowH = Math.min(46, (BOTTOM - TOP) / (maxRows - 1 + 2 * K));
  const rowsTop = TOP + K * rowH;
  // Icons scale with the row spacing itself, capped just past it — at the ideal
  // 46px this reads the same as before; once rows compress under a much bigger
  // roster the icons shrink with them instead of bleeding into the next row.
  const iconCap = rowH * 1.05;

  groups.forEach((group, gi) => {
    const colX = cols[gi]!;
    ctx.fillStyle = "rgba(8, 22, 40, 0.85)";
    roundRect(colX, LOGBOOK_BODY_TOP, colW, LOGBOOK_BODY_BOTTOM - LOGBOOK_BODY_TOP, 16); ctx.fill();
    ctx.strokeStyle = "rgba(190,233,255,0.22)"; ctx.lineWidth = 2;
    roundRect(colX, LOGBOOK_BODY_TOP, colW, LOGBOOK_BODY_BOTTOM - LOGBOOK_BODY_TOP, 16); ctx.stroke();

    text("CAUGHT",   colX + 406, LOGBOOK_BODY_TOP + 30, 14, "rgba(207,233,255,0.55)", "center", 700);
    text("HEAVIEST", colX + 500, LOGBOOK_BODY_TOP + 30, 14, "rgba(207,233,255,0.55)", "center", 700);

    group.forEach((sp, i) => {
      const rec = st.species[sp.id] || { count: 0, heaviest: 0, kg: 0 };
      const got = rec.count > 0;
      const ry = rowsTop + i * rowH;

      const shape = { x: colX + 54, y: ry, dir: 1, species: sp, sizeT: 0.5,
                      bodyPhase: state.time * 2 + i, finPhase: state.time * 3 + i, puff: 0 };
      if (got) drawCreature(shape, 1, Math.min(iconCap, sp.length * 0.5));
      // never landed — a shape you have yet to name
      else drawShadow(shape, 0.22, Math.min(iconCap, sp.length * 0.5));

      text(got ? sp.name : "? ? ?", colX + 94, ry + 6, 17,
           got ? "#ffffff" : "rgba(207,233,255,0.35)", "left", got ? 600 : 500);
      text(got ? String(rec.count) : "—", colX + 406, ry + 6, 17,
           got ? "#7ce8a4" : "rgba(207,233,255,0.3)", "center", 700);
      text(got ? fmtKg(rec.heaviest) : "—", colX + 500, ry + 6, 16,
           got ? "#ffdf6b" : "rgba(207,233,255,0.3)", "center", 600);
    });
  });
}

// Cosmetic rod/line color row, appended below the personal-records cells
// inside the same panel (drawLogbookAchievements() below adds this height to
// the panel's own stripH, so nothing else in that function had to move).
const ROD_COSMETIC_BAND_H = 64;
const ROD_CHIP_GAP = 10;

// One rect, used by both drawing and boot.ts's hit test, so they cannot
// disagree — same shape as titleShopRect()/baitChipRect() elsewhere. Derives
// its top purely from the fixed constants drawLogbookAchievements() itself
// uses (LOGBOOK_BODY_TOP as stripTop, 140 as statsH), rather than taking
// parameters, so a caller can never pass a stale/mismatched position.
function rodCosmeticBand(): { top: number; w: number } {
  return { top: LOGBOOK_BODY_TOP + 140, w: LOGBOOK_RIGHT - LOGBOOK_LEFT };
}

export function rodCosmeticChipRect(i: number): { x: number; y: number; w: number; h: number } {
  const { top, w: bandW } = rodCosmeticBand();
  const n = ROD_COSMETICS.length;
  const w = (bandW - (n - 1) * ROD_CHIP_GAP) / n;
  // 20px clear of `top` — the "ROD COLOR" label (drawn at top+14) sits above
  // this, in the same 20px, rather than the chips starting right at the
  // band's own top edge and colliding with the personal-records row above it.
  return { x: LOGBOOK_LEFT + i * (w + ROD_CHIP_GAP), y: top + 20, w, h: ROD_COSMETIC_BAND_H - 24 };
}

// Skips locked entries entirely (no rect returned as a hit) — an achievement
// not yet earned should never be selectable, not even by a lucky click.
export function rodCosmeticChipAt(vx: number, vy: number): number {
  for (let i = 0; i < ROD_COSMETICS.length; i++) {
    const c = ROD_COSMETICS[i]!;
    const unlocked = !c.achievementId || !!state.achieved[c.achievementId];
    if (!unlocked) continue;
    const r = rodCosmeticChipRect(i);
    if (vx >= r.x && vx <= r.x + r.w && vy >= r.y && vy <= r.y + r.h) return i;
  }
  return -1;
}

function drawRodCosmeticChips(): void {
  const { top } = rodCosmeticBand();
  text("ROD COLOR", LOGBOOK_LEFT + 22, top + 14, 12, "rgba(207,233,255,0.5)", "left", 700);

  ROD_COSMETICS.forEach((c, i) => {
    const r = rodCosmeticChipRect(i);
    const unlocked = !c.achievementId || !!state.achieved[c.achievementId];
    const selected = state.rodCosmetic === c.id;

    ctx.save();
    if (!unlocked) ctx.globalAlpha = 0.45;
    ctx.fillStyle = selected ? "rgba(255,223,107,0.14)" : "rgba(10,22,36,0.6)";
    roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? "#ffdf6b" : "rgba(190,233,255,0.22)";
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(r.x, r.y, r.w, r.h, 10); ctx.stroke();

    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + 15, 8, 0, Math.PI * 2);
    ctx.fillStyle = unlocked ? c.rodColor : "rgba(150,160,172,0.5)";
    ctx.fill();

    text(unlocked ? c.name : "🔒", r.x + r.w / 2, r.y + r.h - 7, 12,
         unlocked ? (selected ? "#ffdf6b" : "rgba(207,233,255,0.8)") : "rgba(207,233,255,0.45)",
         "center", 600);
    ctx.restore();
  });
}

/* Personal records as a strip across the top, then the achievement grid
   filling the rest of the tab at full width — both are lifetime accomplishment,
   so they now share one screen instead of a cramped side panel each. */
function drawLogbookAchievements(achievements?: Achievement[]): void {
  const st = state.stats;
  const list = achievements || ACHIEVEMENTS;
  const stripTop = LOGBOOK_BODY_TOP;
  // The panel's original height, still used for every personal-record cell
  // measurement below exactly as before — the ROD COLOR band appended under
  // it (ROD_COSMETIC_BAND_H) is extra room tacked onto the bottom of the same
  // panel, not room carved out of it, so none of that existing math moves.
  const statsH = 140;
  const stripH = statsH + ROD_COSMETIC_BAND_H;
  const stripW = LOGBOOK_RIGHT - LOGBOOK_LEFT;

  ctx.fillStyle = "rgba(8, 22, 40, 0.85)";
  roundRect(LOGBOOK_LEFT, stripTop, stripW, stripH, 16); ctx.fill();
  ctx.strokeStyle = "rgba(190,233,255,0.22)"; ctx.lineWidth = 2;
  roundRect(LOGBOOK_LEFT, stripTop, stripW, stripH, 16); ctx.stroke();
  text("PERSONAL RECORDS", LOGBOOK_LEFT + 22, stripTop + 28, 16, "rgba(207,233,255,0.6)", "left", 700);

  const rows: [string, string][] = [
    ["Heaviest ever", st.heaviest > 0 ? st.heaviestName + "  " + fmtKg(st.heaviest) : "—"],
    ["Total weight landed", fmtKg(st.totalKg)],
    ["Best round", String(st.bestRound)],
    ["Best combo", "x" + (st.bestCombo || 1)],
    ["Junk hauled up", String(st.junk)],
    ["Best single catch", st.bestCatchPoints > 0 ? st.bestCatchName + "  " + st.bestCatchPoints + " pts" : "—"],
    ["Longest fight", st.longestFight > 0 ? st.longestFightName + "  " + st.longestFight.toFixed(1) + "s" : "—"],
    ["Fastest clean catch", st.fastestClean > 0 ? st.fastestCleanName + "  " + st.fastestClean.toFixed(1) + "s" : "—"]
  ];
  const gCols = 4, gGap = 16;
  const cellW = (stripW - 44 - (gCols - 1) * gGap) / gCols;
  const cellTop = stripTop + 44, cellH = (statsH - 44 - 12 - gGap) / 2;
  rows.forEach((r, i) => {
    const cx = LOGBOOK_LEFT + 22 + (i % gCols) * (cellW + gGap);
    const cy = cellTop + Math.floor(i / gCols) * (cellH + gGap);
    text(r[0], cx, cy + 14, 12, "rgba(207,233,255,0.55)", "left", 600);
    text(r[1], cx, cy + 36, 18, "#ffffff", "left", 700);
  });

  drawRodCosmeticChips();

  const gridTop = stripTop + stripH + 34, gridBottom = LOGBOOK_BODY_BOTTOM;
  text("ACHIEVEMENTS  " + list.filter((a) => state.achieved[a.id]).length +
       " / " + list.length, LOGBOOK_LEFT, gridTop - 14, 20, "#ffffff", "left", 800);

  const cols = 3, rowsN = Math.ceil(list.length / cols), gap = 10;
  const rowsTop = gridTop + 14;
  // 60px is the comfortable card height this grid is designed for; only a
  // roster far beyond today's 25 achievements would push it below that.
  const ch = Math.min(60, (gridBottom - rowsTop - (rowsN - 1) * gap) / rowsN);
  const cw = (stripW - (cols - 1) * 12) / cols;

  list.forEach((a, i) => {
    const ax = LOGBOOK_LEFT + (i % cols) * (cw + 12);
    const ay = rowsTop + Math.floor(i / cols) * (ch + gap);
    const got = !!state.achieved[a.id];

    ctx.fillStyle = got ? "rgba(124, 232, 164, 0.14)" : "rgba(10, 22, 36, 0.7)";
    roundRect(ax, ay, cw, ch, 9); ctx.fill();
    ctx.strokeStyle = got ? "rgba(124,232,164,0.55)" : "rgba(190,233,255,0.14)";
    ctx.lineWidth = got ? 2 : 1.5;
    roundRect(ax, ay, cw, ch, 9); ctx.stroke();

    ctx.save();
    ctx.globalAlpha = got ? 1 : 0.45;
    text(got ? "★" : "☆", ax + 20, ay + ch / 2 + 5, 18,
         got ? "#ffdf6b" : "rgba(207,233,255,0.4)", "center", 800);
    // Below a legible floor there is no room for both lines — show the name
    // only rather than letting it collide with the description below it.
    if (ch >= 40) {
      text(a.name, ax + 38, ay + ch / 2 - 8, 15, got ? "#ffffff" : "rgba(207,233,255,0.6)", "left", 700);
      text(a.desc, ax + 38, ay + ch / 2 + 11, 12, "rgba(216,232,246,0.7)", "left", 500);
    } else {
      text(a.name, ax + 38, ay + ch / 2 + 5, 14, got ? "#ffffff" : "rgba(207,233,255,0.6)", "left", 700);
    }
    ctx.restore();
  });
}

/* TANK: every species you've actually landed swims freely and continuously —
   a delight/flare screen, distinct from CREATURES' static data table above.
   Motion is a closed-form function of state.time plus each species' own list
   index and speed stat — no persisted per-frame velocity, the same trick
   used elsewhere to idle-animate bodyPhase/finPhase from state.time alone,
   just with a wandering x/y layered on top.
   Each species gets its own horizontal lane (so distinct fish never stack on
   the exact same path) and drifts left-right on a sine of state.time; a
   second, slower sine bobs it up and down within its lane. dir flips with the
   sign of the x-sine's velocity (its cosine term) so the fish visually turns
   around at each end of its drift instead of sliding backwards. Bigger fish
   get a smaller amplitude, so they wander proportionally less — same
   "shrink to fit" idea as the icon-size caps elsewhere in the logbook.

   No text is drawn per lane — a per-species name + flavor label was tried
   here and removed: laneH shrinks to fit however many species are caught
   (min 50px, but only that small once the roster is large), and a two-line
   label needs more vertical room than a shrunk lane has, so the labels
   overlapped illegibly at high catch counts. Pure ambient swimming instead,
   matching this tab's original intent. */

function drawLogbookTank(): void {
  const st = state.stats;
  const list = SPECIES.filter((sp) => (st.species[sp.id]?.count || 0) > 0)
    .sort((a, b) => a.points - b.points);

  const tankW = LOGBOOK_RIGHT - LOGBOOK_LEFT;
  const tankH = LOGBOOK_BODY_BOTTOM - LOGBOOK_BODY_TOP;

  ctx.fillStyle = "rgba(8, 22, 40, 0.85)";
  roundRect(LOGBOOK_LEFT, LOGBOOK_BODY_TOP, tankW, tankH, 16); ctx.fill();
  ctx.strokeStyle = "rgba(190,233,255,0.22)"; ctx.lineWidth = 2;
  roundRect(LOGBOOK_LEFT, LOGBOOK_BODY_TOP, tankW, tankH, 16); ctx.stroke();

  if (list.length === 0) {
    // Same silhouette-and-"?" tone drawLogbookCreatures() uses for a
    // never-caught species, just centered as a whole-tank empty state.
    text("? ? ?", LOGBOOK_LEFT + tankW / 2, LOGBOOK_BODY_TOP + tankH / 2 - 14,
         30, "rgba(207,233,255,0.32)", "center", 700);
    text("nothing swims here yet — land your first catch to fill the tank",
         LOGBOOK_LEFT + tankW / 2, LOGBOOK_BODY_TOP + tankH / 2 + 20,
         16, "rgba(207,233,255,0.45)", "center", 500);
    return;
  }

  const margin = 30;
  // Ideal lane height is 50px; only a roster far bigger than today's shrinks
  // it, and shrinking is always enough to fit — same compress-when-crowded
  // pattern drawLogbookCreatures() uses for its row spacing.
  const laneH = Math.min(50, (tankH - 2 * margin) / list.length);

  const swimCenterX = LOGBOOK_LEFT + tankW / 2;

  ctx.save();
  ctx.beginPath();
  roundRect(LOGBOOK_LEFT, LOGBOOK_BODY_TOP, tankW, tankH, 16);
  ctx.clip();                    // belt-and-suspenders: keeps every fish on-panel

  list.forEach((sp, i) => {
    const iconR = Math.min(30, laneH * 0.42, sp.length * 0.42);
    const phase = i * 2.399;                   // golden-angle spacing — keeps species out of sync
    // Each species' own speed stat flavors its drift, but sp.speed is tuned
    // for the in-lake sim (tens to hundreds of px/sec) — scaled directly this
    // came out as a full lap every ~1 second, frantic for an idle tank view.
    // This range instead gives a leisurely ~7-14 second lap.
    const speed = 0.06 + (sp.speed || 1) * 0.006;
    const t = state.time * speed + phase;

    const ampX = Math.max(6, tankW / 2 - margin - iconR);
    const ampY = Math.max(2, Math.min(16, laneH / 2 - iconR));
    const laneCenterY = LOGBOOK_BODY_TOP + margin + laneH * (i + 0.5);

    const x = swimCenterX + Math.sin(t) * ampX;
    const y = laneCenterY + Math.sin(t * 0.6 + phase) * ampY;
    const dir = Math.cos(t) >= 0 ? 1 : -1;     // faces the way the sine is currently moving

    drawCreature({ x: x, y: y, dir: dir, species: sp, sizeT: 0.5,
                   bodyPhase: state.time * 2 + i, finPhase: state.time * 3 + i, puff: 0 },
                 1, iconR);
  });
  ctx.restore();
}

/* HOW TO PLAY: the exact same panel drawHelp() (render-panels.ts) shows for
   the H key, at its same 720px width — that panel's text is laid out at fixed
   offsets from its own x, not proportional to w, so stretching it to the
   logbook's full ~1168px body width would only leave dead space on the
   right rather than reflowing anything. Centered in the body area instead,
   same width the Help overlay already uses centered in the full VW. */
function drawLogbookHowTo(): void {
  const w = 720;
  drawHowToPanel(LOGBOOK_LEFT + (LOGBOOK_RIGHT - LOGBOOK_LEFT - w) / 2, LOGBOOK_BODY_TOP, w, "HOW TO PLAY");
}

/* Split out from drawLogbook() so it can run unclipped (before render()'s
   entity clip) and cover the full visible world width instead of stopping at
   the old fixed CONFIG.VW boundary (extend-logbook-scrim), same reasoning as
   drawTitleScrim()/drawShopScrim() (render-panels.ts). */
function drawLogbookScrim(): void {
  if (!state.logOpen) return;
  const wb = worldBounds();
  ctx.fillStyle = "#04090f";                 // opaque, same reason
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}

function drawLogbook(): void {
  if (!state.logOpen) return;

  // Background is drawn by drawLogbookScrim() now, unclipped and ahead of this.

  drawLogbookHeader();
  if (state.logTab === "howto") drawLogbookHowTo();
  else if (state.logTab === "achievements") drawLogbookAchievements();
  else if (state.logTab === "tank") drawLogbookTank();
  else drawLogbookCreatures();
}

/* A short toast when something unlocks mid-round, so you never miss it. */
function drawUnlockToast(): void {
  if (!state.unlockQueue.length) return;
  const u = state.unlockQueue[0]!;
  const fade = Math.min(1, Math.min(u.t / 0.3, (3.4 - u.t) / 0.5));
  if (fade <= 0) return;

  const w = 400, h = 74, x = (CONFIG.VW - w) / 2, y = 128;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.fillStyle = "rgba(12, 42, 30, 0.95)";
  roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "#7ce8a4"; ctx.lineWidth = 2;
  roundRect(x, y, w, h, 14); ctx.stroke();
  text("★", x + 32, y + 46, 26, "#ffdf6b", "center", 800);
  text((u.kind === "challenge" ? "CHALLENGE — " : "ACHIEVEMENT — ") + u.a.name,
       x + 56, y + 32, 17, "#9df3bd", "left", 800);
  text(u.a.desc, x + 56, y + 54, 14, "rgba(224,238,250,0.85)", "left", 500);
  ctx.restore();
}

// The best-scoring landed catch this round — used by the game-over screen's
// "Best catch" summary line.
export function bestLandedCatch(): CatchRecord | null {
  let best: CatchRecord | null = null;
  for (const c of state.round.catches) {
    if (c.landed && (!best || c.points > best.points)) best = c;
  }
  return best;
}

interface GameOverCardMetrics {
  x: number; y: number; w: number; h: number; bestCatch: CatchRecord | null;
}

function gameOverCardMetrics(): GameOverCardMetrics {
  const bestCatch = bestLandedCatch();
  const w = 640, h = 560, x = (CONFIG.VW - w) / 2, y = (CONFIG.VH - h) / 2 - 8;
  return { x, y, w, h, bestCatch };
}

function drawGameOver(): void {
  if (state.phase !== "over") return;
  // Background is drawn by drawGameOverScrim() now — see its doc comment.

  const landed = state.round.catches.filter((c) => c.landed);
  const m = gameOverCardMetrics();
  const bestCatch = m.bestCatch;

  const { x, y, w, h } = m;
  const cardBg = ctx.createLinearGradient(0, y, 0, y + h);
  cardBg.addColorStop(0, "#0d2135");
  cardBg.addColorStop(1, "#04101c");
  ctx.fillStyle = cardBg;
  roundRect(x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = "rgba(190, 233, 255, 0.35)"; ctx.lineWidth = 2;
  roundRect(x, y, w, h, 22); ctx.stroke();

  // Section dividers — purely cosmetic grouping of the existing rows into
  // "round result" / "records" / "reward" clusters; no row below moves to
  // make room for these, they sit in the gaps that were already there.
  ctx.strokeStyle = "rgba(190, 233, 255, 0.14)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 44, y + 240); ctx.lineTo(x + w - 44, y + 240); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 44, y + 380); ctx.lineTo(x + w - 44, y + 380); ctx.stroke();

  ctx.shadowColor = "rgba(124,232,255,0.35)"; ctx.shadowBlur = 18;
  text("TIME'S UP", CONFIG.VW / 2, y + 70, 46, "#ffffff", "center", 800);
  ctx.shadowBlur = 0;

  text("Final score",   x + 44, y + 150, 22, "rgba(207,233,255,0.7)", "left", 500);
  ctx.shadowColor = "rgba(255,223,107,0.45)"; ctx.shadowBlur = 18;
  text(String(state.round.score), x + w - 44, y + 154, 40, "#ffdf6b", "right", 800);
  ctx.shadowBlur = 0;
  text("Catches landed", x + 44, y + 210, 22, "rgba(207,233,255,0.7)", "left", 500);
  text(String(landed.length), x + w - 44, y + 212, 28, "#ffffff", "right", 700);
  let heaviest = null;
  for (const c of landed) if (!heaviest || (c.kg || 0) > (heaviest.kg || 0)) heaviest = c;

  text("🐟 Best catch", x + 44, y + 280, 22, "rgba(207,233,255,0.7)", "left", 500);
  text(bestCatch ? bestCatch.name + "  " + fmtKg(bestCatch.kg || 0) + "  (" + bestCatch.points + ")" : "—",
       x + w - 44, y + 282, 21, "#ffffff", "right", 600);
  text("Heaviest ever",  x + 44, y + 316, 20, "rgba(207,233,255,0.55)", "left", 500);
  text(state.heaviest > 0 ? state.heaviestName + "  " + fmtKg(state.heaviest) : "—",
       x + w - 44, y + 317, 19, "rgba(255,223,107,0.9)", "right", 600);
  text("All-time best", x + 44, y + 348, 22, "rgba(207,233,255,0.7)", "left", 500);
  text(String(state.best), x + w - 44, y + 350, 28, "#ffffff", "right", 700);

  if (state.newRecord) {
    const pulse = 0.55 + Math.sin(state.time * 6) * 0.45;
    ctx.save(); ctx.globalAlpha = pulse;
    text("★ NEW RECORD ★", CONFIG.VW / 2, y + 484, 26, "#ffdf6b", "center", 800);
    ctx.restore();
  }

  // Coins count up rather than jump, with a few coin marks arcing from the
  // score toward this line while they do — state.coinFlyT is reset to 0 by
  // setPhase() the moment the phase becomes "over" (see state.ts).
  const flyE = clamp(state.coinFlyT / COIN_FLY_DURATION, 0, 1);
  const flyEase = flyE * flyE * (3 - 2 * flyE);
  const shownCoins = Math.round(lerp(state.coins - state.earned, state.coins, flyEase));

  // Solid gold "chunky button" panel behind the "Coins banked" row — the
  // payoff line, given the same bevel treatment as the title screen's
  // PLAY/THE DOCK buttons instead of a faint tinted chip.
  drawBevelPanel({ x: x + 34, y: y + 400, w: w - 68, h: 48 },
    { base: "#b98a1c", face: "#ffdf6b", border: "#7a5510", radius: 14 });

  text("🪙 Coins banked", x + 44, y + 430, 22, "#12202f", "left", 600);
  text("+" + state.earned + "  (★ " + shownCoins + " total)", x + w - 44, y + 432, 24, "#12202f", "right", 800);

  if (flyE < 1) {
    const fx = x + w - 44, fy = y + 154, tx = x + w - 44, ty = y + 424;
    for (let i = 0; i < COIN_FLY_COUNT; i++) {
      const stagger = i * (0.5 / COIN_FLY_COUNT);
      const ti = clamp((flyE - stagger) / Math.max(0.001, 1 - stagger), 0, 1);
      if (ti <= 0 || ti >= 1) continue;
      const e = ti * ti * (3 - 2 * ti);
      const cx = lerp(fx, tx, e) + Math.sin(e * Math.PI) * -60;   // a little arc, not a straight line
      const cy = lerp(fy, ty, e);
      ctx.save();
      ctx.globalAlpha = Math.sin(ti * Math.PI);
      text("★", cx, cy, 22, "#ffdf6b", "center", 800);
      ctx.restore();
    }
  }

  const p2 = 0.55 + Math.sin(state.time * 3) * 0.45;
  ctx.save(); ctx.globalAlpha = p2;
  text("Press SPACE or tap to spend it", CONFIG.VW / 2, y + h - 30, 26, "#ffffff", "center", 700);
  ctx.restore();
}

function drawPaused(): void {
  if (state.phase !== "paused") return;
  // Background is drawn by drawPausedScrim() now — see its doc comment.
  text("PAUSED", CONFIG.VW / 2, CONFIG.VH / 2 - 10, 64, "#ffffff", "center", 800);
  text("The clock stopped — click back in to keep fishing",
       CONFIG.VW / 2, CONFIG.VH / 2 + 40, 24, "rgba(207,233,255,0.8)", "center", 500);
}

/* Drawn in screen space, not the virtual 1280x720 space: in portrait the
   letterboxed game is only about a quarter of the display, so a prompt drawn
   inside it would be as small as the problem it is describing. */
function drawRotatePrompt(): void {
  if (!state.needsRotate) return;
  const W = canvas.width, H = canvas.height;
  const u = Math.min(W, H) / 100;                 // one unit ≈ 1% of the short side

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#05080f";
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(W / 2, H / 2 - u * 6);

  // A phone easing from upright to landscape, so the instruction is obvious
  // without reading anything.
  const t = (Math.sin(state.time * 1.6) * 0.5 + 0.5);
  const ease = t * t * (3 - 2 * t);
  ctx.save();
  ctx.rotate(-ease * Math.PI / 2);
  ctx.strokeStyle = "#8fd4ff";
  ctx.lineWidth = Math.max(2, u * 0.7);
  ctx.lineJoin = "round";
  const pw = u * 17, ph = u * 30, r = u * 3;
  ctx.beginPath();
  ctx.moveTo(-pw / 2 + r, -ph / 2);
  ctx.arcTo(pw / 2, -ph / 2, pw / 2, ph / 2, r);
  ctx.arcTo(pw / 2, ph / 2, -pw / 2, ph / 2, r);
  ctx.arcTo(-pw / 2, ph / 2, -pw / 2, -ph / 2, r);
  ctx.arcTo(-pw / 2, -ph / 2, pw / 2, -ph / 2, r);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = "rgba(143, 212, 255, 0.18)";
  ctx.fill();
  ctx.restore();

  // Curved arrow hinting at the direction of the turn.
  ctx.strokeStyle = "rgba(255, 223, 107, 0.9)";
  ctx.lineWidth = Math.max(2, u * 0.6);
  ctx.beginPath();
  ctx.arc(0, 0, u * 26, Math.PI * 1.15, Math.PI * 1.75);
  ctx.stroke();
  const ax = Math.cos(Math.PI * 1.75) * u * 26, ay = Math.sin(Math.PI * 1.75) * u * 26;
  ctx.fillStyle = "rgba(255, 223, 107, 0.9)";
  ctx.beginPath();
  ctx.moveTo(ax + u * 2.4, ay - u * 1.2);
  ctx.lineTo(ax - u * 2.0, ay - u * 2.6);
  ctx.lineTo(ax - u * 0.6, ay + u * 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 " + (u * 5.6) + "px ui-sans-serif, -apple-system, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("Turn your device", W / 2, H / 2 + u * 26);
  ctx.fillStyle = "rgba(207,233,255,0.75)";
  ctx.font = "500 " + (u * 3.6) + "px ui-sans-serif, -apple-system, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("Dockside is played in landscape.", W / 2, H / 2 + u * 34);
  ctx.fillStyle = "rgba(124,232,164,0.85)";
  ctx.font = "600 " + (u * 3.2) + "px ui-sans-serif, -apple-system, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("Your round is paused.", W / 2, H / 2 + u * 41);
}

/* Wraps the repeated "clip to the real 1280x720 viewport, run some draws,
   undo the clip" shape render() needs at several points (fix-pillarbox-fish-
   leak and its followups) — was 4 copies of the same 4 lines, now one call
   site each (codebase-cleanup-audit-fixes). */
function withEntityClip(fn: () => void): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CONFIG.VW, CONFIG.VH);
  ctx.clip();
  fn();
  ctx.restore();
}

/* Split out from drawGameOver() so it can run unclipped and cover the full
   visible world width (codebase-cleanup-audit-fixes, same pattern as every
   other screen's scrim). Positioned in render() right after drawTitle() —
   NOT lumped in with drawHelpScrim()/drawSettingsScrim()/drawLogbookScrim()'s
   "very late" spot — because drawUnlockToast() has no phase guard and can
   show over the game-over card; today it draws after (on top of, undimmed)
   drawGameOver(), and a scrim positioned after the toast too would dim it,
   changing that. See design.md (archived under
   openspec/changes/archive/*-codebase-cleanup-audit-fixes) for the full
   reasoning. */
function drawGameOverScrim(): void {
  if (state.phase !== "over") return;
  const wb = worldBounds();
  ctx.fillStyle = "rgba(3, 10, 20, 0.76)";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}

/* Same idea, for drawPaused(). state.phase can flip to "paused" from almost
   any other phase (boot.ts's visibilitychange handler) and nothing that
   draws the live world is phase-gated against it, so this has to run after
   literally everything else this frame drew — including the logbook, if it
   happens to be open when the tab loses focus (logOpen isn't cleared by the
   pause transition). It's already the last thing drawn in render(), so this
   just needs to itself run unclipped at that same late point. */
function drawPausedScrim(): void {
  if (state.phase !== "paused") return;
  const wb = worldBounds();
  ctx.fillStyle = "rgba(3, 10, 20, 0.7)";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}

export function render(): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Safety base clear — drawSky()/drawWater() below paint the full visible
  // world width themselves (extend-backdrop-scene-into-bars) and should
  // cover every physical pixel with no gaps, but this guards against any
  // stray 1px rounding gap at the very edge.
  ctx.fillStyle = "#05080f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.offX, view.offY);

  // Camera shake, rendering-time only: a tiny decaying offset set by a lunge
  // in creatureTrait() (update.ts) and decayed there every frame. Deterministic
  // in time rather than drawn from the seeded RNG, so it never perturbs the
  // reproducible random stream game logic depends on. This never touches
  // `view` or any world coordinate — input.ts's hit-testing reads those
  // unshaken, so a shake mid-fight cannot affect what a click/tap resolves to.
  // Wraps drawSky()/drawWater() too (not just the entities below) so a lunge
  // shakes the whole picture uniformly, same as before this change.
  ctx.save();
  // Reduce Screen Shake (state.settings.reduceShake) scales the magnitude down
  // to a small fraction right here, at the one rendering-time read site, rather
  // than touching where shakeMag is set or decayed (update.ts) — the lunge
  // trigger and decay stay intact, only how visible the resulting offset is
  // changes.
  const shakeMag = state.settings.reduceShake ? state.shakeMag * REDUCED_SHAKE_MULT : state.shakeMag;
  if (shakeMag > 0.02) {
    ctx.translate(Math.sin(state.time * 53) * shakeMag,
                  Math.cos(state.time * 47) * shakeMag);
  }

  // dayNight()/currentSeason() each mix several colors from scratch and were
  // getting called independently (with identical inputs) by skyColors(),
  // waterColors() and conditionsText() — up to 3-4x this same work every
  // single frame. Computed once here instead and threaded through as
  // parameters to whatever below needs them (codebase-cleanup-audit-fixes).
  const dn = dayNight();
  const season = currentSeason();

  // drawSky()/drawWater() paint across the full visible world width — wider
  // than the real 1280x720 viewport on any non-16:9 window — so they run
  // BEFORE the entity clip below, not inside it. drawLogbookScrim() is NOT
  // called here despite being the same kind of function — see its call site
  // further down for why. drawTitleScrim()/drawShopScrim() used to run here
  // too, but that painted the dimming overlay UNDER drawDock()/the fish
  // drawn just below, so the dock and any visible fish showed through at
  // full brightness on the title/shop screens — see their own call site,
  // right after drawDock(), for the fix.
  drawSky(dn, season);
  drawWater(dn, season);

  // Clip everything below to the virtual 1280x720 viewport — on any window
  // aspect ratio other than exactly 16:9 (most real devices), the canvas
  // physically extends past the scaled/centered virtual world, and without
  // this clip, entities allowed to wander slightly outside it (e.g. fish,
  // see update.ts's xMin/xMax margin) become visible in that pillarboxed
  // dead space (fix-pillarbox-fish-leak). Split into several blocks with a
  // few things unclipped in between — drawDock() (extend-dock-to-screen-edge,
  // anchored to the visible left edge, which can be left of virtual x=0 on a
  // wide window) and this function's own scrim helpers (drawGameOverScrim()
  // etc. — see each one's own doc comment for exactly why it sits where it
  // does). Splitting keeps today's draw order intact throughout (e.g. fish
  // still drawn — and clipped — first, so they never cover the dock).
  // drawRotatePrompt() below is deliberately drawn AFTER all of this, all the
  // way outside — it's full screen-space by design (see its own doc
  // comment), and would get clipped down to the small virtual-viewport
  // rectangle if it stayed inside this scope, even after resetting to
  // identity transform (clip regions persist in device space across
  // transform changes).
  withEntityClip(() => {
    drawRain();
    drawFish();
  });

  drawDock();

  // Title/Shop's darkening overlay — unclipped, covers the full visible
  // world width, and (fix-title-shop-scrim-dock-fish-regression) has to run
  // AFTER drawDock() (and the fish/rain drawn just above it), not before —
  // otherwise the dock and any visible fish paint on TOP of the dim and show
  // at full brightness against an otherwise-dimmed scene. Each is a no-op
  // outside its own phase, so calling both unconditionally is fine. Same
  // "unclipped scrim right before its own next clipped content, but after
  // the dock" shape drawGameOverScrim() below uses.
  drawTitleScrim();
  drawShopScrim();

  // Unclipped, same reason as drawGameOverScrim() just below — covers the
  // full visible world width, not just the withEntityClip() rectangle the
  // reel panel itself is about to draw inside (extend-reel-panel-fullscreen).
  drawReelScrim();

  withEntityClip(() => {
    drawLineAndHook();
    drawEffects();
    drawCastMeter();
    drawSteerPad();
    drawReelUI();
    drawHUD(season);
    drawBanner();
    drawTitle();
  });

  drawGameOverScrim();

  withEntityClip(() => {
    drawGameOver();
    drawShop();
    drawUnlockToast();
  });

  // Help and Settings are both modals on top of whatever the current phase
  // already drew (Help can open over live gameplay — H has no phase
  // restriction; Settings can only open during the title screen, but
  // drawTitle() still draws its buttons/text unconditionally whenever
  // phase==="ready", regardless of settingsOpen) — same "must paint after
  // everything else" situation drawLogbookScrim() below is in, and for the
  // same reason: calling these early (with drawTitleScrim()/drawShopScrim())
  // would let that later-drawn content poke through on top of them
  // (extend-help-settings-scrim). They can never both be open at once, so
  // both scrims sit together here, followed by one clip for both screens'
  // (unchanged) content.
  drawHelpScrim();
  drawSettingsScrim();

  withEntityClip(() => {
    drawHelp();
    drawSettings();
  });

  // The logbook can open over ANY other phase (title, gameplay, shop —
  // KeyL toggles it regardless), and its background is specifically meant
  // to paint OVER whatever else this frame already drew above (e.g. the
  // title screen's PLAY/THE DOCK buttons) — unlike drawTitleScrim()/
  // drawShopScrim(), which only ever need to sit UNDER their own screen's
  // own foreground content, drawn later in this same function. Calling
  // drawLogbookScrim() up with those two (rather than here) let it paint
  // too early, before drawTitle() ran — the title buttons then drew on top
  // of the logbook's background and poked through (extend-logbook-scrim,
  // caught during testing). Kept unclipped so it can still cover a
  // pillarboxed edge, but positioned here — right before drawLogbook()'s
  // own (clipped) content — to preserve the original "logbook covers
  // everything drawn before it" paint order.
  drawLogbookScrim();

  withEntityClip(() => {
    drawLogbook();
  });

  // drawPausedScrim() has to run after literally everything, including the
  // logbook above (state.logOpen isn't cleared by the pause transition) —
  // see its own doc comment.
  drawPausedScrim();

  withEntityClip(() => {
    drawPaused();
  });

  ctx.restore();  // undo shake

  drawRotatePrompt();
}
