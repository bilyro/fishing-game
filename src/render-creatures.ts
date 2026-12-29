import { ctx, sceneText } from "./render-scene";
import { CONFIG } from "./config";
import { state } from "./state";
import { haloOf } from "./rares";
import type { Look } from "./types";
import { C, box, lakeToUi } from "./ui";

/* ------------------------- CREATURES, 2D SIDE -----------------------------
   The creatures in the lake are drawn by three/creatures.ts. What stays
   here is what sits on top of them: mood markers and the glow of a rare one. */

/* A rare colour's tell, on a fish not known yet too: a soft pulsing halo. Warm enough to notice, subtle enough
   not to read as a number on the fish. */
function drawGlow(look: Look, L: number, phase: number, alpha: number): void {
  const pulse = 0.5 + Math.sin(state.time * 3 + phase) * 0.5;
  const glowR = L * 0.95, rgb = haloOf(look, state.time);
  const grad = ctx.createRadialGradient(0, 0, L * 0.1, 0, 0, glowR);
  grad.addColorStop(0, "rgba(" + rgb + "," + (0.22 + pulse * 0.18).toFixed(3) + ")");
  grad.addColorStop(1, "rgba(" + rgb + ",0)");
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(0, 0, glowR, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Glow and mood markers over the 3D creatures. */
export function drawFishMarkers(): void {
  for (const f of state.fish) {
    if (f.look) {
      ctx.save(); ctx.translate(f.x, f.y); drawGlow(f.look, f.species.length, f.bodyPhase, 0.8); ctx.restore();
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
    } else if (f.mood === "spooked" || f.shyT > CONFIG.SHY_SECONDS - 1.2) {
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = "#ff9d9d"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, 22, 10, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      sceneText("?", f.x, f.y - 24, 22, "rgba(255,140,140,0.95)", "center", 800);
    }
  }
}

/** Where the "!" of an interested creature goes, in UI units. */
export function bangSpot(f: { x: number; y: number }): { x: number; y: number; r: number } {
  const p = lakeToUi(f.x, f.y - 34);
  return { x: p.x, y: Math.max(20, p.y - 4), r: 17 };
}

/** The "!" marks. The HUD draws these after its own parts: nothing may cover them. */
export function drawBites(): void {
  // Only over the nearest two, or a crowd of them hides the fish. The rest still stir the water.
  if (state.popups.some((u) => u.size)) return;               // big news has the lake to itself
  const h = state.hook, far = (f: { x: number; y: number }): number => Math.hypot(f.x - h.x, f.y - h.y);
  const near = state.fish.filter((f) => f.mood === "interested").sort((a, b) => far(a) - far(b)).slice(0, 2);
  for (const f of near) {
    const s = bangSpot(f), r = s.r * (1 + Math.sin(state.time * 9) * 0.08);
    box(s.x - r - 5, s.y - r - 5, r * 2 + 10, r * 2 + 10, C.white, r + 5);      // stands out on gold too
    box(s.x - r - 3, s.y - r - 3, r * 2 + 6, r * 2 + 6, "#43290a", r + 3);
    box(s.x - r, s.y - r, r * 2, r * 2, C.gold, r);
    box(s.x - 3.5, s.y - 11, 7, 14, C.ink, 3.5);
    box(s.x - 4, s.y + 5.5, 8, 8, C.ink, 4);
  }
}
