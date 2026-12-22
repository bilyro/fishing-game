## Why

The player wants the "TIME'S UP" game-over screen simplified: the "Save catch card" and "Copy catch" buttons (and the PNG/clipboard export feature behind them) should be removed entirely, both from the screen and from the code, not just hidden.

## What Changes

- Remove the "Save catch card" and "Copy catch" button row from the game-over screen.
- Remove the game-over card's extra height (`catchExtra`) that only existed to fit that button row, so the card returns to its plain fixed size.
- Delete the now-unused card-share code path entirely: `renderCatchCard()`, `downloadCatchCard()`, `catchShareText()`, `triggerCopyCatch()`, `catchButtonsRow()`, `catchDownloadRect()`, `catchCopyRect()`, the `copyFlashUntil` flash-state variable, and the `CATCH_BTN_*`/`CARD_W`/`CARD_H` constants (`src/render.ts`).
- Remove the corresponding click-hit-testing block for these two buttons in `src/boot.ts`, and its now-unused imports.
- `bestLandedCatch()` stays — it still backs the "Best catch" summary line, which is unaffected by this change.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — removes a UI feature and its dead code, no capability spec tracked for this project; see `skip_specs: true`)

## Impact

- `src/render.ts`: deletes the "CATCH CARD SHARE" section (share-card rendering/export functions, button-row layout/hit-rect helpers, related constants) and simplifies `gameOverCardMetrics()`/`drawGameOver()` to no longer reserve space for or draw the button row.
- `src/boot.ts`: removes the `over`-phase click handling for the two buttons and the now-unused imports (`catchDownloadRect`, `catchCopyRect`, `downloadCatchCard`, `triggerCopyCatch`).
