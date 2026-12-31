import { LAUNCH, flight } from "./rod";
import { ctx, sceneText, tierColor, fillScreen, worldBounds } from "./render-scene";
import { CONFIG, pointsFor, fmtKg, COMBO_POP_SCALE, COMBO_POP_DURATION, SPECIES } from "./config";
import { state, hauling, revealing, toastFits, comboMult, inRound, isNight, isStorm } from "./state";
import { drawRunCall } from "./render-runs";
import { drawJumpCall } from "./render-jumps";
import { drawMoveCall } from "./render-moves";
import { catchTags, drawReveal, medalTag } from "./render-reveal";
import { gear } from "./gear";
import { input, PAD, PAD_BUTTONS, padRect, steering, isCoarsePointer } from "./input";
import { audio } from "./audio";
import { pauseRound } from "./update";
import { dailyNow } from "./daily";
import { drawFeatCall, drawFeatGauge } from "./render-feats";
import { featSeen } from "./feats";
import { drawBites, bangSpot } from "./render-creatures";
import { drawGuide } from "./render-guide";
import {
  C, ui, lakeToUi, glass, box, panel, buttonFace, well, meter, icon, label, lakeLabel, row, rowWidth, pill, word, sign, button, goFace, creature
} from "./ui";
import { RARE, lookMult } from "./rares";
import type { Bit } from "./ui";
import { drawBossCall, drawBossCard, drawBossHeader, drawZoneFish } from "./render-boss";
import { clamp, lerp } from "./util";
import type { Banner, Species } from "./types";

/* ------------------------------ ON THE LAKE ------------------------------
   Drawn in the lake's own units, because these mark places in the water.   */

export function drawAim(): void {
  if (state.phase !== "aiming") return;
  const tx = lerp(CONFIG.CAST_MIN_X, CONFIG.CAST_MAX_X, state.cast.power);
  ctx.save();
  ctx.globalAlpha = 0.6 + Math.sin(state.time * 6) * 0.2;
  ctx.strokeStyle = C.gold; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(tx, CONFIG.WATER_TOP + 6, 34, 11, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([8, 10]); ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 4; i <= 24; i++) { const p = flight(LAUNCH.x, LAUNCH.y, tx, i / 24); ctx.lineTo(p.x, p.y); }      // the way the lure will fly
  ctx.stroke();
  ctx.restore();
}

/* Dims the lake during a fight so the panel reads, but leaves a clear pool
   around the hooked creature: it is the thing worth looking at. */
export function drawFightShade(): void {
  if (state.phase !== "reeling") return;
  const wb = worldBounds(), x = state.hook.x + 20, y = state.hook.y + 20;
  const g = ctx.createRadialGradient(x, y, 90, x, y, Math.max(420, wb.width * 0.55));
  g.addColorStop(0, "rgba(3, 10, 20, 0)");
  g.addColorStop(0.45, "rgba(3, 10, 20, 0.16)");
  g.addColorStop(1, "rgba(3, 10, 20, 0.36)");
  fillScreen(g);
}

export function drawEffects(): void {
  for (const u of state.popups) {
    ctx.globalAlpha = clamp(1 - u.t / u.life, 0, 1);
    sceneText(u.text, u.x, u.y, u.size ?? 40, u.color, "center", 800);
  }
  ctx.globalAlpha = 1;
  if (state.ink > 0) {                       // squid ink cloud
    ctx.save(); ctx.globalAlpha = state.ink * 0.8; fillScreen("#150a22"); ctx.restore();
  }
  if (state.phase === "reeling" && state.reel && state.reel.strain > 0.75 && !state.reel.feat && !state.reel.move && !state.reel.jump) {   // not over a move that has to be seen
    ctx.save();
    ctx.globalAlpha = 0.3 + Math.sin(state.time * 18) * 0.2;
    fillScreen(state.settings.colorblind ? "#e64ac9" : "#ff3b3b");
    ctx.restore();
  }
}

