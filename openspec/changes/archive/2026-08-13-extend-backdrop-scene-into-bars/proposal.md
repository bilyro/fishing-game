## Why

The previous fix (`fix-pillarbox-fish-leak`) stopped fish/dock/HUD from leaking into the pillarbox/letterbox bars on non-16:9 windows, and painted the bars with a flat sky/water gradient instead of black. In practice that still looks bad: the hills silhouette, clouds, stars, and the water's surface/lakebed all stop dead at the edge of the real 1280×720 play area, so the bar reads as an obviously flat, empty slab of color sitting right next to the detailed scene — a visible seam, not a blend.

## What Changes

- Extend the actual background scene — sky/water gradients, hills, clouds, stars, the lakebed silhouette, and the animated water surface line — across the full canvas width, not just the flat gradient. The bar now keeps going as more of the real scene instead of stopping at a line.
- The hills silhouette switches from a hand-authored fixed path (only defined for exactly 0–1280) to a sine-based procedural one, since a fixed path has no way to continue past its own endpoints. The general "rolling hills" look stays the same; the exact silhouette shape changes slightly.
- Stars get a wider, denser spawn area (generated once at boot, like today) so they don't visibly run out a few hundred pixels into a wide pillar.
- Clouds and caustics already loop/wrap procedurally — just widen the wrap range they use so the same objects drift across the full visible width instead of only the original 1280.
- Gameplay content (fish, dock, angler, HUD, all UI) stays exactly as clipped to the real 1280×720 viewport as the previous fix left it — this change only affects what's visually *behind* that content.
- Light shafts and placed lakebed scenery (rocks/plants) are intentionally NOT extended — they already don't reach the original edges either, so leaving them as-is doesn't introduce any new seam.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — purely visual; no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/render-scene.ts`: `drawSky()` (hills, stars, clouds, sky gradient), `drawWater()` (water gradient, lakebed path, wave line), `drawCaustics()` — all extended from the fixed `[0, CONFIG.VW]` bound to a computed visible-world range derived from `view`/`canvas`. `placeStars()` — wider generation bounds.
- Replaces the now-redundant `drawBackdropFill()` from the previous change (the real `drawSky()`/`drawWater()` now paint the full width directly, so the separate flat-gradient backdrop pass is no longer needed).
