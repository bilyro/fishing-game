## Why

The player reported the game lagging. Root cause: two performance regressions from the recent environment-art changes, both easy to fix without changing anything visual.

1. **`drawScenery()` resizes an offscreen canvas 49 times a frame.** `plantLakebed()` places 49 scenery items (26 background + 7 rocks + 16 foreground) every round, and the pixel-art rewrite's depth-tint technique sets `sceneryScratch.width = w; sceneryScratch.height = h;` inside the per-item loop. Changing a canvas's `width`/`height` is one of the most expensive Canvas 2D operations that exists — per spec it resets the *entire* bitmap and 2D context state, and browsers frequently reallocate the backing store (sometimes a GPU texture) on every call, even when the new dimensions match the old ones. Doing that 49 times a frame at 60fps is ~2,940 canvas reallocations a second, for a technique that only actually needs 5 distinct sizes (one per unique sprite).
2. **`drawWater()` creates a new `CanvasPattern` every frame.** `ctx.createPattern(WATER_TEXTURE, "repeat")` runs unconditionally inside `drawWater()`, allocating a fresh pattern object 60 times a second even though the underlying image never changes after it first loads.

## What Changes

- `sceneryScratch` is sized **once**, to a fixed size generous enough for the largest of the 5 sprites, and never resized again — each draw call only `clearRect()`s the sub-region it actually uses (cheap), instead of resizing the whole canvas (expensive).
- The water `CanvasPattern` is created once, cached, and reused every frame instead of being rebuilt each time.
- No visual change — same output, just without the repeated reallocation.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — performance fix, no behavior change; see `skip_specs: true`)

## Impact

- `src/render-scene.ts`: `drawScenery()`'s scratch-canvas sizing, `drawWater()`'s pattern creation.
