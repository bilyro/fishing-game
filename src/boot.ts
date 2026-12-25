import { canvas, view } from "./render-scene";
import { resizeStage, stageLost, stageReady, startStage } from "./three/stage";
import { CONFIG, SWIPE_UNITS } from "./config";
import { state, setPhase, menuOpen, inRound, openLog } from "./state";
import { input, press, release, letGo, padHit, resizePad, steerAt } from "./input";
import { pauseRound, resumeRound, update } from "./update";
import { moveFocus, pressFocus, resizeUi, tap, ui } from "./ui";
import { closeFish, LOG_TABS } from "./screen-logbook";
import { closeAsk, SHOP_TABS } from "./screen-shop";
import { ensureAudio, updateAudio, audio } from "./audio";
import { loadSave, persist } from "./storage";
import { pickSessionChallenges } from "./achievements";
import { stockLake } from "./spawn";
import { leaveTreasure } from "./bonus";
import { endGuide } from "./guide";
import { render } from "./render";
import { App } from "@capacitor/app";

/* -------------------------------- BOOT ---------------------------------- */

// Hidden zero-size element (index.html) whose padding is set from the CSS
// env(safe-area-inset-*) values — the only way to read them from JS.
const safeAreaProbe = document.getElementById("safe-area-probe");

function resize(): void {
  const dpr = window.devicePixelRatio || 1;
  canvas.width  = Math.floor(Math.max(1, window.innerWidth) * dpr);
  canvas.height = Math.floor(Math.max(1, window.innerHeight) * dpr);
  resizeStage(window.innerWidth, window.innerHeight);

  // Safe-area insets (notch, rounded corners, home-indicator bar) — read from
  // a hidden probe element in index.html whose padding is driven by the CSS
  // env(safe-area-inset-*) values, since there's no direct JS API for them.
  // getComputedStyle returns CSS px strings; convert to device px like every
  // other measurement here. On a device/browser with no safe area (including
  // plain desktop) all four resolve to 0, so everything below is a no-op and
  // collapses back to the original centered-letterbox math.
  const probeStyle = safeAreaProbe && getComputedStyle(safeAreaProbe);
  const insetTop    = (probeStyle ? parseFloat(probeStyle.paddingTop)    || 0 : 0) * dpr;
  const insetRight  = (probeStyle ? parseFloat(probeStyle.paddingRight)  || 0 : 0) * dpr;
  const insetBottom = (probeStyle ? parseFloat(probeStyle.paddingBottom) || 0 : 0) * dpr;
  const insetLeft   = (probeStyle ? parseFloat(probeStyle.paddingLeft)   || 0 : 0) * dpr;

  // Fit the game into the safe sub-rectangle of the canvas, not the full
  // physical canvas — the canvas itself still spans the whole screen (so the
  // background paints edge-to-edge under the notch/home-indicator), but game
  // content must never be scaled or centered as if that unsafe strip were
  // usable space.
  const availW = Math.max(1, canvas.width  - insetLeft - insetRight);
  const availH = Math.max(1, canvas.height - insetTop  - insetBottom);
  const scale = Math.min(availW / CONFIG.VW, availH / CONFIG.VH);
  view.scale = scale;
  // Centered within the safe area, then pushed inward by the top/left inset
  // so the safe area's own top-left corner (not the physical canvas's) is
  // where centering starts from.
  view.offX = insetLeft + (availW - CONFIG.VW * scale) / 2;
  view.offY = insetTop  + (availH - CONFIG.VH * scale) / 2;

  // The HUD and menus use the whole safe area, not just the 16:9 lake.
  resizeUi(insetLeft, insetTop, availW, availH);
  resizePad(ui.scale / dpr, ui.H);

  // Portrait leaves the letterboxed game about a quarter of the screen, which is
  // unplayable — ask for a turn rather than pretend it fits.
  state.needsRotate = window.innerHeight > window.innerWidth * 1.05;
  if (state.needsRotate) letGo();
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

function toUi(e: PointerEvent): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  return { x: ((e.clientX - rect.left) * dpr - ui.offX) / ui.scale, y: ((e.clientY - rect.top) * dpr - ui.offY) / ui.scale };
}

