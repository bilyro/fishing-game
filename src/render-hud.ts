import { ctx, font, text, roundRect, tierColor, fitFontSize, worldBounds } from "./render-scene";
import { drawCreature } from "./render-creatures";
import { CONFIG, pointsFor, fmtKg, COMBO_POP_SCALE, COMBO_POP_DURATION } from "./config";
import { state, PROMPTS, comboMult, isNight, isStorm, currentSeason } from "./state";
import { input, PAD_BUTTONS, padRect, isCoarsePointer } from "./input";
import { audio } from "./audio";
import { clamp, lerp } from "./util";

export function drawCastMeter(): void {
  if (state.phase !== "aiming") return;
  const p = state.cast.power;
  const w = 460, h = 26, x = (CONFIG.VW - w) / 2, y = CONFIG.VH - 150;

  ctx.fillStyle = "rgba(6, 18, 32, 0.7)";
  roundRect(x - 12, y - 40, w + 24, h + 66, 14); ctx.fill();
  text("CAST POWER", x + w / 2, y - 14, 20, "rgba(207,233,255,0.8)", "center", 700);

  ctx.fillStyle = "rgba(3, 12, 24, 0.9)"; roundRect(x, y, w, h, 13); ctx.fill();
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, "#7ce8a4"); g.addColorStop(0.6, "#ffdf6b"); g.addColorStop(1, "#ff7a5f");
  ctx.fillStyle = g; roundRect(x, y, Math.max(6, w * p), h, 13); ctx.fill();
  ctx.fillStyle = "#ffffff";
  roundRect(x + w * p - 3, y - 6, 6, h + 12, 3); ctx.fill();

  // Aim marker on the water
  const tx = lerp(CONFIG.CAST_MIN_X, CONFIG.CAST_MAX_X, p);
  ctx.save();
  ctx.globalAlpha = 0.55 + Math.sin(state.time * 6) * 0.2;
  ctx.strokeStyle = "#ffdf6b"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(tx, CONFIG.WATER_TOP + 6, 34, 11, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([8, 10]); ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CONFIG.ROD_X, CONFIG.ROD_Y);
  ctx.quadraticCurveTo((CONFIG.ROD_X + tx) / 2, CONFIG.ROD_Y - 120, tx, CONFIG.WATER_TOP + 4);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawSteerPad(): void {
  if (state.phase !== "waiting" && state.phase !== "sinking") return;
  const live = state.phase === "waiting";
  for (const b of PAD_BUTTONS) {
    const r = padRect(b);
    const active = (b.dx !== 0 && input.dx === b.dx) || (b.dy !== 0 && input.dy === b.dy);
    ctx.fillStyle = active ? "rgba(120, 200, 255, 0.35)" : "rgba(8, 24, 40, 0.5)";
    roundRect(r.x, r.y, r.w, r.h, 12); ctx.fill();
    ctx.strokeStyle = "rgba(190, 233, 255, 0.3)"; ctx.lineWidth = 2;
    roundRect(r.x, r.y, r.w, r.h, 12); ctx.stroke();
    text(b.glyph, r.x + r.w / 2, r.y + r.h / 2 + 10, 28,
         live ? "#cfe9ff" : "rgba(207,233,255,0.35)", "center", 700);
  }
  // Read-out flips to the other side of the lure near the right edge.
  const depth = Math.round((state.hook.targetY - CONFIG.WATER_TOP) / 10);
  const dist  = Math.round((state.hook.targetX - CONFIG.ROD_X) / 10);
  const flip  = state.hook.x > CONFIG.VW - 220;
  const side  = flip ? -1 : 1;
  const align = flip ? "right" : "left";
  text(depth + " m deep", state.hook.x + 26 * side, state.hook.y + 4, 20, "rgba(207,233,255,0.75)", align, 600);
  text(dist + " m out",   state.hook.x + 26 * side, state.hook.y + 26, 18, "rgba(207,233,255,0.5)", align, 500);
  if (state.hook.cooldown <= 0 && live) {
    ctx.save();
    ctx.globalAlpha = 0.5 + Math.sin(state.time * 4) * 0.3;
    text("TAP: jig", state.hook.x, state.hook.y - 26, 20, "#ffe08a", "center", 700);
    ctx.restore();
  }
}

