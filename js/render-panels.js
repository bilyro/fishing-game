"use strict";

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
    body: "Something bites — you have about a second to tap and set the hook. Only when\nyou start pulling do you see what you caught. Hold to raise the yellow marker,\nrelease to let it fall, and keep it in the moving green zone. CATCH fills while\nyou are on it, STRAIN while you are off it, and a full STRAIN bar snaps the line." }
];

const HELP_FOOT = "M mutes  ·  L opens your logbook  ·  H opens this help any time — the round pauses";

function howToPanelHeight() {
  let h = 82;
  HOW_TO_PLAY.forEach(function (st) { h += 36 + st.body.split("\n").length * 21 + 16; });
  return h + 34;
}

function drawHowToPanel(x, y, w, titleText) {
  const h = howToPanelHeight();
  ctx.fillStyle = "rgba(6, 18, 34, 0.94)";
  roundRect(x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = "rgba(190, 233, 255, 0.30)"; ctx.lineWidth = 2;
  roundRect(x, y, w, h, 20); ctx.stroke();

  text(titleText, x + w / 2, y + 42, 28, "#ffffff", "center", 800);

  let ly = y + 82;
  HOW_TO_PLAY.forEach(function (st) {
    ctx.fillStyle = "rgba(120, 200, 255, 0.16)";
    ctx.beginPath(); ctx.arc(x + 44, ly + 4, 17, 0, Math.PI * 2); ctx.fill();
    text(st.n, x + 44, ly + 11, 20, "#8fd4ff", "center", 800);

    text(st.head, x + 74, ly + 12, 22, "#ffffff", "left", 800);
    font(22, 800);
    text("— " + st.key, x + 74 + ctx.measureText(st.head).width + 10, ly + 12,
         18, "#ffdf6b", "left", 600);

    const lines = st.body.split("\n");
    lines.forEach(function (line, i) {
      text(line, x + 74, ly + 36 + i * 21, 17, "rgba(216,232,246,0.88)", "left", 500);
    });
    ly += 36 + lines.length * 21 + 16;
  });

  text(HELP_FOOT, x + w / 2, y + h - 16, 16, "rgba(207,233,255,0.55)", "center", 500);
  return h;
}

// Columns grow (up to 6) to keep the roster at ~4 rows as species are added,
// so everything drawn below it in drawTitle() never has to be re-tuned by
// hand again — it was fixed at 4 columns/4 rows once, and the Deep Channel's
// 4 extra species pushed it to 5 rows, running the fixed text below straight
// into the grid.
function rosterCols() {
  const n = SPECIES.filter(function (s) { return !s.junk; }).length;
  return clamp(Math.ceil(n / 4), 4, 6);
}

function rosterStep(cols) {
  return Math.min(118, 480 / (cols - 1));
}

// Same formula drawRoster() uses internally for its own caption line — kept
// as one function so titleShopRect() and drawTitle() can position everything
// below the grid relative to wherever it actually ended, at any species count.
function rosterCaptionY(cy, rowGap) {
  const n = SPECIES.filter(function (s) { return !s.junk; }).length;
  const rows = Math.ceil(n / rosterCols());
  return cy + (rows - 1) * rowGap + 92;
}

function drawRoster(cx, cy, perRow, step, rowGap) {
  const shown = SPECIES.filter(function (s) { return !s.junk; })
                       .sort(function (a, b) { return a.points - b.points; });
  const cols = perRow || 7, sp = step || 92, rg = rowGap || 96;
  shown.forEach(function (s, i) {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, shown.length - row * cols);
    const idx = i % cols;
    const x = cx - (inRow - 1) * sp / 2 + idx * sp;
    const y = cy + row * rg;
    drawCreature({ x: x, y: y, dir: 1, species: s, sizeT: 0.5,
                   bodyPhase: state.time * 3 + i, finPhase: state.time * 5 + i, puff: 0 },
                 0.95, Math.min(58, s.length * 0.62));
    text("~" + s.points, x, y + 34, 16, "#ffdf6b", "center", 700);
    text(s.tier, x, y + 50, 13, TIER_COLOR[s.tier], "center", 600);
    text(s.weight[0] + "–" + s.weight[1] + "kg", x, y + 65, 12, "rgba(207,233,255,0.5)", "center", 500);
  });
  text("heavier fish fight harder and pay more — weight is rolled per catch",
       cx, rosterCaptionY(cy, rg), 17, "rgba(207,233,255,0.65)", "center", 500);
}

