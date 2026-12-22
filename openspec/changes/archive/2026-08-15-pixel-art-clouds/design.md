## Context

`drawClouds()` (`render-scene.ts`) currently fills 4 overlapping ellipses (`CLOUD_LOBES`) per cloud, `CLOUD_COUNT = 3` clouds total, with a single `fillStyle` computed once per frame (`mixHex(skyTop, "#ffffff", CLOUD_TINT_MIX)`) so every cloud always matches the current sky mood (day/night/storm/season, all already blended into `skyTop` by the time `drawClouds()` receives it). See proposal.md for why this is changing.

A raster sprite can't be recolored with a flat `fillStyle` the way a path fill can — the same problem the lakebed rocks/seaweed hit, solved there with a `source-atop` composite tint on an offscreen scratch canvas. This design reuses that solved approach, with one addition: this session also hit (twice, on scenery and on the water texture) the cost of redoing an offscreen composite every single frame when the inputs hadn't actually changed. With only 3 clouds this is nowhere near the water texture's cost class, but the fix is cheap and mechanical, so it's applied here too rather than reintroducing the same anti-pattern a third time.

## Goals / Non-Goals

**Goals:**
- Clouds render as pixel-art sprites, still tinted to match the live sky mood.
- No per-frame cost growth versus today — ideally less, since a cached tinted blit is cheaper than filling 4 ellipses × 3 clouds every frame.

**Non-Goals:**
- No change to cloud count, placement, drift speed, or wrap behavior.
- No per-cloud shape variety requirement beyond what 1–2 sprites naturally give when placed at different scales (matching how 2 rock sprites already cover 7 placed rock instances).

## Decisions

**One or two cloud sprites, placed at existing per-cloud `scale` values.** A single puffy-cloud silhouette, optionally a second longer/flatter variant for shape variety across the 3 instances — same "a handful of sprites, many instances" ratio as the rocks (2 sprites → 7 placements).

**Tint via cached composite, keyed by the tint color string, not recomputed unconditionally per frame.** Each cloud gets its own small offscreen canvas holding the tinted sprite (`source-atop` fill, same technique as scenery's depth-tint). Before drawing, compare the current frame's mixed tint color string against the color the cache was last built with; only rebuild (redraw base sprite + composite fill) on a mismatch. Since the sky mood changes continuously but slowly (`dayNight()`/`skyBlend()` ease over the whole day/night cycle), the color string changes practically every frame at floating-point precision — so in practice this still rebuilds often. That's fine: each rebuild is one small-sprite composite (a cloud sprite is on the order of 100×40px, not a multi-megapixel canvas fill), nothing close to the water texture's cost class. The cache exists to make the *common* case (game paused/idle-menu redraw, or a future slower day/night speed) cheap, and to establish the pattern rather than blindly redo full-canvas-style work per instance out of habit.

**Alternative considered:** tint on the fly with `ctx.filter` (CSS-style hue/brightness filters) instead of a composite pass. Rejected — `ctx.filter` support/performance is less predictable across browsers than the already-proven `source-atop` technique, and this project has zero prior use of `ctx.filter`.

## Risks / Trade-offs

- [Risk] A single flat-shaded pixel-art cloud may read as more "solid"/graphic than the current soft translucent ellipses, changing the sky's overall softness. → Mitigation: keep `CLOUD_ALPHA` (0.30) applied on top of the sprite draw, same as today, so the sprite is still translucent against the sky; adjust if it reads too heavy once real art is in.
- [Risk] Tint color comparison as a string equality check will almost always miss (color drifts every frame) unless quantized. → Mitigation: not a correctness risk (worst case, it just doesn't cache — same cost as not caching at all), and cost per rebuild is small; not worth adding color-bucket quantization complexity for 3 small sprites unless it measurably matters later.

## Suggested generation prompt

```
Pixel art asset, a single fluffy cloud, side-on/front view, for a 2D sky
background in a casual fishing game. Flat-shaded retro pixel art style,
clean hard-edged pixels, no anti-aliasing blur, no outline glow. Pure
white or very pale blue-white silhouette (will be tinted programmatically
to match day/night/storm sky colors, so keep it near-white/desaturated,
not colored). Fully transparent background. Roughly 128x48px native
resolution (wide and flat, not round), can be supplied larger and will be
downscaled. Single object only, centered, nothing else in frame, no sky/
background elements, no text.
```
(A second variant — same prompt, "longer and flatter, more stretched horizontally" — for shape variety.)

## Processing (once images are supplied)

Same flood-fill background-removal pipeline as every prior asset this session, adapted per-image.
