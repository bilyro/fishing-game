## 1. Art (you)

- [x] 1.1 Generate 1–2 sand patch images: pixel art, top-down/side-on flat patch of sand (same flat-shaded retro style as the rocks/seaweed — light tan/beige palette, e.g. `#D9C48C`/`#C7AE72` family), fully transparent background, irregular blob/patch silhouette (not a hard rectangle), roughly 96×48px native resolution.
- [x] 1.2 Supply the image file(s) (JPEG is fine).

## 2. Process the images (me, once supplied)

- [x] 2.1 Verify transparency (real alpha vs. fake checkerboard).
- [x] 2.2 Flood-fill background removal, including a trapped-island check (same as the grass sprite needed last time).
- [x] 2.3 Crop to content bounding box, resize to a consistent working size.
- [x] 2.4 Save into `assets/scenery/` alongside the rock/seaweed sprites.

## 3. Code integration

- [x] 3.1 Add the new sprite(s) to `SCENERY_SPRITES`/`SCENERY` (`assets.ts`/`scenery.ts`), same non-blocking load pattern as the rest.
- [x] 3.2 Add a sand-patch placement loop in `plantLakebed()` (`render-scene.ts`): ~4-6 instances, larger scale than rocks, `plant: false` (no sway), spawn range matching the existing rocks/seaweed range, a new lowest `depth` value so the existing `out.sort((a,b) => a.depth - b.depth)` draws them first/behind everything else.
- [x] 3.3 No changes needed to `drawScenery()` itself — confirmed the existing image-draw + cached depth-tint pipeline handles the new entries with no special-casing.

## 4. Verify

- [x] 4.1 `tsc --noEmit` clean, build succeeds.
- [x] 4.2 Sand patches render behind rocks/seaweed (never drawn on top of them) — confirmed via a temporary debug hook reading `state.scenery`'s 6 placed sand instances' coordinates, then visually verifying each was rendered but partially occluded by rocks/seaweed as expected (hook removed after verification).
- [x] 4.3 Depth-tint confirmed working — sand fades toward the water's blue the same way rocks/seaweed do.
- [x] 4.4 No visible frame-pacing regression — confirmed via the same render() benchmark as mountains/clouds.