/* One rect, used by both the drawing and the tap test, so they cannot disagree. */
function titleShopRect() {
  const cx = 46 + 660 + (CONFIG.VW - 46 - 660 - 46) / 2 + 8;
  const capY = rosterCaptionY(206, 88);
  return { x: cx - 124, y: capY + 114, w: 248, h: 40 };
}

/* Same reasoning as titleShopRect(): one rect for the logbook tab bar, shared
   by drawLogbookHeader() and the pointerdown hit test. */
function logbookTabRect(tab) {
  const w = 190, h = 34, gap = 14;
  const x = tab === "achievements" ? 56 + w + gap : 56;
  return { x: x, y: 98, w: w, h: h };
}

function drawTitle() {
  if (state.phase !== "ready") return;
  ctx.fillStyle = "rgba(3, 10, 20, 0.72)";
  ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);

  text("DOCKSIDE", 56, 82, 58, "#ffffff", "left", 800);
  text("a 90-second fishing mini-game", 56, 112, 21, "rgba(207,233,255,0.75)", "left", 500);

  const panelW = 660;
  drawHowToPanel(46, 134, panelW, "HOW TO PLAY");

  const cx = 46 + panelW + (CONFIG.VW - 46 - panelW - 46) / 2 + 8;   // centre of the right column
  text("WHAT MIGHT BE DOWN THERE", cx, 172, 24, "#ffffff", "center", 800);
  const rCols = rosterCols();
  drawRoster(cx, 206, rCols, rosterStep(rCols), 88);
  const capY = rosterCaptionY(206, 88);

  text("You cannot see them swimming — you find out what you hooked when you pull.",
       cx, capY + 26, 15, "rgba(207,233,255,0.62)", "center", 500);
  text("Land catches back to back for a combo, up to x" + CONFIG.COMBO_MAX + ".",
       cx, capY + 50, 17, "#ffdf6b", "center", 600);

  if (state.best > 0) text("Best " + state.best +
    (state.heaviest > 0 ? "   ·   heaviest " + fmtKg(state.heaviest) : "") +
    (state.stats.bestCatchPoints > 0 ? "   ·   top catch " + state.stats.bestCatchPoints + " pts" : ""),
    cx, capY + 76, 16, "#ffdf6b", "center", 700);

  const pulse = 0.55 + Math.sin(state.time * 3) * 0.45;
  ctx.save(); ctx.globalAlpha = pulse;
  text("Press SPACE or tap to start", cx, capY + 102, 24, "#ffffff", "center", 800);
  ctx.restore();

  // Spend your coins before a round, not only after one.
  const b = titleShopRect();
  ctx.fillStyle = "rgba(255, 223, 107, 0.12)";
  roundRect(b.x, b.y, b.w, b.h, 11); ctx.fill();
  ctx.strokeStyle = "rgba(255, 223, 107, 0.55)";
  ctx.lineWidth = 2;
  roundRect(b.x, b.y, b.w, b.h, 11); ctx.stroke();
  text("TACKLE SHOP", b.x + 16, b.y + 25, 17, "#ffdf6b", "left", 800);
  text("★ " + state.coins, b.x + b.w - 34, b.y + 25, 15, "rgba(224,238,250,0.8)", "right", 700);
  text("S", b.x + b.w - 17, b.y + 25, 15, "rgba(255,223,107,0.6)", "center", 800);
}

