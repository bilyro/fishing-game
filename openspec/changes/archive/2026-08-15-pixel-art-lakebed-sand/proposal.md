## Why

The lakebed currently has rocks and seaweed/grass as pixel-art sprites but no sand — the floor between scenery instances is just the plain dark lakebed fill color, no texture variation. Sand patches fill that out, and reuse the exact placement/rendering pipeline `pixel-art-rocks-and-seaweed` already built and this session already perf-tuned (per-instance tint caching), rather than needing anything new. Last of the three environment-art follow-ups requested alongside mountains and clouds.

## What Changes

- Add 1–2 sand-patch pixel-art sprites to the existing `SCENERY`/`SCENERY_SPRITES` roster (same tables rocks/seaweed already live in).
- Add a new, sparser placement pass in `plantLakebed()`: a handful of larger, flat, non-swaying patches (same `plant: false` treatment as rocks), placed to read as floor texture rather than objects — drawn **behind** rocks and seaweed (a new lowest `depth` value, so `plantLakebed()`'s existing depth-sort puts them first) rather than mixed into the same z-order band as everything else.
- No changes to `drawScenery()`'s rendering pipeline itself (image draw + cached depth-tint composite) — sand patches are just more entries in the same `SceneryItem` list, already perf-optimized this session (`fix-scenery-water-perf`'s per-instance tint cache) and already handling load-readiness, sway (off, for non-plants), depth-tint, and placement the same way rocks do.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual asset addition, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/scenery.ts`: `SCENERY` gains 1–2 new keys.
- `src/assets.ts`: 1–2 new non-blocking-loaded sand sprite(s).
- `src/render-scene.ts`: `plantLakebed()` gains a new placement loop (sand patches, lowest depth); no changes to `drawScenery()`.
- `assets/`: 1–2 new PNG sprites.
