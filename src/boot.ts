import { canvas, view, plantLakebed, placeStars, placeClouds, placeCaustics } from "./render-scene";
import { CONFIG } from "./config";
import { state, setPhase } from "./state";
import { input, PAD, padHit } from "./input";
import { openShop, update } from "./update";
import { titleShopRect, logbookTabRect } from "./render-panels";
import { shopCardAt } from "./shop-layout";
import { ensureAudio, audio } from "./audio";
import { loadSave, persist } from "./storage";
import { pickSessionChallenges } from "./achievements";
import { stockLake } from "./spawn";
import { render } from "./render";
import { clamp } from "./util";

/* -------------------------------- BOOT ---------------------------------- */

function resize(): void {
  const dpr = window.devicePixelRatio || 1;
  canvas.width  = Math.floor(Math.max(1, window.innerWidth) * dpr);
  canvas.height = Math.floor(Math.max(1, window.innerHeight) * dpr);
  const scale = Math.min(canvas.width / CONFIG.VW, canvas.height / CONFIG.VH);
  view.scale = scale;
  view.offX = (canvas.width - CONFIG.VW * scale) / 2;
  view.offY = (canvas.height - CONFIG.VH * scale) / 2;

  // Grow the steering pad on small screens until it clears the platform minimum.
  // cssPerVirtual converts a virtual unit to a CSS pixel at the current size.
  const cssPerVirtual = scale / dpr;
  PAD.s = clamp(CONFIG.MIN_TOUCH_PX / cssPerVirtual, PAD.base, 118);
  PAD.y = CONFIG.VH - (PAD.s * 3 + PAD.gap * 2) - 26;

  // Portrait leaves the letterboxed game about a quarter of the screen, which is
  // unplayable — ask for a turn rather than pretend it fits.
  state.needsRotate = window.innerHeight > window.innerWidth * 1.05;
}

// TypeScript's DOM lib doesn't model ScreenOrientation.lock() — it's still an
// experimental API that not every browser implements — so this one call is
// bridged through a narrow local type instead of `any`.
interface LockableOrientation {
  lock?: (orientation: string) => Promise<void>;
}

/* Best effort only: most browsers refuse to lock orientation outside fullscreen,
   so this must never throw or block anything. */
function tryLockLandscape(): void {
  try {
    const o = window.screen && (window.screen.orientation as unknown as LockableOrientation | undefined);
    if (o && o.lock) {
      const r = o.lock("landscape");
      if (r && r.catch) r.catch(() => {});
    }
  } catch (e) { /* unsupported — the rotate prompt covers it */ }
}

function toVirtual(clientX: number, clientY: number): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  return {
    x: ((clientX - rect.left) * dpr - view.offX) / view.scale,
    y: ((clientY - rect.top) * dpr - view.offY) / view.scale
  };
}

window.addEventListener("resize", resize);
window.addEventListener("orientationchange", resize);

window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();                      // never scroll the page
    ensureAudio();
    if (!e.repeat) { input.pressed = true; input.justPressed = true; }
  }
  // S is WASD "down" everywhere, but on the title screen there is no lure to
  // steer, so it opens the shop there. Checked first, or the movement branch
  // below would swallow it.
  else if (e.code === "KeyS" && state.phase === "ready" && !state.helpOpen && !state.logOpen) {
    e.preventDefault(); ensureAudio(); openShop(false);
  }
  // The logbook has no lure to steer while it's open, so arrow keys flip its
  // tab instead. Checked first, or the movement branch below would swallow it
  // and also leave input.dx/stepX set for whenever the round resumes.
  else if   ((e.code === "ArrowLeft" || e.code === "ArrowRight") && state.logOpen) {
    e.preventDefault(); state.logTab = state.logTab === "creatures" ? "achievements" : "creatures";
  }
  else if   (e.code === "ArrowUp"    || e.code === "KeyW") { e.preventDefault(); input.dy = -1; if (!e.repeat) input.stepY = -1; }
  else if   (e.code === "ArrowDown"  || e.code === "KeyS") { e.preventDefault(); input.dy =  1; if (!e.repeat) input.stepY =  1; }
  else if   (e.code === "ArrowLeft"  || e.code === "KeyA") { e.preventDefault(); input.dx = -1; if (!e.repeat) input.stepX = -1; }
  else if   (e.code === "ArrowRight" || e.code === "KeyD") { e.preventDefault(); input.dx =  1; if (!e.repeat) input.stepX =  1; }
  else if   (e.code === "KeyM") { audio.muted = !audio.muted; }
  else if   (e.code === "KeyH" || e.code === "Slash") { state.helpOpen = !state.helpOpen; state.logOpen = false; }
  else if   (e.code === "KeyL") {
    state.logOpen = !state.logOpen; state.helpOpen = false;
    if (state.logOpen) state.logTab = "creatures";     // always open on the same tab
  }
});

