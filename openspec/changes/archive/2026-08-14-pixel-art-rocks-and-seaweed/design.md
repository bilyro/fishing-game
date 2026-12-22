## Assets needed (5 images)

Each a separate transparent-background PNG, pixel art, roughly **64×64px** native resolution (matches the scale the current vector shapes are authored at, and the same "small, crisp, nearest-neighbor-scaled" approach the fish/dock/angler sprites already use — `imageSmoothingEnabled` is off globally, so a small source image stays crisp at any in-game scale, never blurry).

1. **Rock A** — a rounded lakebed boulder, cool grey-blue (matches the current `#BCCBCB`/`#ACC0C1` palette).
2. **Rock B** — a second, differently-shaped boulder, same palette family, distinct silhouette from Rock A so the two read as different rocks when placed side by side.
3. **Seaweed, green** — a swaying blade/frond cluster, green (`#27AE60`/`#2CC66D` family) — covers the current `weedA`/`weedB`/`weedC`.
4. **Seaweed, warm** — same style, warm orange/amber tone (`#EE8E00`/`#FF9900` family) — covers the current `weedD`, adds a warm color note among the mostly-green lakebed.
5. **Grass tuft** — a denser clump of thin blades, upright rather than swaying-blade shaped — covers the current `grassA`/`grassB`.

(Dropped from the original 9: `weedE`'s pink tone — a fifth plant color was more variety than the lakebed needs once real art replaces flat vector fills; can add a 6th sprite later if it's missed.)

### Suggested generation prompt

```
Pixel art asset, single [ROCK / SEAWEED FROND / GRASS TUFT], side-on view,
for a 2D underwater lake scene in a casual fishing game. Flat-shaded retro
pixel art style, clean hard-edged pixels, no anti-aliasing blur, no outline
glow. Fully transparent background. Native resolution around 64x64px
(can be supplied larger, will be downscaled). [Rock: rounded boulder
silhouette, cool blue-grey palette (#BCCBCB, #ACC0C1, #A0B3B4), a couple of
flat shaded facets, no cast shadow baked in.] [Seaweed: a cluster of 2-4
tapered swaying blades rising from a single base point, [green #27AE60/
#2CC66D | warm orange #EE8E00/#FF9900] palette.] [Grass: a denser tuft of
5-8 thin upright blades from one base point, green palette.] Single object
only, centered, nothing else in frame, no ground/water/background
elements, no text.
```
(Fill in the bracketed object-specific part per sprite — same one-object-per-image approach the fish sprites used.)

## Processing (once images are supplied)

Same pipeline as every prior asset this session (`fix_transparency.py`'s flood-fill background removal, adapted per-image): confirm true alpha transparency (AI-generated images have repeatedly turned out to fake it with a checkerboard pattern rather than real alpha — this bit the fish sprites and the dock both), crop to content bounding box, resize/pad to a consistent working size per sprite.

## Code changes

`types.ts`'s `SceneryArt`:
```ts
export interface SceneryArt {
  w: number; h: number;
  img: HTMLImageElement;   // was: src: string; layers: [string, string][]
}
```

`scenery.ts`: each entry becomes `{ w: 64, h: 64, img: ROCK_A_SPRITE }` etc., with the images loaded the same non-blocking way `assets.ts` already loads the dock/angler (`new Image(); img.src = "assets/scenery/rock-a.png?v=" + ASSET_VERSION;`, readiness via `.complete && naturalWidth > 0`).

`drawScenery()` (`render-scene.ts`) — replace the `ctx.fill(path)` loop with an image draw plus a composite-mode tint pass that reproduces `sinkColour()`'s "fade toward deep water" effect on a raster sprite (a flat per-shape fill color can't be computed for a photo/art sprite the way it could for a vector path):
```ts
function drawScenery(): void {
  for (const s of state.scenery) {
    const art = SCENERY[s.key]!;
    if (!art.ready()) continue;               // non-blocking load, same pattern as the dock
    const sway = s.plant ? Math.sin(state.time * 0.55 + s.phase) * s.bend : 0;

    ctx.save();
    ctx.translate(s.x, s.y);
    if (s.flip) ctx.scale(-1, 1);
    ctx.rotate(sway);
    ctx.scale(s.scale, s.scale);
    ctx.translate(-art.w / 2, -art.h);         // anchor at the foot, centred — unchanged

    ctx.globalAlpha = s.alpha;
    ctx.drawImage(art.img, 0, 0, art.w, art.h);

    // Depth tint — same "fade toward the deep-water anchor color as sink
    // increases" effect sinkColour() gave the old per-shape fill, applied
    // here as a composite-mode overlay clipped to the sprite's own opaque
    // pixels (source-atop) instead of a fill color, since there's no single
    // fill color to recolor on a raster sprite.
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha = s.alpha * s.sink;
    ctx.fillStyle = "rgb(12,46,74)";           // same deep-water anchor sinkColour() used
    ctx.fillRect(0, 0, art.w, art.h);
    ctx.globalCompositeOperation = "source-over";

    ctx.restore();
  }
}
```
`sinkColour()` itself becomes unused once nothing calls it with a scenery fill color — check for other call sites before deleting; if none, remove it (avoid leaving dead code, per the recent cleanup pass).

`plantLakebed()` (placement) is untouched — same key pool (now 5 keys rather than 9), same counts/bands/randomization.

## Out of scope

Water and mountains are separate follow-up changes, not touched here. Sprite variety is intentionally reduced from 9 to 5 (see above) — revisit if the lakebed reads as too repetitive once it's in.
