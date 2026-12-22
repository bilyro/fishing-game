## 1. Re-crop angler sprite

- [x] 1.1 Decode `assets/angler.png`, confirm bottom padding (6px) in all 4 frames independently before editing.
- [x] 1.2 Crop each frame's transparent bottom padding and rescale/repad back to a clean 60x60 4-frame strip, so feet reach the bottom row of every frame. (Shifted each frame's content down by the 6px padding amount, in place — no resampling, so no scaling artifacts.)
- [x] 1.3 Re-decode the result and verify `last_opaque_row` is 59 (or within 1px) in all 4 frames, and frame width/count/spacing (`sx` 0/60/120/180) are unchanged.

## 2. Verify in-game

- [x] 2.1 Rebuild, load via `python3 -m http.server` (or `file://`), confirm the angler's feet visually sit on the dock deck with no gap, across the idle animation cycle (not just frame 0).
- [x] 2.2 Confirm the rod/line still connects correctly (`ANGLER_ROD_TIP` lookup is per-frame and measured against the original frame content — re-check it still lines up after the crop, since the rod tip's y-coordinate is relative to the frame). (Shifted all 4 `ANGLER_ROD_TIP` y-values by +6 to match.)

## 3. Clean up

- [x] 3.1 Remove the `window.__diag()` debug hook from `src/boot.ts` and the `export` on `ANGLER_POSE` in `src/render-scene.ts` if no longer needed.
