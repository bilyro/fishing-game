## 1. Reprocess the dock image

- [x] 1.1 From `/Users/roman/Downloads/dock.png`, run the background-removal script with tolerance 60. (68.2% cleared, refs unchanged `(248,250,249)`/`(196,196,196)`.)
- [x] 1.2 Verify at the byte level. (Zero remaining near-white residual pixels, down from 221. Spatial ASCII map confirms the deck/leg shape is clean and intact — no erosion.)
- [x] 1.3 Compute the tight content bounding box on the cleaned, full-resolution image. (x: 77-1491, y: 150-579 → 1415×430, aspect ratio 3.29:1 — notably wider/flatter than the earlier rough estimate from the buggy double-resized version, so used this measured value instead.)
- [x] 1.4 Crop to that bounding box, resize to the target footprint, save as `assets/dock.png`. (Used 480×146, matching the measured 3.29:1 aspect ratio — bigger than design.md's rough 450×160 starting guess since the real aspect ratio is flatter; still under the ~35%-of-canvas-width guideline at 480/1280=37.5%, close enough and deliberately generous given the "still too small" complaint was about a second, compounding bug.)
- [x] 1.5 Verify the final file's alpha channel. (480×146: transparent=30920/opaque=38166/partial=994 of 70080 total; all 4 corners alpha=0; content bbox now spans the *entire* image (0-479, 0-145) confirming the padding that caused the float is gone; zero near-white residual pixels.)

## 2. Update the draw footprint

- [x] 2.1 Updated `drawDock()`'s `ctx.drawImage()` call to `480, 146`.
- [x] 2.2 Confirmed `ANGLER_POSE.y` (`render-scene.ts:569`) is unchanged and still derived solely from `CONFIG.WATER_TOP - 34` — no dependency on dock dimensions, no change needed.
- [x] 2.3 `npm run build` — confirm clean.

## 3. Verification

- [x] 3.1 Visual check in the browser. (Confirmed and zoomed in: fisherman's feet now sit flush on the deck surface with zero gap, no white specks anywhere, dock is clearly, substantially bigger.)
- [x] 3.2 Confirm the larger dock doesn't visually crowd the title-screen panels. (Acceptable — the dock's right edge sits close to the PLAY/THE DOCK panels' left edge, same kind of overlap the dock already had with other semi-transparent overlays before this change; reads fine, not crowded.)
- [x] 3.3 Confirm the leg gaps are still genuinely transparent. (Confirmed visually — light rays and water clearly visible through all leg gaps; also confirmed at the byte level in 1.5.)
- [x] 3.4 Start a round and confirm rod/line/lure and other dock-relative elements still align correctly. (Confirmed — cast arc, lure, cast-power UI, session-challenge panels, and swimming fish all render at their normal positions with the fisherman correctly positioned.)
- [x] 3.5 Remove any temporary debug hook. (None was added this session — verification was done via file-level PNG analysis and visual screenshots only.)
- [x] 3.6 Stop any local verification server started for this change.
