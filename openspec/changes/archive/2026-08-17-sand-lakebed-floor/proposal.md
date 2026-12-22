## Why

Two prior attempts (`pixel-art-lakebed-sand`, `fix-lakebed-sand-visibility`) added sand as small decorative *patch* sprites scattered among the rocks/seaweed. Both missed the actual problem the user is now pointing at directly: the lakebed's **base floor** — the solid shape `drawWater()` fills before any rocks/plants/sand are drawn on top (`ctx.fillStyle = mixHex("#08202f", "#02090f", nightT)`) — is a flat, textureless near-black color, full stop. It's the floor every rock and plant sits on, and no amount of sparse patches placed near it changes what color the floor itself is. The user's screenshot shows exactly this: rocks and seaweed sitting on a visibly plain black strip, patches or no patches.

This is a design-level miss, not a tuning miss: sand was treated as a decoration scattered *on* the lakebed, when the actual ask ("no sand just black floor... add sand where it should be placed in") is that the lakebed itself should read as sandy ground, not black ground with occasional sand-colored objects near it.

## What Changes

- Change the lakebed body's own fill (`drawWater()`'s "Lake bed" section, `render-scene.ts`) from a flat dark-navy gradient (`#08202f` → `#02090f` by night fraction) to a dark **sand-toned** gradient — so the floor itself is never black, at every x position, in every lighting condition, independent of where any decorative rock/plant/sand-patch instance happens to land. This is the primary, guaranteed fix — it can't be occluded, under-tuned, or missed the way a sparse decoration can.
- Keep the existing sand-a/sand-b sprite patches from the prior changes as textured highlights on top of the now-sand-colored floor (small dune/mound variation), rather than removing them — they still add welcome texture, they just stop being the *only* thing standing between the player and a black floor.
- No changes to rocks, seaweed, or any other scenery — only the base floor color and (if needed once the new floor color is in) a light re-tune of the existing sand patches so they read as a *lighter/richer* texture on top of the new floor rather than fighting it.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual fix, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/render-scene.ts`: `drawWater()`'s lakebed fill color constants.
- Possibly `plantLakebed()`'s sand patch tuning (`render-scene.ts`), only if needed after the floor color change lands — decided during implementation, not assumed up front.
- No changes to `assets.ts`, `scenery.ts`, sprite assets, or any other rendering function.
