## Why

The sun and moon share one circle in `drawSky()` (`render-scene.ts`): it sweeps across the sky once per day-half as the sun, then again per night-half as the moon. `process-sun-sprite` gave the day half a real pixel-art sun sprite, drawn over the circle, and explicitly flagged "a matching moon sprite" as a non-goal / follow-up at the time. The night half still falls back to the original flat, solid-color circle fill. Stars (`drawStars()`) are the other remaining purely-procedural night element — 46 plain white `ctx.arc().fill()` dots, no pixel art at all, unlike every other celestial/ambient element in the game (sun, clouds, mountains, lakebed scenery).

## What Changes

- Two new pixel-art moon sprites (full moon and crescent), sourced and processed through the same pipeline as every other sky asset (`process-sun-sprite`, `pixel-art-clouds`, `pixel-art-mountains`).
- `drawSky()` draws one of the two moon sprites over the circle during the night half of the day/night cycle, fading in the same way the sun sprite already fades in during the day half (crossfade on `dn`, not a hard cutover).
- Which phase shows is picked deterministically from the current day/night cycle number (alternates full/crescent each successive night) rather than being random or user-chosen — consistent with this project's existing "derived from state.time, nothing new stored" pattern for day/night, season, and weather (`dayFrac()`, `currentSeason()`).
- One new pixel-art star-sparkle sprite (a four-point diffraction-spike accent), drawn — at a larger fixed size than the plain dots, randomly rotated per instance — on a small subset of the existing star field. The plain dot stars are NOT replaced wholesale: at their native ~1-3px screen size, sprite detail would be invisible, so the sparkle is an accent on the brightest/largest few stars only, not a full-field swap.
- No change to the sun's own rendering, the body's movement/arc, day/night timing, or the bulk of the plain-dot star field.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual asset addition, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/assets.ts`: 3 new non-blocking-loaded sprites (`moonFull`, `moonCrescent`, `starSparkle`).
- `src/render-scene.ts`: `drawSky()`'s night-half handling gains a moon-sprite draw, mirroring the existing `sunAlpha`/`SUN_SPRITE` block, plus a small pure function picking which phase is showing for the current cycle; `Star`/`placeStars()`/`drawStars()` gain a per-instance "is this a sparkle star" flag and rotation, and a sparkle-sprite draw layered over those instances' dots.
- `assets/sky/`: 3 new PNG sprites (plus their raw generated source images, per the project's established asset-sourcing convention).
- No changes to `state.ts`, `config.ts`'s day/night constants, or save data.