/* The reel panel's own colorblind-safer swap: by default, "in the zone"
   (green) vs "out of the zone" (blue) already avoids a pure red/green pair,
   but the STRAIN meter right beside CATCH's fixed green does not — it ramps
   orange into red as strain rises, which sits close enough to green on a
   deuteranope/protanope's reduced hue axis that "the good bar" and "the bad
   bar" can read as nearly the same muddy color. The alternates below move
   both the zone marker and the strain ramp onto a blue → magenta axis
   instead, which stays distinct from CATCH's green and from each other
   regardless of red-green sensitivity. Geometry/logic is untouched — only
   these fillStyle/strokeStyle picks change. */
function zoneFill(inZone: boolean): string {
  if (state.settings.colorblind) return inZone ? "rgba(90, 190, 255, 0.42)" : "rgba(230, 170, 60, 0.20)";
  return inZone ? "rgba(120, 230, 160, 0.42)" : "rgba(120, 190, 230, 0.2)";
}
function zoneStroke(inZone: boolean): string {
  if (state.settings.colorblind) return inZone ? "#5ac8fa" : "rgba(230, 170, 60, 0.55)";
  return inZone ? "#7ce8a4" : "rgba(160, 210, 240, 0.5)";
}
function strainFill(strain: number): string {
  if (state.settings.colorblind) return strain > 0.7 ? "#e64ac9" : "#5ac8fa";
  return strain > 0.7 ? "#ff5f5f" : "#ffb454";
}
function strainTextColor(strain: number): string {
  if (state.settings.colorblind) return strain > 0.7 ? "#f28ad9" : "#5ac8fa";
  return strain > 0.7 ? "#ff8080" : "#ffb454";
}
function strainFlashColor(): string {
  return state.settings.colorblind ? "#e64ac9" : "#ff3b3b";
}

/* Same reasoning as drawTitleScrim()/drawShopScrim()/drawGameOverScrim()
   (render-panels.ts / render.ts) — split out so it can run unclipped and
   cover the full visible world width instead of stopping at the fixed
   1280x720 box drawReelUI() itself is clipped to (extend-reel-panel-
   fullscreen). Every other overlay phase already gets this full-width dim;
   reeling never did, which read as inconsistent on any window wider than
   16:9 — the fight panel sits in a dimmed pocket while the rest of the
   window stays at full, undimmed brightness all the way to the pillarboxed
   edges. Same rgba as drawGameOverScrim() — both are a dim thrown up mid-
   round over live gameplay, not a standalone screen like title/shop. */
export function drawReelScrim(): void {
  if (state.phase !== "reeling") return;
  const wb = worldBounds();
  ctx.fillStyle = "rgba(3, 10, 20, 0.76)";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}

