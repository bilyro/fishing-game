## 1. Card metrics

- [x] 1.1 In `src/render-panels.ts`, add a `settingsCardMetrics()` (or similarly-named) function that computes `{ x, y, w, h }` for the card, following `gameOverCardMetrics()`'s pattern: `w = 640`, `h` = sum of top padding (32) + title block (~90) + rows block (`3*64 + 2*18 = 228`) + gap-before-footer (24) + footer line (30) + bottom padding (32), `x = (CONFIG.VW - w) / 2`, `y = (CONFIG.VH - h) / 2 - 8`.
- [x] 1.2 Replace `SETTINGS_PANEL`/`SETTINGS_ROWS`' fixed-to-screen values with card-relative ones derived from `settingsCardMetrics()` — rows inset 32px from the card's own left/right edges, not spanning its full width.

## 2. Rect functions

- [x] 2.1 Rewrite `settingsRowRect()` to position each row relative to the card's origin (from `settingsCardMetrics()`) instead of the raw screen.
- [x] 2.2 Rewrite `settingsTogglePillRect()` and `settingsScalePillRect()` — no change to their own logic (still derived from `settingsRowRect()`), just confirm they still resolve correctly once `settingsRowRect()` moves.
- [x] 2.3 Rewrite `settingsCloseRect()` to sit in the card's own top-right corner (relative to `settingsCardMetrics()`), not the screen's.

## 3. Drawing code

- [x] 3.1 In `drawSettings()`, replace the opaque `#04090f` full-screen fill with the translucent `rgba(3, 10, 20, 0.76)` backdrop (matching `drawGameOver()`).
- [x] 3.2 Draw the card itself on top of the backdrop: `rgba(8, 22, 40, 0.95)` fill, 22px corner radius, `rgba(190, 233, 255, 0.35)` 2px border — copy `drawGameOver()`'s exact card-drawing calls.
- [x] 3.3 Reposition the "⚙ SETTINGS" title and subtitle relative to the card's `x`/`y` instead of fixed screen coordinates.
- [x] 3.4 Reposition the "Esc or ✕ to close" footer relative to the card's bottom edge (`y + h - <offset>`) instead of `CONFIG.VH - 16`.
- [x] 3.5 `drawSettingsRowLabel()`/`drawSettingsToggle()`: no change to their own drawing logic — they already just draw at whatever rect they're given, so they should need no edits once the rect functions above return card-relative positions. Confirm this after 1-2 are done, adjust only if something doesn't line up.

## 4. Verification

- [x] 4.1 `npm run build` — `tsc --noEmit` and esbuild both clean.
- [x] 4.2 Verified: compact centered card matching Game-Over's visual style, title screen dimly visible through the translucent backdrop, no empty band, title/rows/footer read as one cohesive block.
- [x] 4.3 Dispatched precise pointer events (computed from `view.scale`/`view.offX`/`view.offY`, not eyeballed) at the new close button and each toggle/pill: colorblind → `true`, reduceShake → `true`, hudScale → `0.85`, close button → `settingsOpen: false`. All work correctly.
- [x] 4.4 Confirmed Escape closes the panel (`settingsOpen: false`).
- [x] 4.5 Confirmed via a real page reload: `state.settings` (`{colorblind:true, reduceShake:true, hudScale:0.85}`) persisted exactly as set. No change to storage.ts/state.ts was made.
