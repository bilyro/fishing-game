## Why

The title screen's top-right corner now holds four independent controls — ⚙ SETTINGS, 📅 DAILY CATCH, TOURNAMENT MODE, and THE DOCK (location) — added one at a time across several separate sessions, each squeezed into whatever empty pixels were left after the last one. The result (see attached screenshot) is visually inconsistent: SETTINGS and the two toggle pills below it are full-width single-line pills of one height, while DAILY CATCH is a narrower, shorter two-line box wedged into a leftover gap, at a different x-alignment than everything else. It reads as cluttered and unfinished rather than as one coherent control cluster.

## What Changes

- Restyle all four controls (SETTINGS, DAILY CATCH, TOURNAMENT MODE, THE DOCK) to the same single-line pill look — consistent height, consistent font treatment, consistent left/right edges — so the cluster reads as one deliberate group instead of four separately-placed pieces.
- Recompute each control's rect (`settingsButtonRect()`, `dailyToggleRect()`, `tournamentToggleRect()`, `locationToggleRect()` in `src/render-panels.ts`) to a shared column layout instead of `dailyToggleRect()` squeezing into whatever gap the other three left behind.
- DAILY CATCH keeps showing its on/off state and today's date, but on one line, matching how TOURNAMENT MODE/THE DOCK already show their state on one line.
- Purely visual/layout — no change to what any control does when clicked, no change to persisted state, no change to keyboard shortcuts.

## Capabilities

### New Capabilities
(none — no new behavior)

### Modified Capabilities
(none — no spec-level behavior changes; this is a pure layout/style change, tracked via `skip_specs: true`)

## Impact

- `src/render-panels.ts`: the four `*Rect()` functions (drawing + hit-test source of truth) and the drawing code in `drawTitle()` that renders each pill.
- `src/boot.ts`: no logic changes expected — its `pointerdown` handler already hit-tests these same four rect functions, so it should pick up the new geometry automatically. Verify after the resize, since click-handling regressions here would be easy to miss silently.
- No changes to `state.ts`, `types.ts`, `storage.ts`, or any other feature's behavior.