export function drawReelUI(): void {
  if (state.phase !== "reeling" || !state.reel) return;
  const r = state.reel;
  const fish = state.hook.fish!;
  const barW = 74, barH = 380;
  // Moved off the right edge (swap-hud-score-timer-sides), since
  // SCORE/BEST/COMBO and the challenge chips moved into this panel's old
  // footprint there. A literal mirror to the left (barX around 80) turned
  // out to land the panel's derived panelX (barX-30, currently ~50) right on
  // top of the dock/angler (drawDock() draws a 300-wide sprite starting at
  // the visible left edge) — hiding the fisherman for the whole fight, worse
  // than the collision this was meant to avoid. Placed just past the dock's
  // right edge instead, with the same ~30px clearance panelX already uses
  // elsewhere (panelX = barX - 30 = 330).
  const barX = 360, barY = 190;
  const pX = barX + barW + 26;          // catch-progress meter
  const sX = pX + 60;                   // line-strain meter
  const panelX = barX - 30, panelW = (sX + 20 + 30) - panelX;

  ctx.fillStyle = "rgba(6, 18, 32, 0.72)";
  roundRect(panelX, barY - 76, panelW, barH + 122, 18); ctx.fill();

  const sp = fish.species;
  const golden = fish.golden;
  text((golden ? "✨ " : "") + sp.name, panelX + panelW / 2, barY - 50,
       21, golden ? "#ffdf6b" : "#cfe9ff", "center", 700);
  text(fmtKg(fish.kg), panelX + panelW / 2, barY - 28, 20, "#ffffff", "center", 800);
  const pts = pointsFor(fish) * (golden ? CONFIG.GOLDEN_MULT : 1);
  text(sp.tier + "  ·  " + Math.round(pts) + " pts" + (golden ? "  (x" + CONFIG.GOLDEN_MULT + ")" : ""),
       panelX + panelW / 2, barY - 8, 17, tierColor(sp.tier), "center", 600);

  ctx.fillStyle = "rgba(3, 12, 24, 0.9)";
  roundRect(barX, barY, barW, barH, 12); ctx.fill();

  const zoneH = r.zoneWidth * barH;
  const zoneY = barY + barH - (r.zone * barH) - zoneH / 2;
  const inZone = Math.abs(r.marker - r.zone) <= r.zoneWidth / 2;
  ctx.fillStyle = zoneFill(inZone);
  roundRect(barX + 4, zoneY, barW - 8, zoneH, 10); ctx.fill();
  ctx.strokeStyle = zoneStroke(inZone);
  ctx.lineWidth = 2;
  roundRect(barX + 4, zoneY, barW - 8, zoneH, 10); ctx.stroke();

  drawCreature({
    x: barX + barW / 2, y: zoneY + zoneH / 2, dir: 1,
    species: sp, bodyPhase: state.time * 12, finPhase: state.time * 16, puff: 1,
    golden: golden
  }, 0.95, Math.min(56, sp.length * 0.6));

  const markY = barY + barH - r.marker * barH;
  ctx.fillStyle = "#ffdf6b";
  roundRect(barX - 8, markY - 7, barW + 16, 14, 7); ctx.fill();

  ctx.fillStyle = "rgba(3, 12, 24, 0.9)"; roundRect(pX, barY, 20, barH, 10); ctx.fill();
  ctx.fillStyle = "#7ce8a4";
  roundRect(pX, barY + barH * (1 - r.progress), 20, barH * r.progress, 10); ctx.fill();
  text("CATCH", pX + 10, barY + barH + 28, 15, "#7ce8a4", "center", 700);

  ctx.fillStyle = "rgba(3, 12, 24, 0.9)"; roundRect(sX, barY, 20, barH, 10); ctx.fill();
  ctx.fillStyle = strainFill(r.strain);
  roundRect(sX, barY + barH * (1 - r.strain), 20, barH * r.strain, 10); ctx.fill();
  text("STRAIN", sX + 10, barY + barH + 28, 15, strainTextColor(r.strain), "center", 700);

  if (r.flash > 0) {
    ctx.save(); ctx.globalAlpha = r.flash * 0.9;
    text("IT FIGHTS BACK!", CONFIG.VW / 2, 190, 40, "#ff9d5f", "center", 800);
    ctx.restore();
  }
  if (r.strain > 0.75) {
    ctx.save();
    ctx.globalAlpha = 0.3 + Math.sin(state.time * 18) * 0.2;
    ctx.fillStyle = strainFlashColor();
    ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);
    ctx.restore();
  }
}

export function drawEffects(): void {
  for (const p of state.particles) {
    const a = clamp(p.life / p.max, 0, 1);
    if (p.ring) {                                    // expanding surface ripple
      ctx.globalAlpha = a * 0.75;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
      continue;
    }
    ctx.globalAlpha = a * 0.9;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const u of state.popups) {
    ctx.globalAlpha = clamp(1 - u.t / u.life, 0, 1);
    text(u.text, u.x, u.y, 40, u.color, "center", 800);
  }
  ctx.globalAlpha = 1;

  if (state.ink > 0) {                       // squid ink cloud
    ctx.save();
    ctx.globalAlpha = state.ink * 0.8;
    ctx.fillStyle = "#150a22";
    ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH);
    ctx.restore();
  }
}

// Sits immediately left of SCORE/BEST/COMBO, level with it, forming one row
// near the top-right corner (move-chips-beside-score). Those three are all
// right-aligned at CONFIG.VW-32 (1248) — the score number is the widest line
// and could plausibly reach ~180px at large values, so x:860 reserves a
// conservative 1060 for score's own left edge plus a 24px gap before the
// chip's right edge (860 + 176 = 1036), comfortably clear even for wide
// scores. y:48 lines up with the "SCORE" label's own baseline. Clear of the
// top-center mute/help/logbook text (centered on CONFIG.VW/2, much narrower
// than the gap to x:860) and of the reel panel (now at x:330-570, well to
// the left of here — see drawReelUI()'s barX).
const CHAL_CHIP = { x: 860, y: 48, w: 176, h: 38, gap: 6 };

function chalChipRect(i: number): { x: number; y: number; w: number; h: number } {
  return { x: CHAL_CHIP.x, y: CHAL_CHIP.y + i * (CHAL_CHIP.h + CHAL_CHIP.gap), w: CHAL_CHIP.w, h: CHAL_CHIP.h };
}

