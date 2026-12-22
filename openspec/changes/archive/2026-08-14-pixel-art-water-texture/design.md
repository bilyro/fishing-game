## Asset needed (1 image)

A **seamlessly tileable** pixel-art water texture, small (suggest **32×32px**, tiles both horizontally and vertically), mid-tone (not too dark, not too light — see the multiply-blend note below), subtle current/ripple detail rather than anything with a strong directional read (so it doesn't look obviously repeated once tiled across the ~1280px+ water width).

### Suggested generation prompt

```
Pixel art texture tile, seamlessly tileable in all directions, subtle water
current/ripple pattern, for a 2D underwater lake scene in a casual fishing
game. Flat-shaded retro pixel art style, clean hard-edged pixels, no
anti-aliasing blur. Mid-tone blue palette (not too dark, not too light —
this tile will be multiply-blended under a separate colored gradient, so it
needs to read clearly without being either near-black or near-white).
Native resolution 32x32px (can be supplied larger as a multiple of 32, will
be downscaled). No vignette, no lighting gradient baked in, no border/frame
— the edges must tile seamlessly with no visible seam when repeated.
Subtle, low-contrast pattern — this sits *underneath* animated light shafts,
caustics, and a surface wave line already, so it should read as gentle
texture, not a busy or high-contrast pattern.
```

## Multiply-blend tinting

Unlike the scenery depth-tint fix (`source-atop`, which needed a transparent destination and broke when compositing directly onto the opaque game canvas), `"multiply"` blending doesn't have that problem — it multiplies RGB per-pixel between source and whatever's already drawn, regardless of either's alpha, so it's safe to layer directly onto the main canvas without an offscreen scratch step:

```ts
// drawWater(), right after the existing gradient fillRect:
if (waterTextureReady()) {
  const pattern = ctx.createPattern(WATER_TEXTURE, "repeat")!;
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = 0.5;   // soften the multiply so it tints/textures rather than fully darkening — tune by eye
  ctx.fillStyle = pattern;
  ctx.fillRect(wb.left, CONFIG.WATER_TOP, wb.width, CONFIG.VH - CONFIG.WATER_TOP);
  ctx.restore();
}
```
`createPattern(..., "repeat")` tiles from the pattern's own (0,0) origin in the current transform space — filling the same `wb.left`-anchored rect the gradient already uses means the tile boundary sits at a consistent world position, not at a window-relative one, so it won't visibly "shift" as the pillarboxed width changes on resize.

Non-blocking load (`waterTextureReady()`, same `.complete && naturalWidth > 0` pattern as the dock): if the image hasn't loaded yet, this whole block is skipped and the water renders exactly as it does today (flat gradient, no texture) — never a blank/broken state.

## Out of scope

No change to the gradient's own color logic (day/night/storm/reef/season), the animated surface line, light shafts, caustics, lakebed silhouette, or scenery. No scrolling/animated texture offset in this first pass — worth trying later if the static tile reads as too obviously repeated. Mountains are the remaining follow-up after this.