/* ------------------------------ THE SHOP -------------------------------- */

const SHOP = {
  gearX: 150, gearY: 178, gearW: 320, gearH: 118, gapX: 20, gapY: 16, gearCols: 3,
  skillY: 462, skillW: 236, skillH: 118, skillCols: 4
};

// One flat list of selectable cards: 6 gear, then 4 skills, then the Deep
// Channel unlock, then GO FISHING.
const CARD_COUNT     = () => UPGRADES.length + SKILLS.length + 2;
const CHANNEL_INDEX  = () => UPGRADES.length + SKILLS.length;
const GO_INDEX       = () => UPGRADES.length + SKILLS.length + 1;

// Rows, for arrow-key navigation across sections of different widths.
function shopRows() {
  const rows = [];
  for (let i = 0; i < UPGRADES.length; i += SHOP.gearCols) {
    rows.push(Array.from({ length: Math.min(SHOP.gearCols, UPGRADES.length - i) }, (_, k) => i + k));
  }
  rows.push(SKILLS.map((_, i) => UPGRADES.length + i));
  rows.push([CHANNEL_INDEX(), GO_INDEX()]);
  return rows;
}

function shopCardRect(i) {
  // The old single full-width GO FISHING bar, split into two side-by-side cards.
  if (i === CHANNEL_INDEX() || i === GO_INDEX()) {
    const fullW = SHOP.gearCols * SHOP.gearW + (SHOP.gearCols - 1) * SHOP.gapX;
    const halfW = (fullW - SHOP.gapX) / 2;
    const x = i === CHANNEL_INDEX() ? SHOP.gearX : SHOP.gearX + halfW + SHOP.gapX;
    return { x: x, y: 596, w: halfW, h: 64 };
  }
  if (i >= UPGRADES.length) {
    const k = i - UPGRADES.length;
    return { x: SHOP.gearX + k * (SHOP.skillW + SHOP.gapX), y: SHOP.skillY,
             w: SHOP.skillW, h: SHOP.skillH };
  }
  return {
    x: SHOP.gearX + (i % SHOP.gearCols) * (SHOP.gearW + SHOP.gapX),
    y: SHOP.gearY + Math.floor(i / SHOP.gearCols) * (SHOP.gearH + SHOP.gapY),
    w: SHOP.gearW, h: SHOP.gearH
  };
}

function shopCardAt(vx, vy) {
  for (let i = 0; i < CARD_COUNT(); i++) {
    const r = shopCardRect(i);
    if (vx >= r.x && vx <= r.x + r.w && vy >= r.y && vy <= r.y + r.h) return i;
  }
  return -1;
}

function moveShopSel(dx, dy) {
  const rows = shopRows();
  let ri = 0, ci = 0;
  rows.forEach(function (row, r) {
    const c = row.indexOf(state.shopSel);
    if (c >= 0) { ri = r; ci = c; }
  });
  if (dx) ci = clamp(ci + dx, 0, rows[ri].length - 1);
  if (dy) {
    const nr = clamp(ri + dy, 0, rows.length - 1);
    const frac = rows[ri].length > 1 ? ci / (rows[ri].length - 1) : 0;
    ci = Math.round(frac * (rows[nr].length - 1));
    ri = nr;
  }
  state.shopSel = rows[ri][ci];
}