// Challenge text length varies a lot (session challenges are picked at random
// from a growing pool) and the chip is a fixed single-line width — rather than
// wrap (which would need a taller chip and re-tune the gap below it), shrink
// the font down to whatever fits, floored so it never gets unreadably small.
// The pool's longest entries still don't fit even at that floor — those get
// truncated with an ellipsis (chalFit() below) rather than left to run past
// the chip's border (reposition-angler-and-fix-challenge-text-overflow).
const CHAL_TEXT_MIN_SIZE = 10;

// scale is state.settings.hudScale — applied to the starting guess before the
// fit-to-width shrink below runs, so a larger scale still never overflows the
// fixed-width chip (it just shrinks less room before hitting the same floor).
// Returns the text to actually draw (unchanged, unless even the floored size
// still doesn't fit, in which case it's trimmed with a trailing "…") and the
// font size to draw it at.
function chalFit(str: string, maxW: number, scale: number): { text: string; size: number } {
  const size = fitFontSize(str, maxW, 12.5 * scale, CHAL_TEXT_MIN_SIZE, 600);
  if (ctx.measureText(str).width <= maxW) return { text: str, size };
  let truncated = str;
  while (truncated.length > 0 && ctx.measureText(truncated + "…").width > maxW) {
    truncated = truncated.slice(0, -1);
  }
  return { text: truncated + "…", size };
}

/* The two session challenges picked at page load — text plus a done/not-done
   look, read at a glance and never interacted with. */
export function drawChallengeChips(): void {
  const list = state.session.challenges || [];
  list.forEach((c, i) => {
    const r = chalChipRect(i);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = c.done ? "rgba(157, 243, 189, 0.22)" : "rgba(10, 26, 44, 0.7)";
    roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = c.done ? "#7ce8a4" : "rgba(190,233,255,0.20)";
    ctx.lineWidth = 1.5;
    roundRect(r.x, r.y, r.w, r.h, 10); ctx.stroke();

    text(c.done ? "✓" : "○", r.x + 18, r.y + r.h / 2 + 5, 15,
         c.done ? "#7ce8a4" : "rgba(207,233,255,0.5)", "center", 700);
    ctx.globalAlpha = c.done ? 0.65 : 0.95;
    const fit = chalFit(c.text, r.w - 34 - 10, state.settings.hudScale);
    text(fit.text, r.x + 34, r.y + r.h / 2 + 5, fit.size,
         c.done ? "rgba(207,233,255,0.55)" : "#dceaf8", "left", 600);
    ctx.restore();
  });
}

/* Surfaces mechanics the game already runs but never explains anywhere on
   screen: the night bite bonus, the storm bite bonus (and its harder-fight
   tradeoff), and the season's current mood — see isNight()/isStorm()/
   currentSeason() in state.ts and CONFIG.NIGHT_BITE_BONUS/STORM_BITE_BONUS/
   STORM_FIGHT_MULT for the numbers behind these words. Purely a readout: it
   names state that already exists and changes nothing about it. The season
   name is always included (an ambient mood, never a thing to plan around —
   see SEASON_TIER_MULT's comment in config.ts) while night/storm only appear
   when actually true, so a calm, storm-free afternoon reads as a single quiet
   word rather than a checklist of conditions that don't apply. */
function conditionsText(season: ReturnType<typeof currentSeason>): string {
  const name = season.name;
  const parts: string[] = [name.charAt(0).toUpperCase() + name.slice(1)];
  if (isNight()) parts.push("night — easier bites");
  if (isStorm()) parts.push("storm — easier bites, harder fight");
  return parts.join("   ·   ");
}