/* --------------------------------- HUD ----------------------------------- */

const EDGE = 12, TOP = 14;

/** Everything on screen while a round is under way, or held by the pause menu. */
export function drawHud(): void {
  if (!inRound() && state.phase !== "paused" && state.phase !== "treasure") return;
  glass(drawFishing);
  if (revealing() && !hauling()) drawReveal(state.banner!);
  if (steering()) drawBites();             // last, so the "!" is never covered
}

function drawFishing(): void {
  const hs = state.settings.hudScale, right = ui.W - EDGE;

  const t = Math.max(0, Math.ceil(state.round.timeLeft));
  pill([sign("clock", 25), word(String(t), 28 * hs, t <= 10 ? "#ff8a8a" : C.white)], EDGE, TOP, 44);
  pill([word("SCORE", 13 * hs, C.dim), word(String(state.round.score), 28 * hs)], right - 54, TOP, 44, "right");
  button("pause", right - 44, TOP, 44, 44, [sign("pause", 24)], pauseRound);

  if (state.phase === "reeling") drawFight();
  else if (state.phase !== "resolving" && !state.guide) { drawWanted(); drawGoals(right, hs); }

  if (state.phase === "aiming") drawCastBar();
  else if (steering()) drawSteering(right);
  else if (state.phase === "biting") drawStrike();
  if (!state.guide) drawHint(hs);
  if (state.phase === "resolving" && state.banner && !state.banner.reveal) drawCatchCard(state.banner);
  drawGuide(hs);
}

/** Under the score: the combo, then the goals. They are written out before the first
    cast; after it one small line has a mark for each, and the pause menu lists them. */
function drawGoals(right: number, hs: number): void {
  let y = 66;
  if (state.round.combo > 0) {
    // Pops big the moment the multiplier ticks up, then settles.
    const k = lerp(COMBO_POP_SCALE, 1, clamp(state.comboPopT / COMBO_POP_DURATION, 0, 1));
    ctx.save(); ctx.translate(right, y + 14); ctx.scale(k, k);
    pill([word("COMBO x" + comboMult(), 13.5 * hs, C.gold)], 0, -14, 28, "right", 12);
    ctx.restore();
    y += 34;
  }
  if (state.phase === "paused") return;
  if (state.phase === "aiming" && state.goalsT > 0) { goalList(right, y, hs); return; }
  const done = [...state.session.challenges.map((c) => c.done), dailyNow().done];
  pill([word("GOALS", 12.5 * hs), ...done.map(goalMark)], right, y, 28, "right", 12, C.panel, 6);
  const alpha = clamp(state.goalsT / 0.6, 0, 1);         // news steps back: daily.ts says when
  if (!alpha) return;
  ctx.save(); ctx.globalAlpha *= alpha; newsList(right, y + 34, hs); ctx.restore();
}
const goalMark = (done: boolean): Bit => sign(done ? "check" : "ring", 15, done ? C.green : C.dim);

/** The two goals of this visit, the day's goal, and anything changing the fishing right now. */
export function goalList(right: number, y: number, hs: number): void {
  const goal = (done: boolean, text: string): void => {
    pill([goalMark(done), word(text, 12.5 * hs, done ? C.green : C.white)],
         right, y, 28, "right", 12, C.panel, 6);
    y += 34;
  };
  for (const c of state.session.challenges) goal(c.done, c.text);
  const d = dailyNow(), count = d.goal.target > 1 ? "  " + d.got + " / " + d.goal.target : "";
  goal(d.done, d.done ? "Daily goal done" : "Today: " + d.goal.text + count);
  newsList(right, y, hs);
}

/** Anything changing the fishing right now. */
function newsList(right: number, y: number, hs: number): void {
  const news: string[] = [];
  if (isStorm()) news.push("Storm: easier bites, harder fights");
  if (isNight()) news.push("Night: easier bites");
  if (audio.muted) news.push("Sound is off");
  for (const n of news) { pill([word(n, 12.5 * hs, C.sky)], right, y, 28, "right", 12); y += 34; }
}