window.addEventListener("resize", resize);
window.addEventListener("orientationchange", resize);
// An iPhone fills in its safe area a moment after the last of those events when
// the app starts, so measure again whenever the probe's padding changes.
if (safeAreaProbe && "ResizeObserver" in window) {
  new ResizeObserver(resize).observe(safeAreaProbe, { box: "border-box" });
}

/* ------------------------------ KEYBOARD ---------------------------------- */

const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0]
};

/** Closes the topmost thing. False when there is nothing to go back from. */
function goBack(): boolean {
  if (state.settingsOpen) state.settingsOpen = false;
  else if (closeFish() || closeAsk()) return true;
  else if (state.logOpen) state.logOpen = false;
  else if (state.phase === "shop" || state.phase === "over") setPhase("ready");
  else if (state.phase === "treasure") leaveTreasure();
  else if (inRound()) pauseRound();
  else return false;
  return true;
}

/** Opens a logbook tab, or closes the logbook if that is where it already is. */
function toggleLog(tab: "creatures" | "howto"): void {
  if (state.settingsOpen) return;
  if (state.logOpen && state.logTab === tab) { state.logOpen = false; return; }
  letGo(); openLog(tab);
}

/** Q and E step through the tabs of the shop or the logbook. */
function stepTab(d: number): void {
  const step = <T,>(list: readonly (readonly [T, string])[], on: T): T =>
    list[(list.findIndex((t) => t[0] === on) + d + list.length) % list.length]![0];
  if (state.settingsOpen) return;
  if (state.logOpen) openLog(step(LOG_TABS, state.logTab));
  else if (state.phase === "shop" && !closeAsk()) state.shopTab = step(SHOP_TABS, state.shopTab);
}

window.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const arrow = ARROWS[e.code], onTitle = state.phase === "ready" && !state.logOpen && !state.settingsOpen;
  if (e.code === "Space" || e.code === "Enter") {
    e.preventDefault();                      // never scroll the page
    ensureAudio();
    if (e.repeat || state.needsRotate) return;
    if (menuOpen()) pressFocus(); else press();
  }
  else if (e.code === "KeyS" && onTitle) { ensureAudio(); setPhase("shop"); }
  else if (arrow) {
    e.preventDefault();
    if (menuOpen()) moveFocus(...arrow);
    else if (arrow[0]) input.dx = arrow[0]; else input.dy = arrow[1];
  }
  else if (e.repeat) return;
  else if (e.code === "Escape" || e.code === "KeyP") {
    if (state.phase === "paused" && !state.logOpen && !state.settingsOpen) resumeRound(); else goBack();
  }
  else if (e.code === "KeyC" && (onTitle || state.settingsOpen || (state.phase === "paused" && !state.logOpen))) state.settingsOpen = !state.settingsOpen;
  else if (e.code === "KeyM") audio.muted = !audio.muted;
  else if (e.code === "KeyX" && !menuOpen()) endGuide();   // skips the guided round
  else if (e.code === "KeyH" || e.code === "Slash") toggleLog("howto");
  else if (e.code === "KeyL") toggleLog("creatures");
  else if (e.code === "KeyQ") stepTab(-1);
  else if (e.code === "KeyE") stepTab(1);
});

window.addEventListener("keyup", (e) => {
  const arrow = ARROWS[e.code];
  if (e.code === "Space" || e.code === "Enter") release();
  else if (arrow) { if (arrow[0]) input.dx = 0; else input.dy = 0; }
});

/* --------------------------- TOUCH AND MOUSE ------------------------------
   One finger can steer while another jigs, so each is followed on its own.  */

let padFinger: number | null = null, pressFinger: number | null = null, swipeFrom = 0, swipeFromY = 0;

canvas.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  ensureAudio();
  tryLockLandscape();
  if (state.needsRotate) return;
  const p = toUi(e);
  if (tap(p.x, p.y) || menuOpen()) return;
  if (padHit(p.x, p.y)) { padFinger = e.pointerId; steerAt(p.x, p.y); return; }
  pressFinger = e.pointerId; swipeFrom = p.x; swipeFromY = p.y;
  press({ x: (p.x * ui.scale + ui.offX - view.offX) / view.scale, y: (p.y * ui.scale + ui.offY - view.offY) / view.scale });
});

