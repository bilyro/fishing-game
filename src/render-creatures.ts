import { ctx, view, roundRect, sceneText } from "./render-scene";
import {
  CONFIG, CHUM_RADIUS,
  LINE_VIBE_STRAIN_START, LINE_VIBE_MAX_AMP, LINE_VIBE_FREQ, LINE_VIBE_SEGMENTS,
  currentRodCosmetic
} from "./config";
import { state } from "./state";
import { gear } from "./gear";
import { getRodTip } from "./rod";
import { clamp } from "./util";
import { creatureThumb } from "./three/stage";
import { THUMB_SPAN } from "./three/thumbs";
import type { CreatureDrawable } from "./types";

/* ------------------------- CREATURES, 2D SIDE -----------------------------
   The creatures themselves are 3D models (three/creatures.ts). What stays
   here is what sits on top of them: mood markers, the golden glow, the line,
   and the small pictures of creatures used by menus and the fight panel.   */

/** A picture of a creature in a panel, `L` virtual units long. */
export function drawCreature(f: CreatureDrawable, alpha: number, L: number): void {
  drawPicture(f, alpha, L, true);
}

/** The pale stand-in for a creature the player has never landed. */
export function drawUnknown(f: CreatureDrawable, alpha: number, L: number): void {
  drawPicture(f, alpha, L, false);
}

function drawPicture(f: CreatureDrawable, alpha: number, L: number, known: boolean): void {
  const w = L * THUMB_SPAN;
  const shot = creatureThumb(known ? f.species : null, f.bodyPhase || 0, w * view.scale);
  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.golden) drawGoldenGlow(L, f.bodyPhase || 0, alpha);
  if (shot) {
    if (f.dir < 0) ctx.scale(-1, 1);
    ctx.globalAlpha *= alpha;
    ctx.drawImage(shot, -w / 2, -w / 2, w, w);
  }
  ctx.restore();
}

/* The golden tell: a soft pulsing halo. Warm enough to notice, subtle enough
   not to read as a number on the fish. */
