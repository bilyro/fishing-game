## 1. Image processing

- [x] 1.1 Remove the checkerboard background from `assets/float.jpeg` via
      border-tone flood fill, tolerance capped below the outline's distance
      to the checker tones.
- [x] 1.2 Discard scattered JPEG-ringing artifacts via proximity-based
      component keep (main body + anything within a small margin of it),
      preserving the separate eyelet/peg detail while dropping distant
      speckle.
- [x] 1.3 Crop to content bounding box.
- [x] 1.4 Detect the native pixel-art grid via reconstruction-error search
      and re-render at a clean integer upscale.
- [x] 1.5 Save the final sprite as `assets/float.png`.

## 2. Code integration

- [x] 2.1 Add `FLOAT_SPRITE` + `floatSpriteReady()` to `src/assets.ts`.
- [x] 2.2 Draw the sprite in `drawLineAndHook()` (`src/render-creatures.ts`)
      in place of the two-arc primitive, anchored at `floatX`/`floatY`.

## 3. Verification

- [x] 3.1 Build and visually verify in-browser: float renders correctly
      while waiting/biting, no leftover checker/ringing artifacts, no
      shimmer.
