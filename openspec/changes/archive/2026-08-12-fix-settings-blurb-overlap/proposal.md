## Why

`drawSettingsRowLabel()` (`src/render-panels.ts`) draws each row's description ("blurb") text at a fixed 14px with no width limit or wrapping: `text(blurb, r.x + 22, r.y + 47, 14, ...)`. The row itself is only 576px wide (the card is 640px, rows inset 32px on each side, per the recent redesign-settings-card change), and the right ~150px of that is occupied by the row's own toggle pill. The COLORBLIND-SAFE COLORS row's blurb — "Swaps the tier difficulty colors and the reel strain/zone colors for a blue/orange-leaning palette." — is long enough that it runs directly under the OFF pill, exactly as shown in the attached screenshot. (The narrower row width from the recent card redesign made this worse, but the underlying bug — unbounded text width — predates it.)

## What Changes

- Shrink the blurb text's font size to fit within the space actually available before that row's pill(s), the same "measure, then shrink to fit, floored at a legible minimum" approach already used for the challenge chips' text (`chalTextSize()`, `src/render-hud.ts`) — reused here rather than inventing a new technique.
- Available width differs per row: rows 0/1 (COLORBLIND-SAFE COLORS, REDUCE SCREEN SHAKE) have one 110px toggle pill on the right; row 2 (HUD TEXT SIZE) has three 90px pills — its available text width is narrower, so each row's fit-width is computed from whichever pill rect actually applies to it, not a single shared constant.
- The row's header text (e.g. "COLORBLIND-SAFE COLORS") is unaffected — it's always short enough to fit and never overlaps anything today.
- No change to row height, card height, or any other layout dimension — this is purely a text-sizing fix at the one spot that overflows, not a broader redesign.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — no capability spec exists for the Settings screen; pure text-overflow bugfix, tracked via `skip_specs: true`)

## Impact

- `src/render-panels.ts`: `drawSettingsRowLabel()` gains a max-width parameter and a font-shrink step for the blurb line; its three call sites in `drawSettings()` each pass the correct available width for their row (derived from `settingsTogglePillRect()` for rows 0/1, `settingsScalePillRect()` for row 2).
- No changes to `state.ts`, `types.ts`, `storage.ts`, or what any setting does.