// The 📖 LOGBOOK icon-button drawn during live gameplay (add-logbook-touch-
// access) — the only touch equivalent of the L key outside the title screen.
// One rect, shared by the draw call in drawHUD() below and boot.ts's
// pointerdown hit test — same "one rect for drawing and hit-testing" pattern
// as every button in render-panels.ts (see howToPlayButtonRect()).
// Bigger, and genuinely beside SCORE this time — two earlier placements
// (right of SCORE via worldBounds(), then above the challenge chips) both
// missed what was actually asked for: at the same height as the SCORE
// block, immediately to its left. SCORE/its number/BEST are right-aligned
// to CONFIG.VW-32 (1248) spanning roughly y:30-122; this sits in that same
// vertical band, 12px clear of the SCORE number's own measured right-to-left
// extent (see below) — used to hand-tune a fixed clearance constant instead,
// which only ever covered a short/typical score and quietly stayed wrong for
// a long one at any hudScale (found during fix-hud-text-scale-setting's
// verification); measuring the live text width fixes that at any score
// length or scale, not just the common case.
const LOG_HUD_BTN_SIZE = 46;
// Measures the SCORE number's actual rendered width at the live score value
// and hudScale, rather than a hand-tuned clearance constant — a fixed budget
// (even one scaled by hs) was only ever tuned for a short/typical score
// (this function's own history: "92px covers a normal-length score number
// ... NOT the extreme worst case"), so it silently reproduces the same
// shortfall at every scale instead of fixing it. Measuring directly is
// correct at any score length or hudScale, for both this draw call and
// boot.ts's hit-test — they call this same function, so they always agree.
export function logbookHudButtonRect(): { x: number; y: number; w: number; h: number } {
  const hs = state.settings.hudScale;
  font(46 * hs, 800);   // matches the SCORE number's own text() call exactly
  const scoreWidth = ctx.measureText(String(state.round.score)).width;
  const rightEdge = CONFIG.VW - 32 - scoreWidth - 12;
  return { x: rightEdge - LOG_HUD_BTN_SIZE, y: 56, w: LOG_HUD_BTN_SIZE, h: LOG_HUD_BTN_SIZE };
}

// HUD Text Size (Settings.hudScale) applied through this one wrapper rather
// than each call site remembering its own `* hs` — the bug this fixes was
// exactly that: most of drawHUD()'s text calls silently never opted in.
// Every HUD text draw below goes through this, not the raw text() import.
function hudText(
  str: string, x: number, y: number, size: number, color: string,
  align?: CanvasTextAlign, weight?: number
): void {
  text(str, x, y, size * state.settings.hudScale, color, align, weight);
}

export function drawHUD(season: ReturnType<typeof currentSeason>): void {
  if (state.phase === "ready" || state.phase === "shop") return;

  const hs = state.settings.hudScale;
  // Right column: SCORE label stays at its fixed anchor (48) so the HUD's
  // top edge never drifts with the setting; every line below it is a gap
  // that scales with hs instead, so bigger text pushes stacked lines apart
  // instead of overlapping them. These base gaps (44/30/36) are today's
  // exact fixed deltas (92-48, 122-92, 158-122) — hs=1 reproduces the
  // original layout exactly.
  const scoreNumberY = 48 + 44 * hs;
  const bestY = scoreNumberY + 30 * hs;
  const comboY = bestY + 36 * hs;

  hudText("SCORE", CONFIG.VW - 32, 48, 18, "rgba(207,233,255,0.6)", "right", 700);
  hudText(String(state.round.score), CONFIG.VW - 32, scoreNumberY, 46, "#ffffff", "right", 800);
  hudText("BEST " + state.best, CONFIG.VW - 32, bestY, 18, "rgba(207,233,255,0.55)", "right", 600);

  if (state.round.combo > 0) {
    const m = comboMult();
    // Punch-scale: pops big the instant the multiplier ticks up, then eases
    // back to normal size — see the trigger in resolveCatch(), update.ts.
    // Composes with hudScale (the base size below is already hs-scaled by
    // hudText()) rather than replacing it.
    const popE = clamp(state.comboPopT / COMBO_POP_DURATION, 0, 1);
    const scale = lerp(COMBO_POP_SCALE, 1, popE);
    ctx.save();
    ctx.globalAlpha = 0.75 + Math.sin(state.time * 5) * 0.25;
    ctx.translate(CONFIG.VW - 32, comboY);
    ctx.scale(scale, scale);
    hudText("x" + m + " COMBO", 0, 0, 24, "#ffdf6b", "right", 800);
    ctx.restore();
  }

  const t = Math.max(0, Math.ceil(state.round.timeLeft));
  // Left column: same "fixed first line, scaled gap below it" shape as the
  // right column above.
  const timeNumberY = 48 + 44 * hs;
  hudText("TIME", 32, 48, 18, "rgba(207,233,255,0.6)", "left", 700);
  hudText(String(t), 32, timeNumberY, 46, t <= 10 ? "#ff7a7a" : "#ffffff", "left", 800);
  // Top centre: clear of the score, the clock and the reel panel in every phase.
  // Keyboard-shortcut hint — meaningless with no keyboard, so skip it on touch.
  if (!isCoarsePointer) {
    hudText((audio.muted ? "M unmute" : "M mute") + "   ·   H how to play   ·   L logbook",
         CONFIG.VW / 2, 44, 17, "rgba(207,233,255,0.45)", "center", 600);
  }
  // A second, quieter line right under it — same top-center column, same
  // reasoning ("clear of the score, the clock and the reel panel in every
  // phase"), just shorter still, so it never needs its own clearance check.
  hudText(conditionsText(season), CONFIG.VW / 2, 66, 14, "rgba(207,233,255,0.5)", "center", 600);

  // 📖 LOGBOOK icon-button (add-logbook-touch-access) — see
  // logbookHudButtonRect()'s doc comment for its exact placement reasoning
  // (beside SCORE, well clear of the reel panel/challenge chips/TIME).
  {
    const lb = logbookHudButtonRect();
    ctx.fillStyle = "rgba(120,200,255,0.16)";
    roundRect(lb.x, lb.y, lb.w, lb.h, 8); ctx.fill();
    ctx.strokeStyle = "rgba(143,212,255,0.5)"; ctx.lineWidth = 1.5;
    roundRect(lb.x, lb.y, lb.w, lb.h, 8); ctx.stroke();
    hudText("📖", lb.x + lb.w / 2, lb.y + lb.h / 2 + 8, 22, "#8fd4ff", "center", 700);
  }

  drawChallengeChips();

  const prompt = PROMPTS[state.phase];
  if (prompt) {
    const promptSize = 24 * hs;
    font(promptSize, 600);
    const w = ctx.measureText(prompt).width + 44;
    ctx.fillStyle = "rgba(4, 14, 26, 0.55)";
    roundRect((CONFIG.VW - w) / 2, CONFIG.VH - 74, w, 44, 22); ctx.fill();
    text(prompt, CONFIG.VW / 2, CONFIG.VH - 44, promptSize, "#dceaf8", "center", 600);
  }
}

