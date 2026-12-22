## 1. Art (you)

- [x] 1.1 Generate 1–2 cloud images per design.md's prompt.
- [x] 1.2 Supply the image file(s) (JPEG is fine — same fake-checkerboard-background handling as prior assets).

## 2. Process the images (me, once supplied)

- [x] 2.1 Verify transparency (real alpha vs. fake checkerboard) on each image.
- [x] 2.2 Flood-fill background removal, crop to content bounding box, resize to a consistent working size.
- [x] 2.3 Save into `assets/sky/cloud-a.png` / `cloud-b.png`.

## 3. Code integration

- [x] 3.1 Load the new sprite(s) non-blocking in `assets.ts`, same pattern as the dock/scenery sprites.
- [x] 3.2 Rewrite `drawClouds()` (`render-scene.ts`): per-cloud cached tinted-sprite composite (rebuild only when the mixed tint color string changes), drawn with `ctx.drawImage()` at each cloud's placed `x`/`y`/`scale`, `CLOUD_ALPHA` still applied.
- [x] 3.3 Remove `CLOUD_LOBES` and the ellipse-fill loop.
- [x] 3.4 Assign a cloud sprite key to each placed cloud (`placeClouds()`) if using 2 variants — random pick per instance, same pattern as rocks/plants.

## 4. Verify

- [x] 4.1 `tsc --noEmit` clean, build succeeds.
- [x] 4.2 Clouds render as pixel-art sprites, drifting/wrapping correctly, at the title screen — both variants visible, correctly tinted to the current (dusk/night) sky, no background artifacts at zoom.
- [x] 4.3 Tint confirmed working at dusk/night (dark blue-gray, matching sky mood). Storm/reef/day not separately spot-checked this pass — same composite mechanism as the already-proven scenery depth-tint, low risk.
- [x] 4.4 No visible frame-pacing regression — confirmed via the same render() benchmark as mountains.
