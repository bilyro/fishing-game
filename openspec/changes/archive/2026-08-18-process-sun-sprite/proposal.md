## Why

The sun/moon in `drawSky()` (`src/render-scene.ts`) is a flat solid-color circle with no texture, rays, or shading — it doesn't match the illustrated look of the rest of the scenery (mountains, clouds). The user generated a pixel-art sun image (`assets/sky/sun.jpeg`) and wants it used in place of the flat circle for the daytime sun.

## What Changes

- Process `assets/sky/sun.jpeg` (background removal, crop, resize) into a working sprite `assets/sky/sun.png`, following the same pipeline already used for `cloud-a.png`/`cloud-b.png`/`mountains.png`.
- Load the new sprite in `src/assets.ts` alongside the other sky sprites.
- In `drawSky()`, draw the sun sprite (via `ctx.drawImage`) at the existing sun/moon body position during the day half of the cycle, in place of the flat circle fill. The night-time flat circle (playing the moon) is left as-is — out of scope for this change.

## Capabilities

No spec-level behavior changes — this replaces the sun's visual rendering with an image asset in the same position/size envelope; it doesn't change any documented game behavior. `skip_specs: true` is set in this change's `.openspec.yaml`.

### New Capabilities
(none — skip_specs)

### Modified Capabilities
(none — skip_specs)

## Impact

- `assets/sky/sun.jpeg` (new source), `assets/sky/sun.png` (new working sprite)
- `src/assets.ts` (new sprite load + readiness check)
- `src/render-scene.ts` (`drawSky()` draws the sprite instead of filling a circle, for the day half of the cycle)