/** The fish that pays extra, and how deep to look for it. */
function drawWanted(): void {
  const w = state.round.wanted, sp = w && SPECIES.find((s) => s.id === w.id), cx = ui.W / 2;
  if (!w || !sp) return;
  if (w.done) { pill([sign("check", 17, C.green), word("WANTED FISH", 13, C.green), word("+" + w.reward, 15, C.coin)], cx, 14, 34, "center", 14); return; }
  const m = sp.depth.map((d) => Math.max(0, Math.round((d - CONFIG.WATER_TOP) / 10)));
  panel(cx - 130, 14, 260, 44);
  creature(sp, cx - 86, 36, 58, 34, { phase: state.time * 4 });
  label(sp.name, cx - 50, 27.5, 14.5, C.white, "left", 118); label(m[0] + " to " + m[1] + " m deep", cx - 50, 45, 13, C.dim);
  label("+" + w.reward, cx + 116, 36, 17, C.coin, "right");
  if (state.phase === "aiming") pill([word("WANTED", 12, C.ink)], cx, 56, 22, "center", 10, C.gold);     // says what this is before each cast
}

/** One short line saying what to do now. */
function drawHint(hs: number): void {
  const touch = isCoarsePointer, y = ui.H - 58;
  let s = "", x = ui.W / 2;
  switch (state.phase) {
    case "aiming":
      s = input.pressed ? "LET GO TO CAST" : touch ? "HOLD TO CAST" : "HOLD SPACE TO CAST"; break;
    case "waiting":
      if (state.hook.stillT > CONFIG.STILL_SECONDS && !state.guide && !state.fish.some((f) => f.mood === "interested")) s = touch ? "MOVE IT, OR TAP JIG" : "MOVE IT, OR PRESS SPACE";
      else if (!touch) s = "ARROWS MOVE THE BAIT  ·  SPACE TO JIG";
      break;
    case "biting": s = touch ? "TAP NOW" : "PRESS SPACE NOW"; break;
    case "reeling": if (state.reel?.run || state.reel?.jump || state.reel?.move || state.reel?.feat) break;
      s = touch ? "HOLD TO PULL UP" : "HOLD SPACE TO PULL UP"; x = Math.max(x, fightX() + FIGHT_W + 150); break;
  }
  if (s) pill([word(s, 16 * hs)], x, y, 40, "center", 18);
}

function drawCastBar(): void {
  const p = state.cast.power, x = ui.W / 2 - 180, y = ui.H - 112;
  lakeLabel("NEAR", x + 8, y - 14, 12.5, C.white, "left"); lakeLabel("FAR", x + 352, y - 14, 12.5, C.white, "right");
  panel(x, y, 360, 44);
  const g = ctx.createLinearGradient(x + 14, 0, x + 346, 0);
  g.addColorStop(0, "#5fd36a"); g.addColorStop(0.6, "#ffd34d"); g.addColorStop(1, "#ff8a3c");
  meter(x + 14, y + 12, 332, 20, p, g);
  box(x + 11.5 + 332 * p, y + 6, 5, 32, C.white, 3);
}

/** The arrows, the JIG button and how deep the lure is. */
function drawSteering(right: number): void {
  const live = state.phase === "waiting", lure = lakeToUi(state.hook.x, state.hook.y);
  ctx.save(); ctx.globalAlpha = live ? 1 : 0.5;
  for (const b of PAD_BUTTONS) {
    const r = padRect(b), on = (b.dx !== 0 && input.dx === b.dx) || (b.dy !== 0 && input.dy === b.dy);
    buttonFace(r.x, r.y, r.w, r.h, on);
    icon(b.id as "up" | "down" | "left" | "right", r.x + r.w / 2, r.y + r.h / 2, r.w * 0.48);
  }
  // JIG only marks the spot: a tap anywhere on the lake twitches the lure.
  // It steps aside when the lure is behind it, and dims until it is ready again.
  const { x: jx, y: jy, w: size } = jigRect();
  const covers = Math.hypot(lure.x - jx - size / 2, lure.y - jy - size / 2) < size * 0.62;
  ctx.globalAlpha *= covers ? 0.3 : state.hook.cooldown > 0 ? 0.6 : 1;
  goFace(jx, jy, size, size, size / 2);
  label("JIG", jx + size / 2, jy + size / 2, 22, C.ink, "center");
  ctx.restore();

  if (!state.guide) drawDepth(right, lure);
}

