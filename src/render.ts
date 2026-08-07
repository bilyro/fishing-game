import { ctx, canvas, view, text, font, roundRect, drawSky, drawWater, drawDock } from "./render-scene";
import { drawFish, drawLineAndHook, drawCreature, drawShadow } from "./render-creatures";
import { drawCastMeter, drawSteerPad, drawReelUI, drawHUD, drawBanner, drawEffects } from "./render-hud";
import { drawTitle, drawShop, drawHelp, logbookTabRect } from "./render-panels";
import { CONFIG, SPECIES, ACHIEVEMENTS, fmtWhen, fmtKg, COIN_FLY_DURATION, COIN_FLY_COUNT } from "./config";
import { state } from "./state";
import { storageOK } from "./storage";
import { clamp, lerp } from "./util";
import type { Achievement } from "./types";

/* -------------------------------- RENDER --------------------------------- */
/* The render root: render() is what boot.ts's frame loop calls every tick, and
   every full-screen overlay lives here too (the logbook, the unlock toast,
   game-over, paused, the rotate prompt) — one place for "what draws on top
   of everything else," rather than splitting overlays across their own files
   the way the four render-*.ts files split up the in-round scene.           */

/* ------------------------------ LOGBOOK --------------------------------- */
/* Two full-screen tabs, switched with the tab bar under the header (state.logTab).
   CREATURES: every species, how many you have landed and your personal best
   weight for it — never-landed species stay as a silhouette with a "?", the
   logbook is itself something to fill in. ACHIEVEMENTS: lifetime totals plus
   the achievement grid, since both are about lifetime accomplishment.        */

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

  (["creatures", "achievements"] as const).forEach((tab) => {
    const r = logbookTabRect(tab);
    const active = state.logTab === tab;
    ctx.fillStyle = active ? "rgba(255,223,107,0.14)" : "rgba(10,22,36,0.6)";
    roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = active ? "#ffdf6b" : "rgba(190,233,255,0.22)";
    ctx.lineWidth = active ? 3 : 1.5;
    roundRect(r.x, r.y, r.w, r.h, 10); ctx.stroke();
    text(tab === "creatures" ? "CREATURES" : "ACHIEVEMENTS", r.x + r.w / 2, r.y + r.h / 2 + 6,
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
  const rowsTop = LOGBOOK_BODY_TOP + 54, rowsBottom = LOGBOOK_BODY_BOTTOM - 6;
  const maxRows = Math.max(groups[0]!.length, groups[1]!.length);
  // 46px is the comfortable spacing this layout is designed for; it only
  // starts compressing once a column needs more rows than that leaves room for.
  const rowH = Math.min(46, (rowsBottom - rowsTop) / Math.max(1, maxRows - 1));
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

/* Personal records as a strip across the top, then the achievement grid
   filling the rest of the tab at full width — both are lifetime accomplishment,
   so they now share one screen instead of a cramped side panel each. */
function drawLogbookAchievements(achievements?: Achievement[]): void {
  const st = state.stats;
  const list = achievements || ACHIEVEMENTS;
  const stripTop = LOGBOOK_BODY_TOP, stripH = 140;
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
  const cellTop = stripTop + 44, cellH = (stripH - 44 - 12 - gGap) / 2;
  rows.forEach((r, i) => {
    const cx = LOGBOOK_LEFT + 22 + (i % gCols) * (cellW + gGap);
    const cy = cellTop + Math.floor(i / gCols) * (cellH + gGap);
    text(r[0], cx, cy + 14, 12, "rgba(207,233,255,0.55)", "left", 600);
    text(r[1], cx, cy + 36, 18, "#ffffff", "left", 700);
  });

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

function drawLogbook(): void {
  if (!state.logOpen) return;

  ctx.fillStyle = "#04090f";                 // opaque, same reason
  ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);

  drawLogbookHeader();
  if (state.logTab === "achievements") drawLogbookAchievements();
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

function drawGameOver(): void {
  if (state.phase !== "over") return;
  ctx.fillStyle = "rgba(3, 10, 20, 0.76)";
  ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);

  const landed = state.round.catches.filter((c) => c.landed);
  let bestCatch = null;
  for (const c of landed) if (!bestCatch || c.points > bestCatch.points) bestCatch = c;

  const w = 640, h = 456, x = (CONFIG.VW - w) / 2, y = (CONFIG.VH - h) / 2 - 8;
  ctx.fillStyle = "rgba(8, 22, 40, 0.95)";
  roundRect(x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = "rgba(190, 233, 255, 0.35)"; ctx.lineWidth = 2;
  roundRect(x, y, w, h, 22); ctx.stroke();

  text("TIME'S UP", CONFIG.VW / 2, y + 66, 46, "#ffffff", "center", 800);

  text("Final score",   x + 44, y + 130, 22, "rgba(207,233,255,0.7)", "left", 500);
  text(String(state.round.score), x + w - 44, y + 134, 40, "#ffdf6b", "right", 800);
  text("Catches landed", x + 44, y + 184, 22, "rgba(207,233,255,0.7)", "left", 500);
  text(String(landed.length), x + w - 44, y + 186, 28, "#ffffff", "right", 700);
  let heaviest = null;
  for (const c of landed) if (!heaviest || (c.kg || 0) > (heaviest.kg || 0)) heaviest = c;

  text("Best catch",    x + 44, y + 232, 22, "rgba(207,233,255,0.7)", "left", 500);
  text(bestCatch ? bestCatch.name + "  " + fmtKg(bestCatch.kg || 0) + "  (" + bestCatch.points + ")" : "—",
       x + w - 44, y + 234, 21, "#ffffff", "right", 600);
  text("Heaviest ever",  x + 44, y + 262, 20, "rgba(207,233,255,0.55)", "left", 500);
  text(state.heaviest > 0 ? state.heaviestName + "  " + fmtKg(state.heaviest) : "—",
       x + w - 44, y + 263, 19, "rgba(255,223,107,0.9)", "right", 600);
  text("All-time best", x + 44, y + 288, 22, "rgba(207,233,255,0.7)", "left", 500);
  text(String(state.best), x + w - 44, y + 290, 28, "#ffffff", "right", 700);

  if (state.newRecord) {
    const pulse = 0.55 + Math.sin(state.time * 6) * 0.45;
    ctx.save(); ctx.globalAlpha = pulse;
    text("★ NEW RECORD ★", CONFIG.VW / 2, y + 388, 26, "#ffdf6b", "center", 800);
    ctx.restore();
  }

  // Coins count up rather than jump, with a few coin marks arcing from the
  // score toward this line while they do — state.coinFlyT is reset to 0 by
  // setPhase() the moment the phase becomes "over" (see state.ts).
  const flyE = clamp(state.coinFlyT / COIN_FLY_DURATION, 0, 1);
  const flyEase = flyE * flyE * (3 - 2 * flyE);
  const shownCoins = Math.round(lerp(state.coins - state.earned, state.coins, flyEase));

  text("Coins banked", x + 44, y + 336, 22, "rgba(207,233,255,0.7)", "left", 500);
  text("+" + state.earned + "  (★ " + shownCoins + " total)", x + w - 44, y + 338, 24, "#ffdf6b", "right", 700);

  if (flyE < 1) {
    const fx = x + w - 44, fy = y + 134, tx = x + w - 44, ty = y + 338;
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
  text("Press SPACE or tap to spend it", CONFIG.VW / 2, y + h - 22, 26, "#ffffff", "center", 700);
  ctx.restore();
}

function drawPaused(): void {
  if (state.phase !== "paused") return;
  ctx.fillStyle = "rgba(3, 10, 20, 0.7)";
  ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);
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

export function render(): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#05080f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.offX, view.offY);

  // Camera shake, rendering-time only: a tiny decaying offset set by a lunge
  // in creatureTrait() (update.ts) and decayed there every frame. Deterministic
  // in time rather than drawn from the seeded RNG, so it never perturbs the
  // reproducible random stream game logic depends on. This never touches
  // `view` or any world coordinate — input.ts's hit-testing reads those
  // unshaken, so a shake mid-fight cannot affect what a click/tap resolves to.
  ctx.save();
  if (state.shakeMag > 0.02) {
    ctx.translate(Math.sin(state.time * 53) * state.shakeMag,
                  Math.cos(state.time * 47) * state.shakeMag);
  }

  drawSky();
  drawWater();
  drawFish();
  drawDock();
  drawLineAndHook();
  drawEffects();
  drawCastMeter();
  drawSteerPad();
  drawReelUI();
  drawHUD();
  drawBanner();
  drawTitle();
  drawGameOver();
  drawShop();
  drawUnlockToast();
  drawHelp();
  drawLogbook();
  drawPaused();
  drawRotatePrompt();
  ctx.restore();
}
