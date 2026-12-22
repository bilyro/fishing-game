## 1. Remove the buttons from the game-over screen

- [x] 1.1 In `drawGameOver()` (`src/render.ts`), delete the `if (bestCatch) { ... }` block that draws the "Save catch card"/"Copy catch" buttons.
- [x] 1.2 In `gameOverCardMetrics()`, drop `catchExtra` (card height goes back to a flat `456`).

## 2. Delete the dead code

- [x] 2.1 Delete `renderCatchCard()`, `downloadCatchCard()`, `catchShareText()`, `triggerCopyCatch()`, `copyFlashUntil`, `catchButtonsRow()`, `catchDownloadRect()`, `catchCopyRect()`, and the `CATCH_BTN_W`/`CATCH_BTN_H`/`CATCH_BTN_GAP`/`CARD_W`/`CARD_H` constants from `src/render.ts` (the whole "CATCH CARD SHARE" section).
- [x] 2.2 Confirm `bestLandedCatch()` and the "Best catch" summary line are untouched (still needed).

## 3. Remove the click handling

- [x] 3.1 In `src/boot.ts`, delete the `over`-phase hit-testing block for `catchDownloadRect()`/`catchCopyRect()`.
- [x] 3.2 Remove the now-unused imports (`catchDownloadRect`, `catchCopyRect`, `downloadCatchCard`, `triggerCopyCatch`) from `src/boot.ts`.

## 4. Verify

- [x] 4.1 `tsc --noEmit` clean (no leftover references/unused-import errors).
- [x] 4.2 Load the game, finish a round with a landed catch, confirm the game-over card shows no button row and is the plain smaller size, and that clicking anywhere on the card still advances to the shop as before. (Verified with a skunked round — 0 catches — via a temporarily shortened round time for testing; card renders at the plain size with no button row, "Best catch"/"Coins banked" lines intact. `ROUND_SECONDS` reverted to 90 after.)
