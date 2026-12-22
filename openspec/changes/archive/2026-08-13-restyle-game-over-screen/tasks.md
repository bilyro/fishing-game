## 1. Shared bevel helper

- [x] 1.1 In `src/render-panels.ts`, extract `drawBigButton()`'s layered rect drawing into an exported `drawBevelPanel(r, colors)` (base/face/highlight/border, with `shadowH`/`radius` defaults matching today's big-button look).
- [x] 1.2 Rewrite `drawBigButton()` to call `drawBevelPanel()` with its existing blue palette, then draw its label — confirm the title screen (PLAY / THE DOCK buttons) renders pixel-identical to before.

## 2. Re-space the game-over card

- [x] 2.1 In `gameOverCardMetrics()` (`src/render.ts`), grow the card (`h = 560` — grew further than the design.md draft's `520` once the taller gold panel and NEW RECORD/footer clearance were worked through; see note below).
- [x] 2.2 Update every row's `y` offset in `drawGameOver()` per design.md's new spacing table (title, final score, catches landed, both dividers, best catch, heaviest ever, all-time best, NEW RECORD, footer).
- [x] 2.3 Update the coin-fly animation's `fy`/`ty` anchors to the new final-score/coins-row baselines so the arcing coin marks still start/end at the right spots.

## 3. Gold "Coins banked" panel

- [x] 3.1 Replace the current tinted chip with `drawBevelPanel()` in gold (`base #b98a1c`, `face #ffdf6b`, `border #7a5510`).
- [x] 3.2 Recolor the row's label/value text to dark navy so it stays readable on the bright gold face.

## 4. Verify

- [x] 4.1 `tsc --noEmit` clean, build succeeds.
- [x] 4.2 Load the game: confirm the title screen's buttons are unchanged, and the game-over card (skunked round + round with a landed catch/new record) shows the wider spacing, gold coins panel, no row/divider/panel overlaps, and stays clear of the "SPACE / tap to see the shop" prompt below the card. (Verified via the same temporary `window.__forceGameOver()` hook used in the prior polish pass, for both cases; also re-checked the title screen unmodified. Hook removed after.)

Note on 2.1: design.md's draft spacing table put `h = 520`, but working through NEW RECORD/footer clearance below the now-48px-tall gold panel (up from the old 34px chip) needed more room than that left — `h = 520` put NEW RECORD and the footer prompt within ~a few px of overlapping. Grew to `h = 560` instead (card still clears the global "SPACE / tap to see the shop" pill below it by ~14px) and moved NEW RECORD from `y+468` to `y+484` accordingly.
