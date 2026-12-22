## Scenery scratch canvas — size once, clear per-draw

```ts
// Sized once to comfortably fit the largest of the 5 sprites (all currently
// well under 128x128) — never resized again after this. Resizing a canvas
// mid-loop was the actual perf bug (see proposal.md); a fixed-size canvas
// that's just clearRect()'d per draw avoids the expensive path entirely.
const SCENERY_SCRATCH_SIZE = 128;
const sceneryScratch = document.createElement("canvas");
sceneryScratch.width = SCENERY_SCRATCH_SIZE;
sceneryScratch.height = SCENERY_SCRATCH_SIZE;
const sceneryScratchCtx = sceneryScratch.getContext("2d")!;
```

Inside `drawScenery()`'s loop, replace the resize with a clear of just the used region:
```ts
sceneryScratchCtx.clearRect(0, 0, w, h);   // w, h are this sprite's own size — always <= SCENERY_SCRATCH_SIZE
sceneryScratchCtx.globalAlpha = 1;
sceneryScratchCtx.drawImage(art.img, 0, 0, w, h);
// ...tint pass unchanged...
```
The final `ctx.drawImage(sceneryScratch, 0, 0, w, h)` that copies onto the main canvas already only reads the `w×h` sub-region it needs, so leaving the scratch canvas at a fixed 128×128 (with stale pixels outside the `w×h` region from a previous, differently-sized draw) is harmless — nothing ever reads outside the region each draw explicitly clears and redraws.

## Water pattern — cache it

```ts
let waterPattern: CanvasPattern | null = null;

// inside drawWater():
if (waterTextureReady()) {
  if (!waterPattern) waterPattern = ctx.createPattern(WATER_TEXTURE, "repeat");
  if (waterPattern) {
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = waterPattern;
    ctx.fillRect(wb.left, CONFIG.WATER_TOP, wb.width, CONFIG.VH - CONFIG.WATER_TOP);
    ctx.restore();
  }
}
```
Created once, the first frame the texture is ready, then reused every frame after.

## Verify

Load the game and confirm no visual difference from before this fix — both changes are purely about *how* the same pixels get drawn, not what gets drawn. Frame-rate improvement itself is hard to demonstrate conclusively via a screenshot-based check; the meaningful confirmation is that the known-expensive operations (49 canvas resizes/frame, 1 pattern allocation/frame) are gone from the code, verified by reading the diff.
