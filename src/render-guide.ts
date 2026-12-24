import { ctx, font } from "./render-scene";
import { state } from "./state";
import { input, isCoarsePointer, PAD_BUTTONS, padRect } from "./input";
import { C, ui, lakeToUi, box, panel, label, button, word } from "./ui";
import { endGuide, guideFish, type GuideStep } from "./guide";
import { fightRect, jigRect } from "./render-hud";

/* ------------------------- THE GUIDE, ON SCREEN ---------------------------
   One short instruction on a card at the bottom, and a gold glow or a bobbing
   arrow on the thing to touch. Reads guide.ts, changes nothing.            */

const WORDS: Record<GuideStep, [string, string, string?]> = {   // title, by touch, by keys
  cast: ["Cast your line", "Hold anywhere, then let go", "Hold Space, then let go"],
  move: ["Find the fish", "Use the arrows to move your bait", "Use the arrow keys to move your bait"],
  jig:  ["Call the fish", "Tap JIG", "Press Space"],
  wait: ["Here it comes!", "Wait for the bite"],
  bite: ["A bite!", "Tap now", "Press Space now"],
  reel: ["Keep the yellow mark on the fish", "Hold to go up, let go to drop", "Hold Space to go up, let go to drop"],
  done: ["You caught your first fish!", "Now the clock starts"]
};

export function drawGuide(hs: number): void {
  const g = state.guide;
  if (!g || state.phase === "paused") return;
  const step = g.step as GuideStep, [title, touch, keys] = WORDS[step];
  drawPointer(step);
  drawCard(step, step === "cast" && input.pressed ? "Now let go!" : title, isCoarsePointer ? touch : keys ?? touch, hs);
}

function textWidth(s: string, size: number): number { font(size, 800); return ctx.measureText(s).width; }

function drawCard(step: GuideStep, title: string, sub: string, hs: number): void {
  const skip = step !== "done", skipW = isCoarsePointer ? 74 : 98, rest = 36 + (skip ? skipW + 6 : 0);
  // In a fight it stands to the right of the gauge, which reaches down to here.
  const f = fightRect(), left = step === "reel" ? f.x + f.w + 44 : 8;
  const text = Math.min(380, ui.W - 8 - left - rest, Math.max(textWidth(title, 18 * hs), textWidth(sub, 14 * hs)));
  const w = rest + text, x = Math.max(left, (ui.W - w) / 2), y = ui.H - 66;
  panel(x, y, w, 58, 20);
  label(title, x + 18, y + 20, 18 * hs, C.gold, "left", text);
  label(sub, x + 18, y + 42, 14 * hs, C.white, "left", text);
  if (skip) button("skip", x + w - skipW - 7, y + 7, skipW, 44, [word(isCoarsePointer ? "SKIP" : "SKIP (X)", 14, C.soft)], endGuide, 14);
}

/* A fat gold arrow that bobs toward (x, y), coming from the side `from`. */
function arrow(x: number, y: number, from: "top" | "right"): void {
  const bob = 4 + Math.abs(Math.sin(state.time * 4)) * 8;
  ctx.save(); ctx.translate(x, y);
  if (from === "right") ctx.rotate(Math.PI / 2);
  ctx.translate(0, -bob);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(-17, -19); ctx.lineTo(-7, -19); ctx.lineTo(-7, -36);
  ctx.lineTo(7, -36); ctx.lineTo(7, -19); ctx.lineTo(17, -19); ctx.closePath();
  ctx.lineJoin = "round"; ctx.lineWidth = 5; ctx.strokeStyle = "#43290a"; ctx.stroke();
  ctx.fillStyle = C.gold; ctx.fill();
  ctx.restore();
}

/** A pulsing gold outline round a control. */
function glow(x: number, y: number, w: number, h: number, r: number): void {
  const k = Math.sin(state.time * 6) * 0.5 + 0.5, m = 3 + k * 4;
  ctx.save(); ctx.globalAlpha = 0.6 + k * 0.4;
  box(x - m, y - m, w + m * 2, h + m * 2, "rgba(255,215,94,0.12)", r + m, C.gold, 3.5);
  ctx.restore();
}

/** Rings spreading from a spot: touch here. */
function ripples(x: number, y: number): void {
  ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 3.5;
  for (let i = 0; i < 2; i++) {
    const t = (state.time * 0.8 + i * 0.5) % 1;
    ctx.globalAlpha = 1 - t;
    ctx.beginPath(); ctx.arc(x, y, 14 + t * 34, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawPointer(step: GuideStep): void {
  const fish = guideFish(), lure = lakeToUi(state.hook.x, state.hook.y);
  if (step === "cast") {
    if (input.pressed) return;
    const p = lakeToUi(760, 440);
    if (isCoarsePointer) ripples(p.x, p.y);
    else {                                                  // the key itself
      const y = ui.H - 140 + Math.sin(state.time * 4) * 3;
      glow(ui.W / 2 - 70, y, 140, 38, 10);
      box(ui.W / 2 - 70, y, 140, 38, C.white, 10);
      label("SPACE", ui.W / 2, y + 19, 16, C.ink, "center");
    }
  } else if (step === "move" && fish) {
    const p = lakeToUi(fish.x, fish.y), dx = fish.x - state.hook.x, dy = fish.y - state.hook.y;
    ripples(p.x, p.y);
    arrow(p.x, p.y - 16, "top");
    if (state.phase !== "waiting") return;
    for (const b of PAD_BUTTONS) {                          // the arrows that lead there
      if (!(b.dx ? b.dx * dx > 70 : b.dy * dy > 70)) continue;
      const r = padRect(b); glow(r.x, r.y, r.w, r.h, 16);
    }
  } else if (step === "jig") {
    const r = jigRect();
    glow(r.x, r.y, r.w, r.h, r.w / 2);
    arrow(r.x + r.w / 2, r.y - 8, "top");
  } else if (step === "bite") ripples(lure.x, lure.y);
  else if (step === "reel") {
    const r = fightRect();
    glow(r.x, r.y, r.w, r.h, 22);
    const mark = r.y + 14 + (r.h - 28) * (1 - (state.reel?.marker ?? 0.5));
    arrow(r.x + r.w + 6, mark, "right");
  }
}
