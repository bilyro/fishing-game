import { ctx, tierColor } from "./render-scene";
import { C, ui, cover, box, label, lakeLabel, row, pill, word, icon, creature } from "./ui";
import type { Bit } from "./ui";
import { REVEAL_STAMP as STAMP, REVEAL_TURN as TURN, SPECIES, fmtKg } from "./config";
import { RARE } from "./rares";
import { state } from "./state";
import { MEDAL_COLORS, MEDAL_NAMES } from "./medals";
import { isCoarsePointer } from "./input";
import { clamp } from "./util";
import type { Banner, Species } from "./types";

/* ------------------------------ A NEW FISH -------------------------------
   The first time a kind is landed, its shadow turns into the drawn fish and
   is stamped into the logbook. The clock waits (update.ts).                */

const FISH = SPECIES.filter((s) => !s.junk);
const out = (v: number): number => 1 - Math.pow(1 - clamp(v, 0, 1), 3);

function halo(x: number, y: number, r: number, rgb: string, alpha: number): void {
  const g = ctx.createRadialGradient(x, y, 20, x, y, r);
  g.addColorStop(0, "rgba(" + rgb + "," + alpha + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)");
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** What else was special about it, as the catch card would say. */
export function catchTags(b: Banner): Bit[] {
  const tags: Bit[] = [];
  if ((b.mult ?? 1) > 1) tags.push(word("COMBO x" + b.mult, 14, C.gold));
  if (b.clean) tags.push(word("CLEAN CATCH", 14, C.green));
  if (b.newLook) tags.push(word("NEW COLOR", 14, RARE[b.look!].color));
  if (b.wanted) tags.push(word("WANTED +" + b.wanted, 14, C.coin));
  return tags;
}
export const medalTag = (m: number): Bit => word(MEDAL_NAMES[m]!.toUpperCase() + " SIZE", 14, MEDAL_COLORS[m]!);

export function drawReveal(b: Banner): void {
  cover(); cover(0.9);
  const cx = ui.W / 2, cy = ui.H / 2, fy = cy - 42, t = b.t, sp = b.species as Species, shown = t >= TURN;
  if (shown) {
    const pop = out((t - TURN) / 0.35), k = 0.78 + 0.22 * pop + Math.sin(pop * Math.PI) * 0.12;
    ctx.save(); ctx.translate(cx, fy); ctx.rotate(t * 0.25); ctx.globalAlpha = 0.17 * pop; ctx.fillStyle = "#ffe28a";
    for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(300, -34); ctx.lineTo(300, 34); ctx.fill(); }
    ctx.restore();
    halo(cx, fy, 210, "255,236,170", 0.55);
    creature(sp, cx, fy, 320 * k, 150 * k, { phase: state.time * 5, look: b.look });
    if (t < TURN + 0.25) {
      ctx.save(); ctx.globalAlpha = 1 - (t - TURN) / 0.25; ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.ellipse(cx, fy, 190, 95, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  } else {
    const k = 0.7 + 0.3 * out(t / TURN);
    halo(cx, fy, 240, "95,198,232", 0.75);
    creature(sp, cx + Math.sin(t * 22) * 6 * (t / TURN), fy, 320 * k, 150 * k, { shape: true, phase: state.time * 9 });
  }

  lakeLabel(shown ? b.look ? "A NEW FISH, AND " + RARE[b.look].name.toUpperCase() + "!" : "A NEW FISH!" : "WHAT IS IT?", cx, cy - 184, 24, shown ? C.gold : C.white);
  if (t > TURN + 0.2) {
    const tags = catchTags(b);
    if (tags.length) pill(tags, cx, cy - 160, 28, "center", 14, C.panel, 16);
    lakeLabel(sp.name, cx, cy + 66, 36, C.white);
    row([word(fmtKg(b.kg ?? 0), 17, C.soft), medalTag(b.medal ?? 1), word(sp.tier, 17, tierColor(sp.tier)), word("+" + (b.points ?? 0), 20, C.gold)],
        cx, cy + 106, "center", 16);
  }
  if (t > STAMP - 0.3) {
    ctx.save(); ctx.globalAlpha = clamp((t - STAMP + 0.3) / 0.2, 0, 1);
    box(cx - 165, cy + 130, 330, 50, "#f4ead2", 14);
    icon("book", cx - 138, cy + 155, 28, "#6a4a1c");
    label("LOGBOOK", cx - 114, cy + 146, 11, "#8a6a38");
    label(FISH.filter((s) => state.stats.species[s.id]?.count).length + " of " + FISH.length + " fish found", cx - 114, cy + 165, 16, C.ink);
    ctx.restore();
  }
  if (t > STAMP) {                                        // the stamp comes down
    const k = out((t - STAMP) / 0.18), s = 2.2 - 1.2 * k, red = "#c0392b";
    ctx.save(); ctx.translate(cx + 122, cy + 153); ctx.rotate(-0.22); ctx.scale(s, s); ctx.globalAlpha = k; ctx.strokeStyle = red;
    for (const [r, w] of [[32, 3.5], [26, 1.5]] as const) { ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); }
    label("NEW", 0, 0, 16, red, "center");
    ctx.restore();
    label(isCoarsePointer ? "Tap to go on" : "Press Space to go on", cx, cy + 199, 13, C.dim, "center", 0, 600);
  }
}
