## Root Cause

`ANGLER_POSE.y` (`src/render-scene.ts`) anchors the angler sprite's frame bounding box to the deck: `(CONFIG.WATER_TOP - 34) - ANGLER_FRAME.h * ANGLER_DRAW_SCALE`. This assumes the character's feet sit exactly at the bottom pixel row of each 60x60 frame in `assets/angler.png`.

Direct PNG decode (flood-fill/bbox script, same approach used for the fish sprites and dock) shows all 4 idle frames actually have opaque content ending at row 53, with rows 54-59 fully transparent:

```
frame 0: last_opaque_row=53 (frame_h=60) bottom_padding=6
frame 1: last_opaque_row=53 (frame_h=60) bottom_padding=6
frame 2: last_opaque_row=53 (frame_h=60) bottom_padding=6
frame 3: last_opaque_row=53 (frame_h=60) bottom_padding=6
```

At `ANGLER_DRAW_SCALE = 1.8`, 6px of source padding becomes ~10.8 visual px of empty space between the character's actual feet and the bottom of its drawn bounding box. Since the bounding box's bottom is what's anchored to the deck, the visible feet float ~11px above it — this is why every prior fix (which all worked with correct position/size math and correctly-loaded assets) never resolved the symptom: the bug lives in the sprite's pixel content, not in any value reachable from JS.

This is the same bug class as the original dock top-padding bug (`fix-dock-sprite-anchor-and-size`) — un-cropped transparent padding left over from background removal — just on a different asset and edge.

## Fix

Re-crop `assets/angler.png` so each of the 4 frames has zero padding below the feet, using the same flood-fill background-removal + bbox-crop tooling already used for the dock and fish sprites (`fix_transparency.py` in the job tmp dir), applied per-frame with a uniform crop amount across all 4 frames (so the 4-frame strip stays evenly spaced and `ANGLER_FRAME.sx` offsets — 0, 60, 120, 180 — remain valid).

Concretely: crop 6px off the bottom of each 60px-tall frame (new frame height 54px) and re-pad/resize back to a clean 60x60 frame per slot so `ANGLER_FRAME` in code needs no changes, OR resize the whole sheet so the content fills the full frame height. Either way, verify post-fix that `last_opaque_row` is 59 (or within 1px) in all 4 frames before shipping.

No changes to `ANGLER_POSE`'s formula, `CONFIG.WATER_TOP`, or `drawDock()`'s dock placement — those are already correct and don't need to move.
