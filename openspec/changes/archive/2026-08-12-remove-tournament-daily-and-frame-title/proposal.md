## Why

Tournament Mode and Daily Catch are two opt-in title-screen toggles (a top-5 score leaderboard and a calendar-seeded shared fish layout) that the game no longer wants to carry. Removing them **BREAKING** drops a persisted save field (`SaveData.tournamentBoard`) and the in-round tournament badge, simplifying `state`, the save shape, and the round lifecycle.

Separately, the single centered column from `simplify-title-screen` still reads as too empty/plain — losing two of its five pills only makes that worse. Framing the remaining controls in a translucent card (the same visual language `drawSettings()` already uses) gives the screen the visual weight it's missing, without reintroducing the clutter that change removed.

## What Changes

- **BREAKING**: Remove Tournament Mode entirely — the `TOURNAMENT MODE` title-screen toggle, the per-round leaderboard it records into, the in-round "★ TOURNAMENT" badge, and the leaderboard section on the game-over card.
- **BREAKING**: Remove Daily Catch entirely — the `DAILY CATCH` title-screen toggle and the calendar-based RNG reseed it triggered at the start of a round.
- Frame the title screen's remaining content (the pill stack, the combo/best-catch stats, the "Press SPACE to start" prompt, and the TACKLE SHOP button) inside one translucent card, the same visual treatment `drawSettings()`'s card already uses. The "DOCKSIDE" title and tagline stay above it as a hero header, not inside the card.
- The pill stack shrinks from five pills to three: ❓ HOW TO PLAY, ⚙ SETTINGS, and the location toggle (◀ THE DOCK/REEF ▶).

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — no capability-spec-level behavior changes; see `skip_specs: true` in `.openspec.yaml`)

## Impact

- `src/state.ts`: remove `tournamentMode`, `tournamentRound`, `tournamentBoard`, `dailyMode` from the initial state.
- `src/types.ts`: remove those four fields from `GameState`, the `TournamentEntry` interface, and `SaveData.tournamentBoard`.
- `src/storage.ts`: remove `tournamentBoard` from `blankSave()`, `loadSave()`'s validation block, and `persist()`; remove the now-unused `TOURNAMENT_BOARD_MAX` constant and `TournamentEntry` import.
- `src/util.ts`: remove `dailySeedFor()`.
- `src/update.ts`: remove the `tournamentRound` snapshot and the `dailyMode` reseed in `startRound()`; remove the `tournamentBoard` push/sort/trim in `endRound()`.
- `src/boot.ts`: remove the `tournamentToggleRect()`/`dailyToggleRect()` click handlers and the `tournamentBoard` restore-from-save line.
- `src/render-panels.ts`: remove `tournamentToggleRect()`, `dailyToggleRect()`, `todayLabel()`; rebuild the title-screen pill stack and its container as a single framed card.
- `src/render-hud.ts`: remove the in-round "★ TOURNAMENT" badge.
- `src/render.ts`: remove the tournament-leaderboard block and its card-height growth math in `gameOverCardMetrics()`/`drawGameOver()`.
- No change to `SAVE_VERSION` — an old save's stray `tournamentBoard` field is simply ignored by the new `loadSave()`, same as any other dropped field.
