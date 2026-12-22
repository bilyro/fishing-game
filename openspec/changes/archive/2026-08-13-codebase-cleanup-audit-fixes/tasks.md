## 1. Dead code

- [x] 1.1 Delete `SPECIES_FLAVOR` from `config.ts` (35 entries plus its doc comment).

## 2. Extend game-over and paused scrims

- [x] 2.1 Add `drawGameOverScrim()` in `render.ts`; remove `drawGameOver()`'s inline `fillRect`.
- [x] 2.2 Add `drawPausedScrim()` in `render.ts`; remove `drawPaused()`'s inline `fillRect`.
- [x] 2.3 Restructured `render()`'s call order per design.md: split the clip right after `drawTitle()` for the game-over scrim (preserving today's game-over-card-under-toast stacking), and split right after `drawLogbook()` for the paused scrim (which needs to cover everything, including the logbook).

## 3. withEntityClip() helper

- [x] 3.1 Add `withEntityClip()` in `render.ts`.
- [x] 3.2 Replaced all `ctx.save(); ctx.beginPath(); ctx.rect(0,0,CONFIG.VW,CONFIG.VH); ctx.clip(); ... ctx.restore();` blocks in `render()` (the original 4, plus the 2 new ones from task 2 — 6 total) with it.

## 4. Dedupe hex-color parsing

- [x] 4.1 `sinkColour()` (`render-scene.ts`) calls `parseColor()` instead of re-parsing inline.
- [x] 4.2 `mixHexAlpha()` (`render-scene.ts`) does the same for both its color arguments.

## 5. Dedupe font-fit-to-width

- [x] 5.1 Added a shared `fitFontSize()` helper in `render-scene.ts` (needs `ctx`/`font`, so belongs there rather than the dependency-free `util.ts`).
- [x] 5.2 `settingsBlurbSize()` (`render-panels.ts`) calls it.
- [x] 5.3 `chalFit()` (`render-hud.ts`) calls it for the size, keeps its own ellipsis-truncation fallback on top — verified the post-call `ctx.measureText()` check still measures at the correct (possibly-floored) size, since `fitFontSize()` leaves `ctx.font` set to whatever size it returns.

## 6. Doc/comment fixes

- [x] 6.1 Reworded `render.ts`'s top-of-file "every full-screen overlay lives here too" comment to match reality (title/shop/help/settings live in `render-panels.ts`).
- [x] 6.2 Fixed the two stale `chalTextSize()` references (now `chalFit()`) in `render-hud.ts`/`render-panels.ts`.

## 7. Verify

- [x] 7.1 `tsc --noEmit` clean, build succeeds.
- [x] 7.2 Resized to 2200x900. Triggered game-over with an unlock toast queued (via a temporary `window.__forceOverWithToast()` debug hook, removed after): confirmed via screenshot and exact `getImageData` sampling — full-width scrim, no seam, and the achievement toast still drawn on top of the game-over card, fully undimmed, exactly matching today's stacking.
- [x] 7.3 Same window width, triggered paused (`window.__forcePaused()`, also removed after): confirmed via screenshot and pixel sampling — full-width scrim over the HUD/world, no seam.
- [x] 7.4 Also checked paused while the logbook is open (dispatched a `KeyL` keydown while paused): confirmed via screenshot — paused still draws on top of the logbook, dimming it too.
- [x] 7.5 Spot-checked title screen colors (sky gradient, hills, sun/moon) — visually unchanged from the `parseColor()` swap.
- [x] 7.6 Spot-checked: challenge chips still truncate long text with an ellipsis (seen mid-session as "Land a Brutal-tier fish or ..."), settings blurbs still render at full readable size with no unwanted truncation.
