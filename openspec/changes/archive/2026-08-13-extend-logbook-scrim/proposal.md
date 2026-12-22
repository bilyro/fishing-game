## Why

Same issue `extend-title-shop-scrim` just fixed for the title and shop screens: `drawLogbook()`'s opaque background (`#04090f`) only ever painted the fixed `[0, CONFIG.VW]` area, so on a window wider than 16:9 it leaves a visible seam at that old boundary instead of covering the screen edge-to-edge.

## What Changes

- The logbook's background fill extends to the full visible world width, using the same `worldBounds()` helper already used for the background/title/shop fixes — same pattern, same technique, applied to this one remaining screen.
- No change to the logbook's tabs, content, or any panel layout.

## Also present, not included here

`drawHelp()` and `drawSettings()` (render-panels.ts) and `drawGameOver()` (render.ts) have the identical fixed-width fill. Only the logbook was asked for this time — happy to do the same for any of those too if wanted.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual fix, no behavior change; see `skip_specs: true`)

## Impact

- `src/render.ts`: `drawLogbook()`'s background fill moves into a new `drawLogbookScrim()` that runs unclipped (alongside `drawSky()`/`drawWater()`/the title/shop scrims), using `worldBounds()` (newly imported from `render-scene.ts`).
