## Why

The fisherman has repeatedly appeared to "float" above the dock across several rounds of position/size fixes (`fix-dock-sprite-anchor-and-size`, `shrink-dock-and-fix-asset-caching`, `shrink-dock-and-fix-script-caching`), even though each round verified the placement math (`ANGLER_POSE.y`, dock draw coordinates) and asset dimensions were correct. A live diagnostic (`window.__diag()`) run in the user's actual browser confirmed every piece of application state — position constants, image dimensions, cache-busted URLs, load-readiness — was exactly correct, yet the visual gap persisted. Direct pixel decoding of `assets/angler.png` found the actual root cause: each of the 4 idle-animation frames has 6px of fully-transparent padding below the character's feet (content ends at row 53 of the 60px-tall frame, not row 59). `ANGLER_POSE.y` anchors the sprite's frame bounding box — not its visible content — to the dock deck, so the real drawn feet land `6 * ANGLER_DRAW_SCALE (1.8) ≈ 11px` above the deck on every frame. This is a different bug class than every previous fix: it's baked into the image content itself, invisible to any JS-level diagnostic.

## What Changes

- Crop `assets/angler.png`'s 4 idle frames to remove the 6px of transparent padding below the feet in each frame, so the visible content reaches the bottom edge of each frame.
- No change needed to `ANGLER_POSE.y`'s formula, `ANGLER_FRAME.h`, or dock placement — once the sprite's own bottom padding is removed, the existing "frame bottom = deck" anchoring becomes accurate.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual bug fix to sprite asset content, no capability-level behavior change; see `skip_specs: true`)

## Impact

- `assets/angler.png`: re-cropped (all 4 frames, same crop applied uniformly to preserve frame alignment/width).
- No source code changes expected in `src/render-scene.ts` or `src/assets.ts`.
