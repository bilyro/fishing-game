import { ctx } from "./render-scene";
import { C, ui, box, panel, label, lakeLabel, row, pill, word, sign, creature } from "./ui";
import { BOSS_TIRED_SECONDS, CONFIG, fmtKg, pointsFor } from "./config";
import { bossRound } from "./bosses";
import { state } from "./state";
import { clamp } from "./util";
import type { Banner, Reel, RoamingFish, Species } from "./types";

/* ------------------------------ BOSS SCREENS -----------------------------
   What a fight with a giant adds to the HUD: its header with a mark for each
   of the three rounds, the call when it runs, and a bigger catch card.     */

const gold = (x: number, y: number, w: number, h: number): void => {
  ctx.strokeStyle = C.gold; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x + 1, y + 1, w - 2, h - 2, 17); ctx.stroke();
};

export function drawBossHeader(r: Reel, fish: RoamingFish): void {
  const s = fish.species, x = ui.W / 2 - 165, y = 10, at = bossRound(r);
  panel(x, y, 330, 76); gold(x, y, 330, 76);
  creature(s, x + 58, y + 38, 94, 54, { phase: state.time * 6 });
  box(x + 114, y + 9, 58, 19, C.gold, 9.5); label("GIANT", x + 143, y + 18.5, 13, C.ink, "center");
  label(s.name, x + 114, y + 40, 17, C.white, "left", 200);
  row([word(fmtKg(fish.kg), 13, C.dim), word("+" + pointsFor(fish), 13, C.green)], x + 114, y + 61);
  // One mark for each round: full once it is behind you, half lit while fighting.
  for (let i = 0; i < 3; i++) box(x + 236 + i * 28, y + 56, 22, 9, i < at - 1 ? C.gold : i === at - 1 ? "rgba(255,215,94,0.4)" : C.well, 4.5, i < at ? C.gold : "rgba(255,255,255,0.25)", 1.5);
}

/** "IT'S RUNNING!", then a word when it gives up the run. */
export function drawBossCall(r: Reel, x: number): void {
  const t = r.boss!.t;
  if (t <= 0) return;
  const running = t > BOSS_TIRED_SECONDS, k = running ? 1 + Math.sin(state.time * 14) * 0.05 : 1;
  ctx.save();
  ctx.translate(x, 116); ctx.scale(k, k);
  ctx.globalAlpha = running ? 1 : clamp(t - BOSS_TIRED_SECONDS + 1.4, 0, 1);
  if (ctx.globalAlpha > 0) lakeLabel(running ? "IT'S RUNNING!" : "IT'S TIRING!", 0, 0, running ? 34 : 24, running ? "#ffb27a" : "#9df3bd");
  ctx.restore();
}

/** A long giant would be a thin line in the zone, so show its head there. */
export function drawZoneFish(s: Species, x: number, y: number, h: number): void {
  if (s.id !== "sea_serpent") { creature(s, x, y, 40, Math.min(28, h), { phase: state.time * 12 }); return; }
  ctx.save(); ctx.beginPath(); ctx.rect(x - 20, y - h / 2, 40, h); ctx.clip();
  creature(s, x - 34, y + 4, 108, 60, { phase: state.time * 12 });
  ctx.restore();
}

/** The celebration for a landed giant. */
export function drawBossCard(b: Banner): void {
  const s = b.species as Species, k = clamp(b.t / 0.35, 0, 1), cx = ui.W / 2, y = 62 - (1 - k) * 18, w = 460, h = 304;
  ctx.save(); ctx.globalAlpha = k;
  // Slow rays of light behind the card.
  ctx.save(); ctx.translate(cx, y + 110); ctx.rotate(state.time * 0.15);
  ctx.fillStyle = "rgba(255, 215, 94, 0.13)";
  for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 400, 0, 0.2); ctx.fill(); }
  ctx.restore();
  panel(cx - w / 2, y, w, h); gold(cx - w / 2, y, w, h);
  label("GIANT LANDED!", cx, y + 28, 24, C.gold, "center");
  creature(s, cx, y + 104, 380, 122, { phase: state.time * 5 });
  label(s.name, cx, y + 185, 28, C.white, "center", w - 30);
  row([word(fmtKg(b.kg ?? 0), 20, C.white), word("+" + (b.points ?? 0), 20, C.gold), ...(b.clean ? [word("CLEAN CATCH", 14, C.green)] : [])], cx, y + 218, "center", 18);
  pill([sign("coin", 26), word("+" + b.boss!.prize + " coins", 22, C.coin)], cx, y + 236, 38, "center", 18, C.well);
  label(b.boss!.record ? "New on your trophy board" : "Your best is still " + fmtKg(state.trophies[s.id] ?? 0), cx, y + h - 14, 13, b.boss!.record ? C.green : C.dim, "center");
  ctx.restore();
}
