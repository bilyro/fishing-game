## Why

The title screen (`drawTitle()`, src/render-panels.ts) currently front-loads two large, static content blocks — the full HOW TO PLAY panel and the entire species roster grid ("WHAT MIGHT BE DOWN THERE") — before a first tap can happen. Both are reference material a returning player never needs again: the exact same HOW TO PLAY content is already one keypress away at any time via the existing Help overlay (H), and the roster is a spoiler-free checklist better suited to browsing, not a wall a new player has to scroll past just to start a round. Trimming both off the title screen and relocating "how to play" behind an explicit, always-available entry point lets the title screen read as a quick, uncluttered "press start" moment instead of a two-panel reference page.

## What Changes

- Remove the HOW TO PLAY panel from the title screen (`drawHowToPanel()` call currently in `drawTitle()`).
- Remove the species roster grid and its "WHAT MIGHT BE DOWN THERE" section from the title screen (`drawRoster()` and its now-unused helpers).
- Add a small "❓ HOW TO PLAY" button on the title screen that opens the existing Help overlay (`state.helpOpen = true`) — reuses the current H-key overlay verbatim, no new content.
- Add "HOW TO PLAY" as a new tab in the existing Logbook (alongside CREATURES/TANK/ACHIEVEMENTS), showing the same HOW TO PLAY panel content inside the logbook body.
- Rebuild the title screen's remaining content (DOCKSIDE title, tagline, the toggle-pill stack, combo/best-catch stats, the "Press SPACE to start" prompt, and the TACKLE SHOP button) as a single centered column, since the two-column skeleton these blocks were split around no longer has a second column to balance against.

## Capabilities

### New Capabilities
(none — this is a UI rework of existing screens, not a new capability)

### Modified Capabilities
(none — no capability-spec-level behavior changes; see `skip_specs: true` in `.openspec.yaml`)

## Impact

- `src/render-panels.ts`: `drawTitle()` rebuilt around a single centered column; `drawHowToPanel()`/`drawRoster()` calls removed from the title screen; dead roster helpers (`titleRosterSpecies()`, `rosterCols()`, `rosterStep()`, `rosterCaptionY()`, `drawRoster()`, `ROSTER_SWAY_AMP`/`ROSTER_SWAY_RATE`) deleted; all title-screen rect functions (`settingsButtonRect()`, `dailyToggleRect()`, `tournamentToggleRect()`, `locationToggleRect()`, `titleShopRect()`) repositioned for the new layout; new `howToPlayButtonRect()`; `LOGBOOK_TABS`/`LOGBOOK_TAB_LABELS` gain a `howto` entry.
- `src/render.ts`: `drawLogbook()` gains a branch for the new `howto` tab, rendering the same HOW TO PLAY panel content inside the logbook body area.
- `src/types.ts`: `LogTab` gains a `"howto"` member; stale comments referencing the deleted `titleRosterSpecies()` updated.
- `src/boot.ts`: title-screen pointerdown handling gains a hit test for the new HOW TO PLAY button; the existing generic `LOGBOOK_TABS`-driven tab click/cycle logic needs no changes to support the new tab.
- No changes to `state.ts`, `storage.ts`, `spawn.ts`, or any gameplay logic — the ambient background scene (water, hills, swimming fish, caustics) is untouched; only foreground title-screen UI and the logbook shell change.