window.addEventListener("keyup", (e) => {
  if (e.code === "Space") { input.pressed = false; input.justReleased = true; }
  else if (e.code === "ArrowUp"   || e.code === "KeyW" ||
           e.code === "ArrowDown" || e.code === "KeyS") input.dy = 0;
  else if (e.code === "ArrowLeft" || e.code === "KeyA" ||
           e.code === "ArrowRight"|| e.code === "KeyD") input.dx = 0;
});

canvas.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  ensureAudio();
  tryLockLandscape();
  const v = toVirtual(e.clientX, e.clientY);
  input.px = v.x; input.py = v.y;
  // Both overlays sit on top of whatever phase is underneath (often the title
  // screen) and must swallow every click themselves — falling through used to
  // let a miss also set input.hitTitleShop / hit the steering pad underneath,
  // which then fired on some *later* click once the overlay had already closed.
  if (state.logOpen) {
    const hit = (["creatures", "achievements"] as const).find((tab) => {
      const r = logbookTabRect(tab);
      return v.x >= r.x && v.x <= r.x + r.w && v.y >= r.y && v.y <= r.y + r.h;
    });
    if (hit) state.logTab = hit;               // tapping a tab switches it, not closes the logbook
    else { input.pressed = true; input.justPressed = true; }
    return;
  }
  if (state.helpOpen) {
    input.pressed = true; input.justPressed = true;
    return;
  }
  if (state.phase === "shop") {
    const card = shopCardAt(v.x, v.y);
    if (card >= 0) state.shopSel = card;      // click a card to select, press to take it
    input.pressed = true; input.justPressed = true;
    return;
  }
  if (state.phase === "ready") {
    const t = titleShopRect();
    input.hitTitleShop = v.x >= t.x && v.x <= t.x + t.w && v.y >= t.y && v.y <= t.y + t.h;
  }
  const b = padHit(v.x, v.y);
  if (b) { input.dx = b.dx || 0; input.dy = b.dy || 0; input.btn = 1; return; }
  input.pressed = true;
  input.justPressed = true;
});

window.addEventListener("pointerup", () => {
  if (input.btn) { input.dx = 0; input.dy = 0; input.btn = 0; return; }
  if (input.pressed) input.justReleased = true;
  input.pressed = false;
});

window.addEventListener("blur", () => {
  input.pressed = false; input.dx = 0; input.dy = 0; input.btn = 0;
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    persist();                              // last chance on mobile, where unload is unreliable
    if (state.phase !== "ready" && state.phase !== "over" && state.phase !== "paused") setPhase("paused");
  } else if (state.phase === "paused") {
    last = performance.now();               // don't bill the player for time away
    setPhase(state.prevPhase);
  }
});

// Belt and braces on the way out. `pagehide` fires in cases `beforeunload` misses.
window.addEventListener("beforeunload", persist);
window.addEventListener("pagehide", persist);

let last = performance.now();
function frame(now: number): void {
  const dt = Math.min((now - last) / 1000, 0.05);   // clamped so a stall can't teleport anything
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

plantLakebed();
placeStars();
placeClouds();
placeCaustics();

const save = loadSave();
state.best = save.best;
state.coins = save.coins;
state.upgrades = save.upgrades;
state.skills = save.skills;
state.heaviest = save.heaviest;
state.heaviestName = save.heaviestName;
state.stats = save.stats;
state.achieved = save.achieved;
state.unlocks = save.unlocks;

// Opening the page starts a new session. Register it straight away, so even a
// visit where nothing is caught is recorded and the save is known to be writable.
state.session.n = save.sessions + 1;
state.session.started = Date.now();
state.session.lastPlayed = save.lastPlayed;
pickSessionChallenges();
persist();

stockLake();
resize();
requestAnimationFrame(frame);