// Small procedural icon per upgrade, drawn in the card's left gutter.
function drawGearIcon(kind, cx, cy, r, color) {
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

function drawShop() {
  if (state.phase !== "shop") return;
  ctx.fillStyle = "rgba(3, 10, 20, 0.86)";
  ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);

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

  text("GEAR — always on", SHOP.gearX, SHOP.gearY - 12, 19, "rgba(207,233,255,0.75)", "left", 700);
  UPGRADES.forEach(function (u, i) {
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

  SKILLS.forEach(function (k, i) {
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
  if (state.shopSel >= UPGRADES.length && state.shopSel < CHANNEL_INDEX()) {
    const k = SKILLS[state.shopSel - UPGRADES.length];
    text(k.help, CONFIG.VW / 2, 690, 16, "rgba(224,238,250,0.9)", "center", 500);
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

  const chDim = chUnlocked || chAfford ? 1 : 0.5;
  ctx.save();
  ctx.globalAlpha = chDim;
  text("Deep Channel", ch.x + 20, ch.y + 26, 20, "#ffffff", "left", 800);
  text("reveals four new creatures in the deepest water", ch.x + 20, ch.y + 47,
       13, "rgba(216,232,246,0.8)", "left", 500);
  ctx.restore();

  if (chUnlocked) {
    text("UNLOCKED", ch.x + ch.w - 16, ch.y + 40, 18, "#7ce8a4", "right", 800);
  } else {
    text("★ " + CONFIG.CHANNEL_COST, ch.x + ch.w - 16, ch.y + 40, 20,
         chAfford ? "#ffdf6b" : "rgba(255,140,140,0.8)", "right", 800);
    if (chSel) {
      text(chAfford ? "SPACE to buy" : "not enough coins", ch.x + ch.w - 16, ch.y + 18,
           13, chAfford ? "#ffdf6b" : "rgba(255,140,140,0.75)", "right", 600);
    }
  }

  // GO FISHING
  const g = shopCardRect(GO_INDEX());
  const goSel = state.shopSel === GO_INDEX();
  ctx.fillStyle = goSel ? "rgba(124, 232, 164, 0.22)" : "rgba(10, 30, 52, 0.95)";
  roundRect(g.x, g.y, g.w, g.h, 16); ctx.fill();
  ctx.strokeStyle = goSel ? "#ffdf6b" : "rgba(190,233,255,0.28)";
  ctx.lineWidth = goSel ? 3 : 2;
  roundRect(g.x, g.y, g.w, g.h, 16); ctx.stroke();
  const pulse = goSel ? 0.7 + Math.sin(state.time * 5) * 0.3 : 1;
  ctx.save(); ctx.globalAlpha = pulse;
  text("GO FISHING", g.x + g.w / 2, g.y + 43, 30, "#ffffff", "center", 800);
  ctx.restore();

  text(PROMPTS.shop + "   ·   L logbook (" + achievedCount() + "/" + ACHIEVEMENTS.length + ")",
       CONFIG.VW / 2, CONFIG.VH - 6, 17, "rgba(207,233,255,0.6)", "center", 500);
}

function drawHelp() {
  if (!state.helpOpen) return;
  ctx.fillStyle = "#04090f";                 // opaque: a full reference screen, not a HUD
                                             // — at 0.86 the title type bled through
  ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);
  const w = 720, h = howToPanelHeight();
  drawHowToPanel((CONFIG.VW - w) / 2, 40, w, "HOW TO PLAY");
  const tiers = ["Easy", "Fair", "Tricky", "Tough", "Brutal", "Monstrous"];
  text("Difficulty rises with value and with weight:", CONFIG.VW / 2, 40 + h + 40,
       17, "rgba(207,233,255,0.65)", "center", 500);
  font(18, 700);
  let tw = 0;
  tiers.forEach(function (t) { tw += ctx.measureText(t).width + 26; });
  let tx = CONFIG.VW / 2 - tw / 2;
  tiers.forEach(function (t) {
    text(t, tx, 40 + h + 70, 18, TIER_COLOR[t], "left", 700);
    tx += ctx.measureText(t).width + 26;
  });
  const pulse = 0.55 + Math.sin(state.time * 3) * 0.45;
  ctx.save(); ctx.globalAlpha = pulse;
  text("H or tap to close", CONFIG.VW / 2, CONFIG.VH - 16, 22, "#ffffff", "center", 700);
  ctx.restore();
}
