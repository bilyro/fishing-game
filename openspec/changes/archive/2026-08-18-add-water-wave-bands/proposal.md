## Why

The water body has motion in its texture (scroll-water-texture) and near
the lakebed (caustics), but nothing moving higher up in the water column —
it still reads as fairly static there. The user asked for a wave effect;
decided on soft shimmering wave bands that undulate and drift across the
water's surface, in the same visual family as the existing caustics but
positioned higher up rather than at the bed.

## What Changes

- A small number of soft, semi-transparent horizontal bands drawn across
  the water, each undulating (a sine wave along x) and slowly drifting
  horizontally over time, layered above the gradient/texture.
- No change to the gradient, scrolling texture, caustics, light shafts, or
  lakebed.

## Capabilities

skip_specs: true (pure visual addition, no spec-level behavior change —
this project never tracks capability specs).

## Impact

- `src/render-scene.ts`: new `WaveBand` interface + `placeWaveBands()`
  (called once at boot, alongside `placeStars()`/`placeClouds()`/
  `placeCaustics()`) + a new draw step in `drawWater()`.
- `src/config.ts`: new `WAVE_BAND_*` tuning constants, alongside the
  existing `CAUSTIC_*` ones.
- `src/boot.ts`: one new `placeWaveBands()` call at boot.
