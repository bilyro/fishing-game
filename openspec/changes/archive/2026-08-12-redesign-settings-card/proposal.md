## Why

The Settings overlay (`drawSettings()`, `src/render-panels.ts`) draws its title, subtitle, three option rows, close button, and footer directly against a full-screen opaque `#04090f` background — the same treatment `drawHelp()` uses for a dense reference screen. But Settings only has three rows: they occupy roughly the top third of the 1280x720 canvas (rows span y:220-448), leaving the remaining two-thirds of the screen, and wide margins on both sides of the 640px-wide row column, completely empty. The attached screenshot shows the result: a small floating block of content in a mostly-empty dark screen, which reads as sparse and unfinished rather than deliberate.

## What Changes

- Redesign Settings to render as a compact, centered card — the same visual language the Game-Over screen already uses (`drawGameOver()`, `src/render.ts`): a translucent full-screen backdrop (`rgba(3, 10, 20, 0.76)`, so the title/game scene still shows dimly through it) with an opaque rounded card on top (`rgba(8, 22, 40, 0.95)` fill, 22px corner radius, `rgba(190, 233, 255, 0.35)` 2px border) sized to snugly fit its content instead of the content floating loose on a flat full-screen wash.
- Card height is content-driven (title + subtitle + 3 rows + padding), not a fixed full-screen span — matching how `drawGameOver()`'s card already grows/shrinks to fit what it's showing.
- Title, subtitle, all three option rows, the close button, and the footer text all move inside the card's own coordinate space (currently several of these — the title at a fixed `y=96`, the footer at `CONFIG.VH - 16` — are positioned against the raw screen, independent of where the content block actually is).
- No change to what each option row does, its current on/off state, or the toggle/pill click targets' *behavior* — only their position and the backdrop treatment change. Click hit-tests (`settingsCloseRect()`, `settingsTogglePillRect()`, `settingsScalePillRect()`, `settingsRowRect()`) move with the new layout but keep the exact same "one rect for drawing and hit-testing" pattern already used everywhere else in this codebase.
- No new settings, no new options — purely a visual redo of the existing three rows.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — no capability spec exists for the Settings screen's visual presentation; pure layout/style redo, tracked via `skip_specs: true`)

## Impact

- `src/render-panels.ts`: `drawSettings()`, `drawSettingsRowLabel()`, `drawSettingsToggle()`, `settingsRowRect()`, `settingsTogglePillRect()`, `settingsScalePillRect()`, `settingsCloseRect()`, and the `SETTINGS_PANEL`/`SETTINGS_ROWS` constants — all need to reposition relative to a new card origin instead of the raw screen.
- `src/boot.ts`: no logic changes expected — it hit-tests the same rect functions, so it should pick up the new geometry automatically once they're updated. Verify after the redesign, same caution as prior title-screen layout changes this session.
- No changes to `state.ts`, `types.ts`, `storage.ts`, or what any setting actually does.
