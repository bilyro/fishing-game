## Why

The lure/hook at the end of the line is currently just a canvas primitive (a
small filled ellipse for the jig body plus a stroked arc for the hook,
`render-creatures.ts`'s `drawLineAndHook()`) — the only piece of terminal
tackle left undrawn as pixel art, unlike the dock, angler, mountains, clouds,
and sun. A hand-drawn pixel-art jig+hook sprite (`assets/jig.jpeg`) has now
been generated and needs processing into a usable game asset.

## What Changes

- Remove the source image's checkerboard fake-transparency background
  (it's a JPEG, so "transparency" was rendered as a literal gray checker
  pattern, not real alpha) and crop to content.
- Detect the sprite's native pixel-art grid resolution and re-render it at a
  clean integer upscale for crisp, unblurred edges.
- Load the processed sprite in `assets.ts` and draw it in `drawLineAndHook()`
  in place of the ellipse+arc primitive, anchored the same way the existing
  jig position (`h.x`, `h.y`) already is.

## Capabilities

skip_specs: true (pure asset/visual change, no spec-level behavior change —
this project never tracks capability specs, see other archived asset
changes).

## Impact

- New file: `assets/jig.png` (processed sprite; `assets/jig.jpeg` stays as
  the source).
- `src/assets.ts`: new `JIG_SPRITE` image + `jigSpriteReady()`.
- `src/render-creatures.ts`: `drawLineAndHook()` draws the sprite instead of
  the ellipse+arc primitive.