export function jigRect(): { x: number; y: number; w: number; h: number } {
  const size = Math.max(84, PAD.s * 1.45);
  return { x: ui.W - EDGE - size, y: ui.H - 22 - size, w: size, h: size };
}

/* Which side of the bait the depth pill sits on: right, left, then the same two
   below. It only moves when a "!" is in its way, and only goes home when there is
   plenty of room, so it never flickers. Where a label sits is drawing, not rules. */
let depthSide = 0;

function drawDepth(right: number, lure: { x: number; y: number }): void {
  const depth = Math.round((state.hook.targetY - CONFIG.WATER_TOP) / 10), bits = [word(depth + " m", 14)], w = rowWidth(bits) + 24;
  const spot = (side: number): { x: number; y: number } => ({
    x: side % 2 ? lure.x - 16 - w : lure.x + 16,
    y: Math.min(side < 2 ? lure.y - 14 : lure.y + 34, ui.H - 34)
  });
  const marks = state.fish.filter((f) => f.mood === "interested").map(bangSpot);
  const clear = (side: number, gap: number): boolean => {
    const p = spot(side);
    return p.x >= 4 && p.x + w <= right
      && marks.every((m) => m.x + m.r + gap < p.x || m.x - m.r - gap > p.x + w || m.y + m.r + gap < p.y || m.y - m.r - gap > p.y + 28);
  };
  if (depthSide && clear(0, 40)) depthSide = 0;
  if (!clear(depthSide, 6)) depthSide = [0, 1, 2, 3].find((s) => clear(s, 6)) ?? depthSide;
  const p = spot(depthSide);
  pill(bits, p.x, p.y, 28, "left", 12);
}

const strike: { fish: unknown; x: number } = { fish: null, x: 0 };
function drawStrike(): void {
  // Under the float, and beside the bait when that is close to the surface.
  const bait = lakeToUi(state.hook.x, state.hook.y), mid = ui.W / 2, y = 196;
  const k = 1 + Math.sin(state.time * 12) * 0.04;
  // It picks its place once for each bite: the bait is being shaken, and the word must not be.
  if (strike.fish !== state.hook.fish) { strike.fish = state.hook.fish; strike.x = bait.y > 292 || Math.abs(bait.x - mid) > 190 ? mid : bait.x + (bait.x < mid ? 190 : -190); }
  const x = strike.x;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); lakeLabel("STRIKE!", 0, 0, 68, C.gold); ctx.restore();
  meter(x - 110, y + 46, 220, 12, clamp(state.bite.timer / gear.reactWindow(), 0, 1), "#ffd34d");
}

/* -------------------------------- FIGHT ---------------------------------- */

const FIGHT_W = 166, FIGHT_H = 276;
/** Past the end of the dock and the rod tip, so neither is ever covered. */
const fightX = (): number => lakeToUi(362, 0).x;
export const fightRect = (): { x: number; y: number; w: number; h: number } => ({ x: fightX(), y: 92, w: FIGHT_W, h: FIGHT_H });

/* Green against orange is hard to tell apart for some, so the colour-blind
   setting moves this panel onto blue and magenta. */
const fightColors = (): { zone: string; edge: string; off: string; line: string; danger: string } =>
  state.settings.colorblind
    ? { zone: "#3f9fe0", edge: "#b8e2ff", off: "rgba(230,170,60,0.35)", line: "#e8b13a", danger: "#e64ac9" }
    : { zone: "#5fd36a", edge: "#c4ffb4", off: "rgba(120,190,230,0.35)", line: "#ff8a3c", danger: "#ff5454" };

