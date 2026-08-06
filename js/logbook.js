"use strict";

/* ------------------------------ LOGBOOK --------------------------------- */
/* Left column: every creature, how many you have landed and your personal best
   weight for it. Right column: lifetime totals and the achievement grid. Species
   you have never landed stay as a silhouette with a "?" — the logbook is itself
   something to fill in.                                                       */

function drawLogbook() {
  if (!state.logOpen) return;
  const st = state.stats;

  ctx.fillStyle = "#04090f";                 // opaque, same reason
  ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);

  text("LOGBOOK", 56, 62, 38, "#ffffff", "left", 800);
  text(st.catches + " landed  ·  " + st.lost + " lost  ·  " + st.rounds + " rounds fished",
       56, 88, 17, "rgba(207,233,255,0.7)", "left", 500);

  // On the same baseline as the totals: below it the species panel starts at
  // y = 104 and would paint straight over it.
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

  // ---- species table ----
  const colX = 56, colW = 660;
  ctx.fillStyle = "rgba(8, 22, 40, 0.85)";
  roundRect(colX, 104, colW, 596, 16); ctx.fill();
  ctx.strokeStyle = "rgba(190,233,255,0.22)"; ctx.lineWidth = 2;
  roundRect(colX, 104, colW, 596, 16); ctx.stroke();

  text("CAUGHT",   colX + 470, 130, 14, "rgba(207,233,255,0.55)", "center", 700);
  text("HEAVIEST", colX + 580, 130, 14, "rgba(207,233,255,0.55)", "center", 700);

  // Real creatures by value, junk last — the boot is not the headline act.
  const list = SPECIES.slice().sort(function (a, b) {
    if (a.junk !== b.junk) return a.junk ? 1 : -1;
    return a.points - b.points;
  });
  // Row spacing shrinks to fit the roster within the panel — 34px was tuned for
  // 16 species; the same formula keeps that exact spacing at 16 and only
  // compresses once the roster grows past it, so old screenshots stay accurate.
  const rowH = Math.min(34, (686 - 152) / Math.max(1, list.length - 1));
  const iconCap = rowH * (46 / 34);
  list.forEach(function (sp, i) {
    const rec = st.species[sp.id] || { count: 0, heaviest: 0 };
    const got = rec.count > 0;
    const ry = 152 + i * rowH;

    const shape = { x: colX + 62, y: ry, dir: 1, species: sp, sizeT: 0.5,
                    bodyPhase: state.time * 2 + i, finPhase: state.time * 3 + i, puff: 0 };
    if (got) drawCreature(shape, 1, Math.min(iconCap, sp.length * 0.5));
    // never landed — a shape you have yet to name
    else drawShadow(shape, 0.22, Math.min(iconCap, sp.length * 0.5));

    text(got ? sp.name : "? ? ?", colX + 108, ry + 6, 17,
         got ? "#ffffff" : "rgba(207,233,255,0.35)", "left", got ? 600 : 500);
    text(got ? String(rec.count) : "—", colX + 470, ry + 6, 17,
         got ? "#7ce8a4" : "rgba(207,233,255,0.3)", "center", 700);
    text(got ? fmtKg(rec.heaviest) : "—", colX + 580, ry + 6, 16,
         got ? "#ffdf6b" : "rgba(207,233,255,0.3)", "center", 600);
  });

  // ---- totals ----
  const rx = 752, rw = CONFIG.VW - rx - 56;
  ctx.fillStyle = "rgba(8, 22, 40, 0.85)";
  roundRect(rx, 104, rw, 260, 16); ctx.fill();
  ctx.strokeStyle = "rgba(190,233,255,0.22)"; ctx.lineWidth = 2;
  roundRect(rx, 104, rw, 260, 16); ctx.stroke();

  const rows = [
    ["Heaviest ever", st.heaviest > 0 ? st.heaviestName + "  " + fmtKg(st.heaviest) : "—"],
    ["Total weight landed", fmtKg(st.totalKg)],
    ["Best round", String(st.bestRound)],
    ["Best combo", "x" + (st.bestCombo || 1)],
    ["Junk hauled up", String(st.junk)],
    ["Best single catch", st.bestCatchPoints > 0 ? st.bestCatchName + "  " + st.bestCatchPoints + " pts" : "—"],
    ["Longest fight", st.longestFight > 0 ? st.longestFightName + "  " + st.longestFight.toFixed(1) + "s" : "—"],
    ["Fastest clean catch", st.fastestClean > 0 ? st.fastestCleanName + "  " + st.fastestClean.toFixed(1) + "s" : "—"]
  ];
  rows.forEach(function (r, i) {
    text(r[0], rx + 22, 140 + i * 28, 16, "rgba(207,233,255,0.65)", "left", 500);
    text(r[1], rx + rw - 22, 140 + i * 28, 16, "#ffffff", "right", 700);
  });

  // ---- achievements ----
  text("ACHIEVEMENTS  " + achievedCount() + " / " + ACHIEVEMENTS.length,
       rx, 396, 20, "#ffffff", "left", 800);

  // Two columns, sized so the whole set fits above the panel's bottom edge.
  const cols = 2, rowsN = Math.ceil(ACHIEVEMENTS.length / cols);
  const top = 408, bottom = 700, gap = 6;
  const ch = Math.min(56, (bottom - top - (rowsN - 1) * gap) / rowsN);
  const cw = (rw - 12) / cols;

  ACHIEVEMENTS.forEach(function (a, i) {
    const ax = rx + (i % cols) * (cw + 12);
    const ay = top + Math.floor(i / cols) * (ch + gap);
    const got = !!state.achieved[a.id];

    ctx.fillStyle = got ? "rgba(124, 232, 164, 0.14)" : "rgba(10, 22, 36, 0.7)";
    roundRect(ax, ay, cw, ch, 9); ctx.fill();
    ctx.strokeStyle = got ? "rgba(124,232,164,0.55)" : "rgba(190,233,255,0.14)";
    ctx.lineWidth = got ? 2 : 1.5;
    roundRect(ax, ay, cw, ch, 9); ctx.stroke();

    ctx.save();
    ctx.globalAlpha = got ? 1 : 0.45;
    text(got ? "★" : "☆", ax + 17, ay + ch / 2 + 5, 17,
         got ? "#ffdf6b" : "rgba(207,233,255,0.4)", "center", 800);
    text(a.name, ax + 32, ay + 18, 14, got ? "#ffffff" : "rgba(207,233,255,0.6)", "left", 700);
    text(a.desc, ax + 32, ay + 34, 11.5, "rgba(216,232,246,0.7)", "left", 500);
    ctx.restore();
  });

  const pulse = 0.55 + Math.sin(state.time * 3) * 0.45;
  ctx.save(); ctx.globalAlpha = pulse;
  text("L or tap to close", CONFIG.VW - 56, 62, 19, "#ffffff", "right", 700);
  ctx.restore();
}

/* A short toast when something unlocks mid-round, so you never miss it. */
function drawUnlockToast() {
  if (!state.unlockQueue.length) return;
  const u = state.unlockQueue[0];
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

function drawGameOver() {
  if (state.phase !== "over") return;
  ctx.fillStyle = "rgba(3, 10, 20, 0.76)";
  ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);

  const landed = state.round.catches.filter(function (c) { return c.landed; });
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

  text("Coins banked", x + 44, y + 336, 22, "rgba(207,233,255,0.7)", "left", 500);
  text("+" + state.earned + "  (★ " + state.coins + " total)", x + w - 44, y + 338, 24, "#ffdf6b", "right", 700);

  const p2 = 0.55 + Math.sin(state.time * 3) * 0.45;
  ctx.save(); ctx.globalAlpha = p2;
  text("Press SPACE or tap to spend it", CONFIG.VW / 2, y + h - 22, 26, "#ffffff", "center", 700);
  ctx.restore();
}

function drawPaused() {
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
function drawRotatePrompt() {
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

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#05080f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.offX, view.offY);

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
}