/* The catch line packs in a lot of optional, conditionally-appended detail
   (weight, combo tag, clean-catch tag, trophy tag, golden tag) — no fixed
   length. Greedy word-wrap it to the box's text column rather than letting a
   loaded catch run off the edge, the same fix as the FIGHT how-to-play step.
   Exported so render-panels.ts's wrapLines() (the bait-chip blurb wrap) can
   call this instead of keeping its own byte-for-byte copy of the same greedy
   loop (codebase-cleanup-audit-fixes) — that caller runs font() itself first,
   since this assumes ctx.font is already set to the size it should measure at. */
export function wrapToWidth(str: string, maxW: number): string[] {
  const words = str.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const test = cur ? cur + " " + word : word;
    if (cur && ctx.measureText(test).width > maxW) { lines.push(cur); cur = word; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function drawBanner(): void {
  if (state.phase !== "resolving" || !state.banner) return;
  const b = state.banner;
  const t = clamp(b.t / 0.25, 0, 1);

  font(21, 500);
  const subMaxW = 600 - 60 - (b.species ? 110 : 0);
  const subLines = wrapToWidth(b.sub, subMaxW);

  const w = 600, h = Math.max(150, 94 + subLines.length * 24), x = (CONFIG.VW - w) / 2, y = 120 - (1 - t) * 30;

  ctx.save();
  ctx.globalAlpha = t;
  ctx.fillStyle = b.landed ? "rgba(14, 46, 34, 0.92)" : "rgba(48, 18, 22, 0.92)";
  roundRect(x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = b.landed ? "#7ce8a4" : "#ff8080"; ctx.lineWidth = 2;
  roundRect(x, y, w, h, 18); ctx.stroke();

  text(b.title, x + 30, y + 56, 38, b.landed ? "#9df3bd" : "#ff9d9d", "left", 800);
  subLines.forEach((line, i) => {
    text(line, x + 30, y + 90 + i * 24, 21, "rgba(230,240,250,0.85)", "left", 500);
  });

  if (b.species) {
    drawCreature({ x: x + w - 92, y: y + h / 2, dir: -1, species: b.species,
                   bodyPhase: state.time * 10, finPhase: state.time * 14, puff: 0,
                   golden: b.golden },
                 b.landed ? 1 : 0.5, Math.min(104, b.species.length));
  }
  ctx.restore();
}
