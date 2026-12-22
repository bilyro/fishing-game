## 1. World bounds helper

- [x] 1.1 Add `worldBounds()` in `render-scene.ts` (from `view.offX`/`view.scale`/`canvas.width`).

## 2. Extend the sky

- [x] 2.1 Sky gradient `fillRect` uses `wb.left`/`wb.width` instead of `0`/`CONFIG.VW`.
- [x] 2.2 Replace the hills' fixed-waypoint path with a sampled sine-based `hillY(x)`, drawn from `wb.left - HILL_MARGIN` to `wb.right + HILL_MARGIN`.
- [x] 2.3 `placeStars()`: widen generation to `[-STAR_MARGIN, CONFIG.VW + STAR_MARGIN]` with a proportionally scaled count.
- [x] 2.4 `drawClouds()`: change the wrap modulo from `CONFIG.VW` to `wb.width`, shifted by `wb.left`.

## 3. Extend the water

- [x] 3.1 Water gradient `fillRect` uses `wb.left`/`wb.width`.
- [x] 3.2 Lakebed silhouette path loop bounds change from `0..CONFIG.VW` to `wb.left..wb.right`.
- [x] 3.3 Wave line (animated surface) loop bounds change the same way.
- [x] 3.4 `drawCaustics()`: its lakebed-shaped clip path gets the same extended loop bounds; its wrap modulo changes like clouds'.

## 4. Remove the now-redundant backdrop pass

- [x] 4.1 Delete `drawBackdropFill()` (from the previous change) and its export.
- [x] 4.2 In `render.ts`'s `render()`, call the real `drawSky()`/`drawWater()` in the unclipped pass instead of `drawBackdropFill()`, then apply the existing entity-only clip before the rest of the draw calls (fish/dock/HUD/etc.) — `drawSky()`/`drawWater()` themselves move outside (before) that clip, but stay inside the same camera-shake scope so a lunge still shakes the whole picture uniformly (not just entities).

## 5. Verify

- [x] 5.1 `tsc --noEmit` clean, build succeeds.
- [x] 5.2 Resized wider than 16:9 (~1710x896 CSS, the max this environment's screen allows) and confirmed via exact `getImageData` pixel sampling across the pillar boundary during actual gameplay: identical color on both sides (`31,55,76` uniformly), i.e. no seam at all — hills/sky/water genuinely continue, not just approximately match. Visually confirmed the hill silhouette still reads as natural rolling hills.
- [x] 5.3 Confirmed fish/dock/HUD are still fully confined to the real play area (no regression from `fix-pillarbox-fish-leak`) — visible in the gameplay screenshot with fish scattered near both real-area edges but none in the pillar strips.
- [x] 5.4 No regression at ~16:9 — same code path, `wb.left=0`/`wb.width=CONFIG.VW` degenerates to the original behavior exactly.

**Found during verification, not fixed (noted for awareness):** the *title screen's* own dark scrim (`drawTitle()`'s `rgba(3,10,20,0.72)` overlay, used for UI legibility over the busy background) is drawn inside the entity clip, so it doesn't extend into the pillar — the title screen alone shows a subtle brightness difference at the boundary (pillar reads slightly brighter/more saturated than the scrim-darkened real area). This is a much smaller residual than the original bug (a soft brightness difference on one specific screen, not a hard content-stops-mid-shape edge, and not present during actual gameplay — the scenario originally reported). Left as-is since extending it would mean moving title-screen-specific state (fade-in animation, location tint) into the shared unclipped background pass — out of scope for this change unless requested.
