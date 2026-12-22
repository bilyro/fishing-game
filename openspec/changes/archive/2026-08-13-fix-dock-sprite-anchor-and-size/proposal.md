## Why

`pixel-art-dock` (archived) shipped a real bug: the fisherman now appears to float well above the deck ("flying"), the dock has small white speckle artifacts under it, and the dock reads as too small. Investigated directly against the live game and the actual `assets/dock.png` bytes (not just visual inspection — this project has been burned twice already by trusting a checkerboard's visual appearance over real pixel data):

- **Floating fisherman**: `assets/dock.png` (300×132) has 29px of transparent padding above the actual deck content — the deck surface doesn't start until y=29, not y=0. `drawDock()` anchors the image's y=0 at `CONFIG.WATER_TOP - 34` (where the deck surface is supposed to be), so the *real* deck surface ends up drawn 29px lower than intended, while `ANGLER_POSE.y` (independently computed, `render-scene.ts`) still assumes the deck top is exactly at `WATER_TOP - 34` — the gap between the two is exactly the floating effect.
- **White specks**: `pixel-art-dock`'s background-removal pass (reused from `fish-sprite-fallback-system`, tolerance 40) left 221 near-white residual pixels (~RGB 220-226) scattered under the legs — antialiased blend pixels from the source checkerboard that fell just outside the tolerance window from both reference colors (distance ~45-47, just over the 40 cutoff).
- **Too small**: compounded by the wasted top padding (the *visible* dock content only fills ~100 of the image's 132px height) and the footprint itself being a direct copy of the old procedural dock's modest size.

## What Changes

- Reprocess `assets/dock.png` from the original source (`/Users/roman/Downloads/dock.png`) with: a wider background-removal tolerance (safe here — confirmed the brightest actual wood-colored pixel in the source is nowhere near the checkerboard's near-white/gray range, so there's no risk of eating into the wood texture the way there was for some fish species), then crop tightly to the actual content bounding box *before* resizing, eliminating the transparent padding that caused both the float and part of the "small" complaint.
- Resize the cropped result to a larger target footprint (larger than the old 300×132 procedural-matching size) — since the crop already fixes the anchor math, `drawDock()`'s `ctx.drawImage()` call only needs its width/height constants updated to the new, bigger size; the position formula (`0, CONFIG.WATER_TOP - 34`) stays correct unchanged, and so does `ANGLER_POSE.y` — both are anchored to the same `WATER_TOP - 34` constant independent of the dock image's own dimensions, so the fisherman's feet will land correctly on the deck surface once the deck's real top edge is at y=0 of its own image.
- No code changes to the loading infrastructure (`assets.ts`) — this is a re-processing of the same asset plus a size-constant update in `drawDock()`, not a new pattern.

## Capabilities

### New Capabilities
(none — bug fix to the existing dock rendering; see `skip_specs: true`)

### Modified Capabilities
(none — no capability-spec-level behavior changes)

## Impact

- `assets/dock.png`: reprocessed (recropped, re-cleaned, resized larger) from the same original source image — no new art needed from the user.
- `src/render-scene.ts`: `drawDock()`'s `ctx.drawImage(DOCK_SPRITE, 0, CONFIG.WATER_TOP - 34, 300, 132)` call gets new width/height constants for the larger footprint. `ANGLER_POSE.y`'s formula is expected to need no change (see What Changes) — verified, not assumed, during implementation.
- No changes to `assets.ts`, gameplay logic, or the rod/line/steering-pad positioning.
