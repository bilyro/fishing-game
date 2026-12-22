## 1. Remove the HOW TO PLAY panel and the roster from the title screen

- [x] 1.1 In `src/render-panels.ts`'s `drawTitle()`, remove the `drawHowToPanel(46, 134, panelW, "HOW TO PLAY")` call and the `panelW` constant.
- [x] 1.2 In `drawTitle()`, remove the "WHAT MIGHT BE DOWN THERE" heading, the `drawRoster()` call, and the roster caption/combo/best-catch lines that were positioned relative to `rosterCaptionY()` (these get repositioned relative to the new single-column stack in task 4, not deleted).
- [x] 1.3 Delete the now-dead roster helpers from `src/render-panels.ts`: `titleRosterSpecies()`, `rosterCols()`, `rosterStep()`, `rosterCaptionY()`, `drawRoster()`, `ROSTER_SWAY_AMP`, `ROSTER_SWAY_RATE`. Confirm via grep that nothing else in `src/` references them before deleting.
- [x] 1.4 Update the two comments in `src/types.ts` that reference `titleRosterSpecies()` by name so they don't point at a deleted function.
- [x] 1.5 Update the comment in `src/render.ts` (near line 281) that references `drawRoster()`'s sway animation as a precedent, so it doesn't cite a deleted function.

## 2. Add the "❓ HOW TO PLAY" title-screen button

- [x] 2.1 In `src/render-panels.ts`, add `howToPlayButtonRect()` — same pill shape/size as the other four toggle rects (`TITLE_TOGGLE_W`/`TITLE_TOGGLE_H`), stacked directly above `settingsButtonRect()` at the tight `TITLE_TOGGLE_GAP` (grouped with Settings, per design.md decision 2).
- [x] 2.2 In `drawTitle()`, draw it with the existing `drawTogglePill(howToPlayButtonRect(), "❓ HOW TO PLAY", false)`.
- [x] 2.3 In `src/boot.ts`'s pointerdown handler, add a hit test for `howToPlayButtonRect()` inside the `state.phase === "ready"` block (same "swap and return" shape as the Settings check) that sets `state.helpOpen = true` and returns.

## 3. Add the "HOW TO PLAY" Logbook tab

- [x] 3.1 In `src/types.ts`, add `"howto"` to the `LogTab` union.
- [x] 3.2 In `src/render-panels.ts`, add `"howto"` as the first entry in `LOGBOOK_TABS`, and add its label to `LOGBOOK_TAB_LABELS` (e.g. `"HOW TO PLAY"`).
- [x] 3.3 In `src/render.ts`, add a `drawLogbookHowTo()` function that calls `drawHowToPanel()` at its existing 720px width, centered within `LOGBOOK_LEFT..LOGBOOK_RIGHT`, positioned at `LOGBOOK_BODY_TOP`.
- [x] 3.4 In `src/render.ts`'s `drawLogbook()`, add a branch dispatching to `drawLogbookHowTo()` when `state.logTab === "howto"`.

## 4. Rebuild the title screen as a single centered column

- [x] 4.1 In `drawTitle()`, change the column anchor from the old two-column `cx` formula to `cx = CONFIG.VW / 2`.
- [x] 4.2 Center the "DOCKSIDE" title and tagline text on `cx` (currently left-aligned at `x=56`).
- [x] 4.3 Recompute `settingsButtonRect()`, `howToPlayButtonRect()`, `dailyToggleRect()`, `tournamentToggleRect()`, `locationToggleRect()` to center on the new `cx` and chain from a fixed top-of-stack `y` (there's no more roster/heading above them to anchor against).
- [x] 4.4 Reposition the combo line, the best/heaviest/top-catch stats line, and the "Press SPACE or tap to start" CTA as a vertical chain below the pill stack (each offset from the one above it, mirroring how the pill rects chain).
- [x] 4.5 Recompute `titleShopRect()` to center on `cx` below the CTA, replacing its old `rosterCaptionY()`-relative position.

## 5. Verification

- [x] 5.1 `npm run build` — `tsc --noEmit` and esbuild both clean.
- [x] 5.2 Visually confirm in a browser: the title screen reads as a single centered column with no leftover empty gap where the old two-column split was, at both the Dock and Reef locations.
- [x] 5.3 Click the "❓ HOW TO PLAY" button and confirm the Help overlay opens with the same content as pressing H.
- [x] 5.4 Open the Logbook (L) and confirm "HOW TO PLAY" appears as the first tab, showing the panel fully within the body area with no overflow past `LOGBOOK_BODY_BOTTOM`.
- [x] 5.5 Dispatch a precise click at each of the six controls' new rects (How to Play, Settings, Daily Catch, Tournament, Location, Tackle Shop) and confirm each one still fires correctly, since every rect's position changed in task 4.
- [x] 5.6 Confirm the ambient background scene (water, hills, swimming fish, caustics from `title-screen-polish`) is unchanged and now more visible with less foreground UI on top of it.
