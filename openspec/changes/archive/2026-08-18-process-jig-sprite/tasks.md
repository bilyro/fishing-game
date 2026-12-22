## 1. Image processing

- [x] 1.1 Remove the checkerboard background from `assets/jig.jpeg` via
      border-tone flood fill, capping tolerance below the black outline's
      distance to the checker tones so the outline (and the hook behind it)
      survives intact.
- [x] 1.2 Crop to content bounding box.
- [x] 1.3 Detect the native pixel-art grid via reconstruction-error search
      and re-render at a clean integer upscale.
- [x] 1.4 Save the final sprite as `assets/jig.png`.

## 2. Code integration

- [x] 2.1 Add `JIG_SPRITE` + `jigSpriteReady()` to `src/assets.ts`.
- [x] 2.2 Draw the sprite in `drawLineAndHook()` (`src/render-creatures.ts`)
      in place of the ellipse+arc primitive, anchored at `h.x`/`h.y`.

## 3. Verification

- [x] 3.1 Build and visually verify in-browser: jig renders correctly while
      casting/sinking/waiting/biting/reeling, no leftover checker artifacts,
      no shimmer.