function snapCall(x: number, y: number): void {
  box(x - 142, y - 26, 284, 78, "rgba(70, 10, 18, 0.9)", 18, "#ff5454", 2);
  label("LINE IS ABOUT TO SNAP!", x, y - 2, 20, "#ffb3b3", "center", 260);
  label("Keep the yellow mark on the fish", x, y + 28, 15, C.white, "center", 260);
}

function drawFight(): void {
  const r = state.reel, fish = state.hook.fish;
  if (!r || !fish) return;
  const sp = fish.species, c = fightColors(), x = fightX(), y = 92;

  // What is on the line
  const cx = ui.W / 2, look = fish.look, pts = Math.round(pointsFor(fish) * lookMult(look));
  if (r.boss) drawBossHeader(r, fish);
  else if (!r.jump) {                          // a leap has the sky to itself
  panel(cx - 135, 12, 270, 58);
  creature(sp, cx - 87, 41, 76, 44, { phase: state.time * 6, look });
  label(sp.name, cx - 40, 31, 16, look ? RARE[look].color : C.white, "left", 165);
  row([word(fmtKg(fish.kg), 13.5, C.dim), word("+" + pts, 13.5, C.green), word(sp.tier, 13.5, tierColor(sp.tier))], cx - 40, 52);

  if (state.round.wanted && !state.round.wanted.done && state.round.wanted.id === sp.id) pill([word("WANTED  +" + state.round.wanted.reward, 12, C.ink)], cx, 62, 22, "center", 10, C.gold);
  }

  // The gauge: keep the yellow marker on the moving zone
  panel(x, y, FIGHT_W, FIGHT_H);
  const gx = x + 14, gy = y + 14, gw = 46, gh = FIGHT_H - 28;
  well(gx, gy, gw, gh, 9);
  const zoneH = r.zoneWidth * gh, zoneY = gy + gh * (1 - r.zone) - zoneH / 2, on = Math.abs(r.marker - r.zone) <= r.zoneWidth / 2;
  ctx.save(); ctx.globalAlpha = featSeen();
  box(gx + 3, zoneY, gw - 6, zoneH, on ? c.zone : c.off, 8, on ? c.edge : "rgba(200,225,245,0.6)", 2);
  if (r.boss) drawZoneFish(sp, gx + gw / 2, zoneY + zoneH / 2, zoneH - 6);
  else creature(sp, gx + gw / 2, zoneY + zoneH / 2, 34, Math.min(28, zoneH - 6), { phase: state.time * 12, puff: 1, look: fish.look, halo: 0 });
  ctx.restore();
  drawFeatGauge(gx, gy, gw, gh, zoneY + zoneH / 2);
  box(gx - 6, gy + gh * (1 - r.marker) - 5, gw + 12, 10, "#ffd34d", 5, "#4a2c14", 1.5);

  // How much is reeled in, and how close the line is to snapping
  const bh = gh - 24, danger = r.strain > 0.7;
  meter(x + 80, gy, 22, bh, r.progress, c.zone, true);
  meter(x + 128, gy, 22, bh, r.strain, danger ? c.danger : c.line, true);
  label("CATCH", x + 90, gy + bh + 16, 13, c.edge, "center");
  label("LINE", x + 139, gy + bh + 16, 13, danger ? "#ff9d9d" : "#ffc08f", "center");
  if (danger && !r.jump && !r.move && !r.feat) {
    const beat = 0.55 + 0.45 * Math.sin(state.time * 14);
    ctx.save(); ctx.globalAlpha = beat; box(x - 3, y - 3, FIGHT_W + 6, FIGHT_H + 6, "rgba(255,84,84,0.10)", 24, c.danger, 5); ctx.restore();
    if (!r.run && !r.boss) snapCall(Math.max(cx, x + FIGHT_W + 160), 118);
  }

  if (r.jump || r.move) { box(x, y, FIGHT_W, FIGHT_H, "rgba(4, 16, 30, 0.55)", 22); drawJumpCall(); drawMoveCall(); }   // held still
  else if (r.feat) {
    if (r.feat.kind !== "dark" && r.feat.kind !== "fade") box(x, y, FIGHT_W, FIGHT_H, "rgba(4, 16, 30, 0.35)", 22);
    drawFeatCall();
  }
  else if (r.run) drawRunCall();
  else if (r.boss) drawBossCall(r, Math.max(cx, x + FIGHT_W + 130));
  else if (r.flash > 0 && !danger) {
    ctx.save(); ctx.globalAlpha = Math.min(1, r.flash * 1.4);
    lakeLabel("IT FIGHTS BACK!", Math.max(cx, x + FIGHT_W + 130), 100, 26, "#ffb27a");
    ctx.restore();
  }
}

