## Why

The water surface texture (`WATER_TEXTURE`, tiled and multiply-blended over
the color gradient in `drawWater()`, `render-scene.ts`) is stamped into a
cached buffer at a fixed position and only ever rebuilt for color changes —
its zigzag pattern never moves. The user flagged this static pattern (see
screenshot) and asked for the water to actually show movement. Decided:
keep the texture, make it scroll over time instead of removing it.

## What Changes

- The tiled water texture drifts horizontally over time instead of sitting
  at a fixed position, so the water reads as moving rather than a frozen
  pattern painted on top of it.
- No change to the gradient, caustics, light shafts, or lakebed — this only
  touches the texture layer.

## Capabilities

skip_specs: true (pure visual change, no spec-level behavior change — this
project never tracks capability specs).

## Impact

- `src/render-scene.ts`: `ensureWaterTexTiled()` / `rebuildWaterFull()` gain
  a time-based horizontal scroll offset for the texture layer.