function drawGoldenGlow(L: number, phase: number, alpha: number): void {
  const pulse = 0.5 + Math.sin(state.time * 3 + phase) * 0.5;
  const glowR = L * 0.95;
  const grad = ctx.createRadialGradient(0, 0, L * 0.1, 0, 0, glowR);
  grad.addColorStop(0, "rgba(255, 214, 90, " + (0.22 + pulse * 0.18).toFixed(3) + ")");
  grad.addColorStop(1, "rgba(255, 214, 90, 0)");
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(0, 0, glowR, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Glow and mood markers over the 3D creatures. */
export function drawFishMarkers(): void {
  for (const f of state.fish) {
    if (f.golden) {
      ctx.save(); ctx.translate(f.x, f.y); drawGoldenGlow(f.species.length, f.bodyPhase, 0.8); ctx.restore();
    }
    // A creature that has noticed the lure stirs the water. You can read that
    // something is coming, and roughly where, but never what it is.
    if (f.mood === "interested") {
      ctx.save();
      ctx.strokeStyle = "#cfe9ff";
      ctx.lineWidth = 2;
      for (let i = 0; i < 2; i++) {
        const t = (state.time * 0.9 + i * 0.5) % 1;
        ctx.globalAlpha = 0.30 - t * 0.24;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, 16 + t * 34, 8 + t * 16, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      sceneText("!", f.x, f.y - 26, 22, "rgba(255,230,163,0.95)", "center", 800);
    } else if (f.mood === "spooked") {
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = "#ff9d9d"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, 22, 10, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      sceneText("?", f.x, f.y - 24, 22, "rgba(255,140,140,0.95)", "center", 800);
    }
  }
}

/* Traces the rod-tip-to-lineEnd curve into the current path — a plain
   quadratic when the line is calm, or a jittered polyline that samples the
   same quadratic and nudges each point sideways when under strain. Both ends
   of the jitter taper to exactly zero, so however loud the vibration gets,
   the path still starts precisely at the rod tip (on its own tangent) and
   ends precisely at lineEndX/Y — no kink, just a live line in between. */
function traceRodLine(
  tipX: number, tipY: number, cx: number, cy: number,
  endX: number, endY: number, amp: number
): void {
  ctx.beginPath();
  if (amp < 0.05) {
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo(cx, cy, endX, endY);
    return;
  }
  for (let i = 0; i <= LINE_VIBE_SEGMENTS; i++) {
    const t = i / LINE_VIBE_SEGMENTS, mt = 1 - t;
    const x = mt * mt * tipX + 2 * mt * t * cx + t * t * endX;
    const y = mt * mt * tipY + 2 * mt * t * cy + t * t * endY;
    const dx = 2 * mt * (cx - tipX) + 2 * t * (endX - cx);
    const dy = 2 * mt * (cy - tipY) + 2 * t * (endY - cy);
    const dlen = Math.hypot(dx, dy) || 1;
    const nx = -dy / dlen, ny = dx / dlen;             // unit normal, for a sideways jitter
    const taper = Math.sin(Math.PI * t);               // 0 at both ends — no kink at the tip
    const noise = Math.sin(state.time * LINE_VIBE_FREQ + t * 21.4) * 0.6 +
                  Math.sin(state.time * LINE_VIBE_FREQ * 1.7 + t * 11.7) * 0.4;
    const off = amp * taper * noise;
    const px = x + nx * off, py = y + ny * off;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
}

export function drawLineAndHook(): void {
  const h = state.hook;
  const biting = state.phase === "biting";
  const inWater = (state.phase === "sinking" || state.phase === "waiting" || state.phase === "biting");

  // Underwater, the line runs to a float sitting on the surface, not straight
  // to the lure — a short leader continues from the float down to the hook.
  // That's what a real bobber rig looks like, and it's why the float used to
  // read as a separate object: nothing actually drew between it and the lure.
  const bob = biting ? Math.sin(state.time * 30) * 6 : 0;
  const floatX = h.x, floatY = CONFIG.WATER_TOP + bob;
  // Between rounds the line just hangs from the rod.
  const idle = state.phase === "ready" || state.phase === "shop" || state.phase === "over";
  const lineEndX = idle ? CONFIG.ROD_X + 3 : inWater ? floatX : h.x;
  const lineEndY = idle ? CONFIG.WATER_TOP - 28 : inWater ? floatY : h.y;

  // The rod tip itself may be bent by fight tension (state.rodBend, eased in
  // update.ts) — read the same live tip/tangent the rod is actually drawn
  // with (rod.ts) so the line never drifts from it.
  const tip = getRodTip(state.rodBend);

  // The control point sits along the tip's own tangent, a fraction of the
  // way to the line's end, so it leaves the tip on the rod's own tangent
  // instead of kinking off in some unrelated direction — then bends to reach it.
  const lineDist = Math.hypot(lineEndX - tip.x, lineEndY - tip.y);
  const reach = Math.min(clamp(lineDist * 0.35, 20, 90), lineDist * 0.5);
  const cx = tip.x + tip.dirX * reach;
  const cy = tip.y + tip.dirY * reach;

  // Line vibration: a fast, subtle jitter that grows as STRAIN nears the snap
  // threshold and disappears once it's low (or nothing is hooked at all).
  const activeReel = state.phase === "reeling" ? state.reel : null;
  const strainT = activeReel
    ? clamp((activeReel.strain - LINE_VIBE_STRAIN_START) / (1 - LINE_VIBE_STRAIN_START), 0, 1)
    : 0;
  const vibeAmp = strainT * LINE_VIBE_MAX_AMP;

  // A soft dark under-stroke first, so the thin bright line on top stays
  // readable against both the pale sky and the dark hills.
  ctx.strokeStyle = "rgba(4, 10, 18, 0.30)";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  traceRodLine(tip.x, tip.y, cx, cy, lineEndX, lineEndY, vibeAmp);
  ctx.stroke();

  // Cosmetic-only: the pale main line stroke follows the same selected
  // ROD_COSMETICS entry as the rod itself (three/dock.ts), so
  // the two always change together. The dark under-stroke just above stays
  // fixed — it exists purely for legibility against sky/water, not as part
  // of the cosmetic.
  ctx.strokeStyle = currentRodCosmetic(state.rodCosmetic).lineColor;
  ctx.lineWidth = 1.6;
  traceRodLine(tip.x, tip.y, cx, cy, lineEndX, lineEndY, vibeAmp);
  ctx.stroke();

  // Jig pulses
  for (const p of state.pulses) {
    ctx.save();
    ctx.globalAlpha = (p.big ? 0.55 : 0.4) * (1 - p.t / 0.9);
    ctx.strokeStyle = p.big ? "#9df3bd" : "#ffe08a";
    ctx.lineWidth = p.big ? 5 : 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 20 + p.t * (p.big ? CHUM_RADIUS / 0.9 : 240), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (inWater) {
    // Leader: float straight down to the lure, fading out with depth so it
    // doesn't read as a second rigid rod through the water.
    const leaderGrad = ctx.createLinearGradient(floatX, floatY, h.x, h.y);
    leaderGrad.addColorStop(0, "rgba(232, 244, 255, 0.55)");
    leaderGrad.addColorStop(1, "rgba(232, 244, 255, 0.10)");
    ctx.strokeStyle = leaderGrad;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(floatX, floatY);
    ctx.lineTo(h.x, h.y);
    ctx.stroke();


    ctx.strokeStyle = "rgba(200, 240, 255, 0.30)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      const t = (state.time * 0.8 + i * 0.5) % 1;
      ctx.globalAlpha = 0.35 * (1 - t);
      ctx.beginPath();
      ctx.ellipse(floatX, floatY + 2, 16 + t * 46, 5 + t * 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  if (biting) {
    const pulse = 0.6 + Math.sin(state.time * 12) * 0.4;
    ctx.save(); ctx.globalAlpha = pulse;
    sceneText(CONFIG.HIDE_FISH ? "SOMETHING’S ON!" : "FISH ON!",
         h.x, CONFIG.WATER_TOP - 52, 44, "#ffdf6b", "center", 800);
    ctx.restore();
    const w = 220, x = h.x - w / 2, y = CONFIG.WATER_TOP - 38;
    ctx.fillStyle = "rgba(0,0,0,0.4)"; roundRect(x, y, w, 8, 4); ctx.fill();
    ctx.fillStyle = "#ffdf6b";
    roundRect(x, y, w * clamp(state.bite.timer / gear.reactWindow(), 0, 1), 8, 4); ctx.fill();
  }
}