/* --------------------------- LANDED, OR LOST ----------------------------- */

function drawCatchCard(b: Banner): void {
  if (b.boss) { drawBossCard(b); return; }
  const k = clamp(b.t / 0.25, 0, 1), cx = ui.W / 2, y = 84 - (1 - k) * 16, sp = b.species as Species | null;
  ctx.save(); ctx.globalAlpha = k;
  if (b.landed && sp) {
    const tags = sp.junk ? [] : catchTags(b);
    if (b.news === "new") tags.unshift(word("NEW FISH", 14, C.gold));
    else if (b.medal) tags.unshift(medalTag(b.medal));
    else if (b.news) tags.unshift(word("BIGGEST YET", 14, C.gold));
    panel(cx - 180, y, 360, tags.length ? 236 : 204);
    label(b.title.toUpperCase(), cx, y + 24, 15, b.look ? RARE[b.look].color : C.green, "center");
    creature(sp, cx, y + 82, 190, 84, { phase: state.time * 6, look: b.look });
    label(sp.name, cx, y + 146, 25, C.white, "center", 330);
    row(sp.junk ? [word(b.sub, 17, C.dim)]
                : [word(fmtKg(b.kg ?? 0), 17, C.dim), word(sp.tier, 17, tierColor(sp.tier)), word("+" + (b.points ?? 0), 19, C.gold)],
        cx, y + 177, "center", 18);
    if (tags.length) {                                    // four at once are drawn a little smaller
      const fit = Math.min(1, 340 / (rowWidth(tags, 16) + 28));
      ctx.save(); ctx.translate(cx, y + 210); ctx.scale(fit, fit); pill(tags, 0, -14, 28, "center", 14, C.well, 16); ctx.restore();
    }
  } else {
    panel(cx - 160, y, 320, sp ? 156 : 84);
    if (sp) creature(sp, cx, y + 46, 130, 58, { phase: state.time * 6, alpha: 0.55 });
    label(b.title, cx, y + (sp ? 98 : 32), 24, C.red, "center");
    label(b.sub, cx, y + (sp ? 126 : 58), 15, C.soft, "center", 290, 600);
  }
  ctx.restore();
}

/* A short toast when something unlocks, so you never miss it. */
export function drawToast(): void {
  const u = state.unlockQueue[0];
  if (!u || !toastFits()) return;
  const fade = Math.min(1, u.t / 0.3, (3.4 - u.t) / 0.5);
  if (fade <= 0) return;
  const w = 330, x = (ui.W - w) / 2;
  ctx.save(); ctx.globalAlpha = fade;
  box(x, 12, w, 56, "#123c30", 20, "rgba(141,240,154,0.6)", 1.5);
  icon(u.kind === "challenge" ? "check" : "trophy", x + 30, 40, 26, C.gold);
  label(u.a.name, x + 56, 31, 16, C.green, "left", w - 72);
  label(u.a.desc, x + 56, 51, 12.5, C.soft, "left", w - 72, 600);
  ctx.restore();
}
