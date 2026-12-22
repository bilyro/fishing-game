## 1. Art (you)

- [x] 1.1 Generated 5 images per the prompts (as JPEG — no real alpha, standard "fake checkerboard" placeholder background, same as prior AI-generated assets this session).
- [x] 1.2 Supplied the 5 image files.

## 2. Process the images (me, once supplied)

- [x] 2.1 Verified: JPEG has no alpha channel at all, confirmed fake-checkerboard placeholder background on all 5 (and a soft drop-shadow blended into the checkerboard under both rocks specifically).
- [x] 2.2 Wrote a numpy/scipy-based flood-fill removal script (`fix_scenery.py`, in a scoped local venv since the system Python is externally managed): detects checkerboard tones from the border (sampling enough candidates — JPEG compression splinters one visual tone into many near-duplicate exact colors, an early attempt at k=3 missed the darker checker tone entirely on the grass image), flood-fills from the border with a base tolerance, then runs graduated "growth" passes with relaxed tolerance to consume the rocks' soft shadow gradient without eating into the rock's own saturated color. Cropped to content bounding box, resized to a consistent working height (80px for rocks, 96px for plants) with nearest-neighbor.
- [x] 2.3 Saved into `assets/scenery/` as `rock-a.png`, `rock-b.png`, `seaweed-green.png`, `seaweed-warm.png`, `grass.png`.
- [x] 2.4 (Found during processing, not in the original plan) Small checkerboard fragments trapped *inside* silhouettes (visible through gaps between thin grass/seaweed blades) never touch the image border, so the border-flood-fill correctly left them alone — added a second pass that removes small isolated background-toned islands regardless of border-adjacency, by size threshold. Caught 4 trapped specks on the grass sprite, smaller ones on the rocks.
- [x] 2.5 Verified with an automated check (not just eyeballing): scanned every finished PNG for any opaque pixel matching a bright/low-saturation "checkerboard signature," and for any partial-alpha (anti-aliased halo) pixel. Zero on all 5 images. Also visually inspected each at 6x zoom composited over a mid-gray background (which would expose any translucent white halo) — clean.

## 3. Code integration

- [x] 3.1 `SceneryArt` (`types.ts`) simplified to `{ img: HTMLImageElement }` — width/height now read from the loaded image itself (`naturalWidth`/`naturalHeight`) rather than a separately-maintained field, avoiding a stale-dimension bug class.
- [x] 3.2 Loaded the 5 images non-blocking in `assets.ts` (`SCENERY_SPRITES`), same pattern as the dock/angler, with `ASSET_VERSION` cache-busting.
- [x] 3.3 `SCENERY` (`scenery.ts`) rewritten to reference the 5 loaded images under keys `rockA`, `rockB`, `seaweedGreen`, `seaweedWarm`, `grass`.
- [x] 3.4 `drawScenery()` (`render-scene.ts`) rewritten: `drawImage()` plus the composite-mode (`source-atop`) depth-tint pass standing in for the old per-shape `sinkColour()` fill.
- [x] 3.5 Removed `sinkColour()` (confirmed no other call sites) and its now-stale comment reference elsewhere in the file.
- [x] 3.6 Updated `plantLakebed()`'s `plants` array to the new 3-key pool (`rocks` was already `["rockA","rockB"]`, unchanged).

## 4. Verify

- [x] 4.1 `tsc --noEmit` clean, build succeeds — bundle shrank ~6KB from removing the old vector path-string data.
- [x] 4.2 Loaded the game: confirmed rocks and seaweed/grass render as the new pixel-art sprites across both background and foreground bands, swaying/scaling/flipping correctly, both on the title screen and mid-round.
- [x] 4.3 Depth-tint confirmed working — background scenery visibly fades toward the water's blue, foreground scenery reads more saturated/true-color, matching the old vector version's effect.
- [x] 4.4 No visible frame-pacing issue during interaction (49 sprite draws + composite fills is a trivial cost next to everything else already drawn each frame).
- [x] 4.5 Switched to The Reef: scenery sprites still look correct under the reef's green water tint.

## Note

The 5 original JPEG source files are still sitting in `assets/scenery/` alongside the finished PNGs (not deleted — they're your uploaded files, not mine to remove unilaterally). Safe to delete if you don't want to keep them; nothing in the code references them.
