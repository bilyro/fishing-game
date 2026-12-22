## Context

`hillY(x) = 178 + sin(x*0.0083)*42 + sin(x*0.021+1.7)*18` gives the hill silhouette's y at any x, sampled every 25px from `wb.left - HILL_MARGIN` to `wb.right + HILL_MARGIN` (`worldBounds()`) and filled solid `#16233f`, so peaks/valleys land roughly in y∈[118, 238] and the shape is defined for *any* x, not just the base 1280-wide world — that's what lets it extend into a pillarboxed edge on a wide window. `hillY()`/`HILL_MARGIN` have no other callers (checked — safe to remove once replaced). Sway is a whole-shape `ctx.translate` before the fill, not per-point animation. See proposal.md for why this is becoming a sprite and the perf approach already decided.

## Goals / Non-Goals

**Goals:**
- Mountains render as pixel-art, extending seamlessly to the true visible edges on any window width — no hard edge, no visible repeat seam.
- Per-frame cost stays O(1) regardless of window width — a resize is the only time width-dependent work happens.

**Non-Goals:**
- Matching `hillY()`'s exact silhouette curve pixel-for-pixel. The new art just needs to occupy roughly the same vertical band and read as a mountain range at the same visual weight — nothing else in the code reads `hillY()`'s output (confirmed, no other call sites).
- Per-tile sway variation. The whole rendered mountain layer sways together as one rigid parallax layer, same as today.

## Decisions

**Tiled via a cached offscreen buffer + `drawImage()` loop, not a `CanvasPattern` fill.** This is the exact technique that fixed the water texture's lag (`fix-water-texture-lag`): a repeating pattern fill over a large canvas area is expensive on constrained machines regardless of composite mode; physically stamping tile copies into a buffer once and blitting that buffer per frame isn't. Mirrors `ensureWaterTexTiled()`/`rebuildWaterFull()`'s structure directly:
- A persistent `mountainTiled` canvas, sized to the current `worldBounds().width` (rounded up) × the sprite's own height.
- Rebuilt (re-stamped) only when that width doesn't match the buffer's current width — i.e., on a window resize, not on any fixed timer, since (unlike the water texture) there's no continuously-changing gradient baked in here that needs periodic refresh. A mountain buffer built once stays valid until the window resizes.
- Every frame: one `ctx.save() / ctx.translate(sway, 0) / ctx.drawImage(mountainTiled, ...) / ctx.restore()` — same shape as today's `ctx.save() / ctx.translate / fill / ctx.restore()`, just drawing a cached image instead of filling a path.

**The sprite must have its own transparent-sky silhouette, not a solid rectangle.** A rectangular image would replace the current organic jagged skyline with a flat-topped block. The PNG needs alpha transparency above the peak line (baked into the art itself) so the mountain shape still reads as an irregular ridge line — sky/clouds/stars show through the transparent area above it, same as they do above `hillY()`'s curve today.

**The sprite's left and right edges must align (same silhouette height, same color at the seam) for seamless horizontal tiling** — same requirement the water texture tile already had, called out explicitly in its own generation prompt.

**Single tile, no variant.** Unlike clouds/rocks (many small placed instances, where 2 variants add visible variety), a tiled repeating background reads its repeat far more readily if two different tiles alternate unpredictably — a single well-designed wide tile with an irregular (non-obviously-periodic) internal silhouette is simpler and more proven (same choice already made for the water texture).

## Risks / Trade-offs

- [Risk] A tile that's too narrow will show an obvious repeat, especially with only a handful of distinct peaks. → Mitigation: generate a wide tile (see prompt below) with several differently-shaped peaks within one tile, same "wide enough to disguise the repeat" approach as the water texture.
- [Risk] Sprite height mismatched to `CONFIG.WATER_TOP` (250) leaves a gap or overlap at the waterline. → Mitigation: size/position the sprite so its base sits exactly at `CONFIG.WATER_TOP`, same anchor the old fill used (`ctx.lineTo(x, CONFIG.WATER_TOP)` at both ends).
- [Risk] Buffer resize on every window resize is a real (if infrequent) cost — resizing a canvas is one of the most expensive Canvas 2D operations (established this session, `fix-scenery-water-perf`). → Mitigation: acceptable — resize is a rare, user-initiated action, not a per-frame cost; this is exactly the same trade-off already accepted for `waterFull`/`waterTexTiled`.

## Suggested generation prompt

```
Pixel art asset, a wide mountain/hill range silhouette, side-on view, for
a 2D parallax background layer in a casual fishing game. Flat-shaded
retro pixel art style, clean hard-edged pixels, no anti-aliasing blur, no
outline glow. Dark navy-blue silhouette (#16233f family), a few flat
shading bands for depth, several irregularly-spaced peaks and valleys of
different heights (avoid an obviously repeating pattern within the
image). Fully transparent background ABOVE the peak line — the top edge
must be the jagged mountain silhouette itself, not a rectangle. The
bottom edge is a flat horizontal line (where the shape meets water).
The image must tile seamlessly left-to-right: the silhouette height and
color at the far left edge must exactly match the far right edge.
Roughly 640x140px native resolution, wide aspect ratio, can be supplied
larger and will be downscaled. Single continuous mountain range only,
nothing else in frame, no sky/water/foreground elements, no text.
```

## Processing (once the image is supplied)

Same flood-fill background-removal pipeline as every prior asset this session — with one addition: verify the tile actually loops cleanly (place two copies side by side and check for a visible seam) before wiring it in, the same check the water texture's tile went through.
