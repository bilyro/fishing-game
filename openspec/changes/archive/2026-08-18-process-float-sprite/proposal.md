## Why

The bobber/float that sits on the water surface above the jig is currently
two canvas arcs (a red top half, a cream bottom half — `drawLineAndHook()`,
`render-creatures.ts`), the last remaining piece of tackle left undrawn as
pixel art after the dock, angler, mountains, clouds, sun, and jig. A
hand-drawn pixel-art float sprite (`assets/float.jpeg`) has now been
generated and needs processing into a usable game asset.

## What Changes

- Remove the source image's checkerboard fake-transparency background and
  crop to content.
- Detect the sprite's native pixel-art grid resolution and re-render at a
  clean integer upscale for crisp, unblurred edges.
- Load the processed sprite in `assets.ts` and draw it in `drawLineAndHook()`
  in place of the two-arc primitive, anchored the same way the existing
  float position (`floatX`, `floatY`) already is.

## Capabilities

skip_specs: true (pure asset/visual change, no spec-level behavior change —
this project never tracks capability specs, see other archived asset
changes).

## Impact

- New file: `assets/float.png` (processed sprite; `assets/float.jpeg` stays
  as the source).
- `src/assets.ts`: new `FLOAT_SPRITE` image + `floatSpriteReady()`.
- `src/render-creatures.ts`: `drawLineAndHook()` draws the sprite instead of
  the two-arc primitive.