window.addEventListener("pointermove", (e) => {
  if (menuOpen()) return;
  const p = toUi(e), slid = p.x - swipeFrom, rose = p.y - swipeFromY;
  if (e.pointerId === padFinger) steerAt(p.x, p.y);
  else if (e.pointerId === pressFinger && Math.max(Math.abs(slid), Math.abs(rose)) > SWIPE_UNITS) {
    if (Math.abs(slid) >= Math.abs(rose)) input.swipe = Math.sign(slid); else input.swipeY = Math.sign(rose);
    swipeFrom = p.x; swipeFromY = p.y;
  }
});

function lift(e: PointerEvent): void {
  if (e.pointerId === padFinger) { padFinger = null; input.dx = input.dy = 0; }
  if (e.pointerId === pressFinger) { pressFinger = null; release(); }
}
window.addEventListener("pointerup", lift);
window.addEventListener("pointercancel", lift);

window.addEventListener("blur", letGo);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    persist();                              // last chance on mobile, where unload is unreliable
    pauseRound();                           // the pause menu is waiting when they come back
  } else last = performance.now();          // don't bill the player for time away
});

// Belt and braces on the way out. `pagehide` fires in cases `beforeunload` misses.
window.addEventListener("beforeunload", persist);
window.addEventListener("pagehide", persist);

// Android's back button (native shells only) closes the topmost thing, and
// pauses a round. With nothing left to close it sends the app to the
// background rather than ending it, so a stray press never costs a round.
App.addListener("backButton", () => { if (!goBack()) App.minimizeApp(); });

let last = performance.now();

function frame(now: number): void {
  // Clamped on both ends: the upper bound stops a stall from teleporting
  // anything, the lower bound (Math.max(0, ...)) stops a now < last frame
  // (seen reliably in headless Chromium; real-device trigger unconfirmed)
  // from going negative and drifting state.time negative.
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
  last = now;
  try {
    if (stageReady() && !stageLost()) update(dt);
    render();
    updateAudio();
  } catch (err) {
    // A single bad frame must not permanently freeze the render loop (input
    // would keep registering but nothing would ever draw again) — log and
    // keep going. No network call, purely local console.error.
    console.error(err);
  }
  requestAnimationFrame(frame);
}

// A phone can take the graphics away at any moment, usually while the app is
// in the background. Hold the round until they come back.
startStage(document.getElementById("world") as HTMLCanvasElement,
  persist,
  () => { last = performance.now(); });

// stockLake()/resize()/the first frame don't depend on anything loadSave()
// reads — stockLake() only keys off state.location (never touched by the
// save), resize() only reads window/canvas/CONFIG — but pointerdown/keydown/
// resize listeners are already registered above by this point, so on a slow
// first-launch path (localStorage empty, falling back to the native
// Preferences round trip) they must not wait on that await: input could
// otherwise be dispatched before resize() has ever run and before the first
// frame has ever painted, with view.scale/offX/offY still at render-scene.ts's
// module-load defaults. So these three run synchronously now, and loadSave()
// is fire-and-forget — state.ts's `state` literal already initializes every
// field below with a sane default, so nothing reads undefined in the gap
// before the save resolves.
stockLake();
resize();
requestAnimationFrame(frame);

loadSave().then((save) => {
  state.best = save.best;
  state.coins = save.coins;
  state.upgrades = save.upgrades;
  state.skills = save.skills;
  state.heaviest = save.heaviest;
  state.heaviestName = save.heaviestName;
  state.stats = save.stats;
  state.achieved = save.achieved;
  state.unlocks = save.unlocks;
  state.settings = save.settings;
  state.rodCosmetic = save.rodCosmetic;
  state.wardrobe = save.wardrobe;
  state.pets = save.pets;
  state.daily = save.daily;
  state.trophies = save.trophies;
  state.guided = save.guided;

  // Opening the page starts a new session. Register it straight away, so even a
  // visit where nothing is caught is recorded and the save is known to be writable.
  state.session.n = save.sessions + 1;
  state.session.started = Date.now();
  state.session.lastPlayed = save.lastPlayed;
  pickSessionChallenges();
  persist();
});

