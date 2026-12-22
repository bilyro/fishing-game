## 1. Remove Tournament Mode and Daily Catch from the data layer

- [x] 1.1 In `src/types.ts`, remove `tournamentMode`, `tournamentRound`, `tournamentBoard`, `dailyMode` from `GameState`; remove the `TournamentEntry` interface; remove `tournamentBoard` from `SaveData`.
- [x] 1.2 In `src/state.ts`, remove the initial `tournamentMode`, `tournamentRound`, `tournamentBoard`, `dailyMode` fields.
- [x] 1.3 In `src/storage.ts`, remove `tournamentBoard` from `blankSave()`, the `tournamentBoard` validation block in `loadSave()`, and `tournamentBoard` from `persist()`'s written object; remove the now-unused `TOURNAMENT_BOARD_MAX` constant and the `TournamentEntry` import.
- [x] 1.4 `npm run build` — confirm clean before moving to the next layer.

## 2. Remove Tournament Mode and Daily Catch from game logic

- [x] 2.1 In `src/util.ts`, remove `dailySeedFor()`.
- [x] 2.2 In `src/update.ts`'s `startRound()`, remove the `state.tournamentRound = state.tournamentMode` snapshot and the `if (state.dailyMode) initSeed(dailySeedFor(new Date()))` reseed; remove the now-unused `dailySeedFor` import.
- [x] 2.3 In `src/update.ts`'s `endRound()`, remove the `if (state.tournamentRound) { ... }` block that pushes/sorts/trims `state.tournamentBoard`.
- [x] 2.4 `npm run build` — confirm clean.

## 3. Remove Tournament Mode and Daily Catch from the UI

- [x] 3.1 In `src/boot.ts`, remove the `tournamentToggleRect()`/`dailyToggleRect()` imports and their click-handler blocks in the pointerdown handler; remove the `state.tournamentBoard = save.tournamentBoard` restore line.
- [x] 3.2 In `src/render-panels.ts`, remove `tournamentToggleRect()`, `dailyToggleRect()`, `todayLabel()`, and the two `drawTogglePill()` calls for them in `drawTitle()`.
- [x] 3.3 In `src/render-hud.ts`, remove the `if (state.tournamentRound) { text("★ TOURNAMENT", ...) }` block.
- [x] 3.4 In `src/render.ts`, remove the tournament-leaderboard block in `drawGameOver()` and the `desiredRows`/`maxRows`/`boardExtra` math in `gameOverCardMetrics()` (the card height calculation collapses to just `456 + catchExtra`, matching what it was before Tournament Mode grew it).
- [x] 3.5 `npm run build` — confirm clean.
- [x] 3.6 Grep `src/` case-insensitively for `tournament` and `daily` — confirm zero remaining references before moving on.

## 4. Frame the title screen in a card

- [x] 4.1 In `src/render-panels.ts`, add a `titleCardMetrics()` function computing the card's `x`/`y`/`w`/`h` the same additive way `settingsCardMetrics()` does: padding + the (now three-pill) stack height + a gap + the combo/stats/CTA text block + a gap + the TACKLE SHOP button + padding.
- [x] 4.2 In `drawTitle()`, draw the card (translucent fill + border, rounded rect) using `titleCardMetrics()`, the same visual treatment `drawSettings()`'s card uses, before drawing the pills/text/CTA/shop button on top of it.
- [x] 4.3 Recompute `howToPlayButtonRect()`, `settingsButtonRect()`, `locationToggleRect()` (now chaining directly from `settingsButtonRect()` at `TITLE_TOGGLE_GROUP_GAP`, since Daily Catch and Tournament Mode no longer sit between them) relative to the card's own top, not a bare screen-relative constant.
- [x] 4.4 Recompute the combo/stats/CTA text positions and `titleShopRect()` relative to the card's interior, keeping DOCKSIDE and the tagline positioned above the card, outside it.
- [x] 4.5 `npm run build` — confirm clean.

## 5. Verification

- [x] 5.1 Visually confirm in a browser: the title screen shows a framed card containing How to Play/Settings/Location, the combo/stats/CTA lines, and TACKLE SHOP, with DOCKSIDE and the tagline above it — at both the Dock and Reef locations.
- [x] 5.2 Confirm the card's computed height fits within `CONFIG.VH` with reasonable clearance top and bottom.
- [x] 5.3 Dispatch a precise click at each of the four remaining controls' rects (How to Play, Settings, Location, Tackle Shop) and confirm each still fires correctly, since their positions changed again in task 4.
- [x] 5.4 Start a round and confirm no "★ TOURNAMENT" badge appears in the HUD, and the top-right corner it used to occupy doesn't look visually broken.
- [x] 5.5 Finish a round and confirm the game-over card no longer shows a tournament leaderboard section, and its height looks correct (not oversized from the now-dead `boardExtra` math).
- [x] 5.6 Reload the page and confirm no console errors — checks that removing `tournamentBoard` from the save/load path didn't break loading an existing save from before this change.
