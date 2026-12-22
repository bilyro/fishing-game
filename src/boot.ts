import { canvas, view } from "./render-scene";
import { resizeStage, stageLost, stageReady, startStage } from "./three/stage";
import { CONFIG, BAITS, ROD_COSMETICS } from "./config";
import { state, setPhase, HUD_SCALE_STEPS, nextLocation } from "./state";
import { input, PAD, padHit, pointInRect } from "./input";
import { openShop, update } from "./update";
import {
  titleShopRect, locationToggleRect, fishingModeToggleRect, logbookTabRect, baitChipAt, shopBackRect,
  LOGBOOK_TABS, settingsButtonRect, settingsCloseRect, settingsTogglePillRect, settingsScalePillRect, howToPlayButtonRect,
  logbookButtonRect
} from "./render-panels";
import { logbookHudButtonRect } from "./render-hud";
import { shopCardAt } from "./shop-layout";
import { ensureAudio, audio } from "./audio";
import { loadSave, persist } from "./storage";
import { pickSessionChallenges } from "./achievements";
import { stockLake } from "./spawn";
import { render, rodCosmeticChipAt } from "./render";
import { clamp } from "./util";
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

  // Grow the steering pad on small screens until it clears the platform minimum.
  // cssPerVirtual converts a virtual unit to a CSS pixel at the current size.
  const cssPerVirtual = scale / dpr;
  PAD.s = clamp(CONFIG.MIN_TOUCH_PX / cssPerVirtual, PAD.base, 140);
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
    // Swallowed while the settings overlay is open — otherwise a Space press
    // meant to be read by nothing would fall through to update.ts's "ready"
    // phase branch and start a round underneath the panel.
    if (!e.repeat && !state.settingsOpen) { input.pressed = true; input.justPressed = true; }
  }
  // S is WASD "down" everywhere, but on the title screen there is no lure to
  // steer, so it opens the shop there. Checked first, or the movement branch
  // below would swallow it.
  else if (e.code === "KeyS" && state.phase === "ready" && !state.helpOpen && !state.logOpen && !state.settingsOpen) {
    e.preventDefault(); ensureAudio(); openShop(false);
  }
  // ⚙ SETTINGS: C ("configure") opens it from the title screen the same way S
  // opens the shop, and closes it again from anywhere it's open — chosen over
  // the letters already claimed by Space/S/M/H//L/arrows (see the other
  // branches below and above).
  else if (e.code === "KeyC" && state.phase === "ready" && !state.helpOpen && !state.logOpen) {
    e.preventDefault(); state.settingsOpen = !state.settingsOpen;
  }
  // Explicit close-only control for the settings overlay, same idea as the
  // shop's Escape-to-title just below — never closes on any other key or on
  // a stray click elsewhere in the panel (see boot.ts's pointerdown handler).
  else if (e.code === "Escape" && state.settingsOpen) {
    e.preventDefault(); state.settingsOpen = false;
  }
  // The shop otherwise has no way back to the title screen short of starting
  // a round — Escape backs out the same way the on-screen BACK button does.
  // Always "ready", not state.prevPhase: when the shop was opened from the
  // game-over screen, prevPhase is "over," whose only action loops straight
  // back into the shop — a dead end, not a way out to the title.
  else if (e.code === "Escape" && state.phase === "shop") {
    e.preventDefault(); setPhase("ready");
  }
  // The logbook has no lure to steer while it's open, so arrow keys cycle its
  // tab instead. Checked first, or the movement branch below would swallow it
  // and also leave input.dx/stepX set for whenever the round resumes.
  else if   ((e.code === "ArrowLeft" || e.code === "ArrowRight") && state.logOpen) {
    e.preventDefault();
    const idx = LOGBOOK_TABS.indexOf(state.logTab);
    const step = e.code === "ArrowRight" ? 1 : -1;
    state.logTab = LOGBOOK_TABS[(idx + step + LOGBOOK_TABS.length) % LOGBOOK_TABS.length]!;
  }
  else if   (e.code === "ArrowUp"    || e.code === "KeyW") { e.preventDefault(); input.dy = -1; if (!e.repeat) input.stepY = -1; }
  else if   (e.code === "ArrowDown"  || e.code === "KeyS") { e.preventDefault(); input.dy =  1; if (!e.repeat) input.stepY =  1; }
  else if   (e.code === "ArrowLeft"  || e.code === "KeyA") { e.preventDefault(); input.dx = -1; if (!e.repeat) input.stepX = -1; }
  else if   (e.code === "ArrowRight" || e.code === "KeyD") { e.preventDefault(); input.dx =  1; if (!e.repeat) input.stepX =  1; }
  else if   (e.code === "KeyM") { audio.muted = !audio.muted; }
  else if   ((e.code === "KeyH" || e.code === "Slash") && !state.settingsOpen) {
    state.helpOpen = !state.helpOpen; state.logOpen = false;
  }
  else if   (e.code === "KeyL" && !state.settingsOpen) {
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
    const hit = LOGBOOK_TABS.find((tab) => {
      const r = logbookTabRect(tab);
      return pointInRect(r, v.x, v.y);
    });
    if (hit) { state.logTab = hit; return; }   // tapping a tab switches it, not closes the logbook
    // The Achievements tab's rod-color chips: a hit on an unlocked one just
    // selects it and persists (this pick is saved, unlike bait/location) —
    // same "swap and return" shape as every other chip/toggle this session,
    // never falling through to the tap-anywhere-closes-the-logbook default
    // below (fix-logbook-tap-to-close).
    if (state.logTab === "achievements") {
      const chip = rodCosmeticChipAt(v.x, v.y);
      if (chip >= 0) { state.rodCosmetic = ROD_COSMETICS[chip]!.id; persist(); return; }
    }
    // The Tank tab is pure ambient fish-watching with nothing to click —
    // closing the logbook under the player's cursor while they're clicking
    // around to look at their catches reads as a bug, not a feature (see
    // update.ts's own guard for this same reasoning). Every other tab has
    // nothing to accidentally tap either, so tap-anywhere-closes stays the
    // behavior there, matching the "L or tap to close" hint (render.ts:75).
    if (state.logTab !== "tank") { state.logOpen = false; }
    return;
  }
  if (state.helpOpen) {
    input.pressed = true; input.justPressed = true;
    return;
  }
  // The ⚙ SETTINGS overlay: unlike the logbook/help checks above, a miss here
  // does nothing at all rather than falling through to input.pressed — this
  // panel closes ONLY on settingsCloseRect() (or Escape, keydown below),
  // never on an incidental click on the panel background, learning from the
  // logbook's own "closed on any click" bug fixed earlier this session.
  if (state.settingsOpen) {
    const close = settingsCloseRect();
    if (pointInRect(close, v.x, v.y)) {
      state.settingsOpen = false; return;
    }
    // Every other save field is persisted right at the moment it changes
    // (a catch, a purchase, an achievement — see update.ts/achievements.ts),
    // not only on the beforeunload/pagehide/visibilitychange catch-alls below
    // — those exist as a last-chance net, not the primary save path. A
    // settings toggle gets the same treatment here.
    const cb = settingsTogglePillRect(0);
    if (pointInRect(cb, v.x, v.y)) {
      state.settings.colorblind = !state.settings.colorblind; persist(); return;
    }
    const shk = settingsTogglePillRect(1);
    if (pointInRect(shk, v.x, v.y)) {
      state.settings.reduceShake = !state.settings.reduceShake; persist(); return;
    }
    for (let i = 0; i < HUD_SCALE_STEPS.length; i++) {
      const r = settingsScalePillRect(i);
      if (pointInRect(r, v.x, v.y)) {
        state.settings.hudScale = HUD_SCALE_STEPS[i]!; persist(); return;
      }
    }
    const mus = settingsTogglePillRect(3);
    if (pointInRect(mus, v.x, v.y)) {
      state.settings.muteMusic = !state.settings.muteMusic; persist(); return;
    }
    return;   // anything else inside the panel — including the row background — does nothing
  }
  if (state.phase === "shop") {
    // Back to the title screen — always "ready", not state.prevPhase: when
    // the shop was opened from the game-over screen, prevPhase is "over,"
    // whose only action loops straight back into the shop, a dead end
    // instead of a real way out. A hit here just leaves and stops, same
    // "swap and return" shape as the checks above.
    const back = shopBackRect();
    if (pointInRect(back, v.x, v.y)) {
      setPhase("ready"); return;
    }
    // The Tackle Box chips are their own strip, not a shopCardAt() card — a
    // hit here just swaps the bait and stops, so it can never also land on
    // whatever gear/skill card happens to be selected (see shopCardAt() below).
    const bait = baitChipAt(v.x, v.y);
    if (bait >= 0) { state.baitId = BAITS[bait]!.id; return; }
    const card = shopCardAt(v.x, v.y);
    if (card >= 0) state.shopSel = card;      // click a card to select, press to take it
    input.pressed = true; input.justPressed = true;
    return;
  }
  if (state.phase === "ready") {
    // ❓ HOW TO PLAY button: same "swap and return" shape as ⚙ SETTINGS right
    // below it — a hit here opens the same Help overlay the H key always has
    // (state.helpOpen, drawHelp() in render-panels.ts) and stops, so it can
    // never also register as the tap-to-start-round fallthrough.
    const htp = howToPlayButtonRect();
    if (pointInRect(htp, v.x, v.y)) {
      state.helpOpen = true; return;
    }
    // ⚙ SETTINGS button: same "swap and return" shape as the toggles below —
    // a hit here opens the overlay (handled at the very top of this handler
    // on the next click) and stops, so it can never also register as the
    // tap-to-start-round fallthrough.
    const sBtn = settingsButtonRect();
    if (pointInRect(sBtn, v.x, v.y)) {
      state.settingsOpen = true; return;
    }
    // Location toggle: a hit here just cycles state.location through
    // whatever's unlocked (nextLocation(), state.ts — add-location-tiers)
    // and stops, same "swap and return" shape as the shop's bait-chip check
    // above — it must never also register as the tap-to-start-round
    // fallthrough below.
    const loc = locationToggleRect();
    if (pointInRect(loc, v.x, v.y)) {
      state.location = nextLocation();
      return;
    }
    // Fishing-mode toggle: same "swap and return" shape as the location
    // toggle above — cycles auto -> day -> night -> auto.
    const mode = fishingModeToggleRect();
    if (pointInRect(mode, v.x, v.y)) {
      state.fishingMode = state.fishingMode === "auto" ? "day" : state.fishingMode === "day" ? "night" : "auto";
      return;
    }
    const t = titleShopRect();
    input.hitTitleShop = pointInRect(t, v.x, v.y);
    // 📖 LOGBOOK button: same "swap and return" shape as ❓ HOW TO PLAY/
    // ⚙ SETTINGS above — a hit here opens the logbook exactly the way the L
    // key always has (state.logOpen, always landing on "creatures") and
    // stops, so it can never also register as the tap-to-start-round
    // fallthrough (add-logbook-touch-access).
    const lb = logbookButtonRect();
    if (pointInRect(lb, v.x, v.y)) {
      state.logOpen = true; state.logTab = "creatures"; return;
    }
  }
  // 📖 LOGBOOK icon-button, live gameplay only (add-logbook-touch-access) —
  // "ready"/"shop" already have their own complete handling above and always
  // `return` before reaching here (the "shop" block always returns, so
  // TypeScript itself has already narrowed state.phase to exclude "shop" by
  // this point — only the "ready" check below is needed), so this can only
  // ever fire during a phase that currently has no icon-button handling at
  // all; it can't double-fire for, or shadow, the title screen's own
  // logbookButtonRect() check.
  if (state.phase !== "ready") {
    const glb = logbookHudButtonRect();
    if (pointInRect(glb, v.x, v.y)) {
      state.logOpen = true; state.logTab = "creatures"; return;
    }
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

// Android hardware/gesture back button (native shells only — this event never
// fires in a browser, so it's a no-op there). Mirrors the exact same
// close-topmost-thing precedence the Escape key already uses just above, plus
// the two overlays Escape doesn't cover (help/log close on any tap already —
// see update.ts's phase handling — so back should match that). Falling all
// the way through backgrounds the app (App.minimizeApp()) instead of killing
// it outright, so a stray back press mid-round never drops a save-worthy
// round the way App.exitApp() would.
App.addListener("backButton", () => {
  if (state.settingsOpen) { state.settingsOpen = false; }
  else if (state.helpOpen) { state.helpOpen = false; }
  else if (state.logOpen) { state.logOpen = false; }
  else if (state.phase === "shop") { setPhase("ready"); }
  else { App.minimizeApp(); }
});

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

  // Opening the page starts a new session. Register it straight away, so even a
  // visit where nothing is caught is recorded and the save is known to be writable.
  state.session.n = save.sessions + 1;
  state.session.started = Date.now();
  state.session.lastPlayed = save.lastPlayed;
  pickSessionChallenges();
  persist();
});

