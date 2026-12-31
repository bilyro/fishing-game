import { ctx, canvas, view, text, FONT } from "./render-scene";
import { dayNight } from "./palette";
import { drawStage, stageLost, stageReady } from "./three/stage";
import { drawFishMarkers } from "./render-creatures";
import { drawLineAndHook } from "./render-line";
import { drawCrowns } from "./render-splash";
import { drawRoundOver } from "./screen-over";
import { drawRunWake } from "./render-runs";
import { drawJumpSplash } from "./render-jumps";
import { drawMoveScene } from "./render-moves";
import { drawFeatFront, drawFeatScene } from "./render-feats";
import { drawAim, drawEffects, drawFightShade, drawHud, drawToast } from "./render-hud";
import { drawTitle, drawPause, drawTreasure, drawOptions } from "./screen-menus";
import { drawShop } from "./screen-shop";
import { drawLogbook } from "./screen-logbook";
import { clearButtons, drawFocus, startUi } from "./ui";
import { CONFIG } from "./config";
import { state, currentSeason } from "./state";

/* -------------------------------- RENDER ---------------------------------
   render() is what boot.ts's frame loop calls every tick: the 3D lake, then
   the marks that sit on it, then the HUD and menus on top (ui.ts).         */

// How much the Calmer camera option dampens state.shakeMag: a small fraction
// rather than zero, so a lunge still tells you something happened.
const REDUCED_SHAKE_MULT = 0.15;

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
  ctx.font = "800 " + (u * 5.6) + "px " + FONT;
  ctx.fillText("Turn your device", W / 2, H / 2 + u * 26);
  ctx.fillStyle = "rgba(207,233,255,0.75)";
  ctx.font = "500 " + (u * 3.6) + "px " + FONT;
  ctx.fillText("Dockside is played in landscape.", W / 2, H / 2 + u * 34);
  ctx.fillStyle = "rgba(124,232,164,0.85)";
  ctx.font = "600 " + (u * 3.2) + "px " + FONT;
  ctx.fillText("Your round is paused.", W / 2, H / 2 + u * 41);
}

/* Wraps the repeated "clip to the real 1280x720 viewport, run some draws,
   undo the clip" shape render() needs at several points (fix-pillarbox-fish-
   leak and its followups) — was 4 copies of the same 4 lines, now one call
   site each (codebase-cleanup-audit-fixes). */
function withEntityClip(fn: () => void): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CONFIG.VW, CONFIG.VH);
  ctx.clip();
  fn();
  ctx.restore();
}

export function render(): void {
  clearButtons();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!stageReady()) {
    drawNotice("This game needs 3D graphics", "Your browser has WebGL turned off or does not support it.",
               "Turn on hardware acceleration, or try another browser.");
    return;
  }
  if (stageLost()) { drawNotice("One moment…", "Your device paused the graphics. The round is on hold until they return."); return; }

  // Camera shake: a small decaying offset set by a lunge (update.ts). Both
  // layers get the same one, and `view` itself is never touched, so a shake
  // mid-fight cannot change what a tap lands on. Driven by the clock rather
  // than the seeded RNG, which only the rules may draw from.
  const shakeMag = state.settings.reduceShake ? state.shakeMag * REDUCED_SHAKE_MULT : state.shakeMag;
  const shaking = shakeMag > 0.02 ? shakeMag : 0;
  const cam = {
    scale: view.scale,
    offX: view.offX + Math.sin(state.time * 53) * shaking * view.scale,
    offY: view.offY + Math.cos(state.time * 47) * shaking * view.scale
  };

  const season = currentSeason();
  drawStage(cam, canvas.width, canvas.height, dayNight(), season);

  ctx.save();
  ctx.setTransform(cam.scale, 0, 0, cam.scale, cam.offX, cam.offY);
  // Marks on the lake stay inside the 1280x720 play area; the shades do not.
  withEntityClip(drawFishMarkers);
  drawFightShade();
  withEntityClip(() => { drawLineAndHook(); drawRunWake(); drawJumpSplash(); drawCrowns(); drawMoveScene(); drawFeatScene(false); drawAim(); });
  drawFeatScene(true); drawFeatFront();
  drawEffects();

  startUi(cam.offX - view.offX, cam.offY - view.offY);
  if (!state.logOpen && !state.settingsOpen) {       // these two stand alone over the lake
    drawHud();
    drawTitle();
    drawRoundOver();
    drawShop();
    drawTreasure();
    drawPause();
  }
  drawOptions();
  drawLogbook();
  drawToast();
  drawFocus();
  ctx.restore();

  drawRotatePrompt();
}

/** A plain full-screen message for when the lake cannot be drawn. */
function drawNotice(title: string, ...lines: string[]): void {
  ctx.fillStyle = "#05080f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.offX, view.offY);
  text(title, CONFIG.VW / 2, 330, 40, "#ffffff", "center", 800);
  lines.forEach((l, i) => text(l, CONFIG.VW / 2, 376 + i * 32, 22, "rgba(207,233,255,0.8)", "center", 500));
}
