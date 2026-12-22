## Why

The fisherman, the dock, and all 33 fish are pixel-art PNG sprites now, but the lakebed's rocks and seaweed/grass are still pure procedural canvas art — flat-color vector shapes (`Path2D` fills, sourced from the Kenney "Fish Pack" CC0 pack) tinted by depth. Next to the pixel-art sprites, they read as a visibly lower-fidelity, mismatched layer. This is the first of the environment-art passes the player asked for (water and mountains follow separately, once this one lands).

## What Changes

- Replace the vector rock/seaweed/grass shapes (`scenery.ts`'s `SCENERY` table: `rockA`/`rockB`, `weedA`–`weedE`, `grassA`/`grassB` — 9 variants) with pixel-art PNG sprites, consolidated to a manageable set to generate: **2 rock variants** and **3 plant variants** (a green seaweed, an orange/warm seaweed, and a grass tuft — covering the current color spread without needing 7 separate plant images).
- `drawScenery()` switches from `ctx.fill(path)` to `ctx.drawImage()`. The existing per-instance placement math (position, scale, sway rotation, flip, alpha) carries over unchanged; depth-tinting (`sinkColour()`, which recolors distant plants/rocks toward the deep-water color) is preserved via a composite-mode tint pass over the drawn sprite rather than a per-shape fill color, so distant scenery still fades into the water the same way it does today.
- Same asset pipeline already used for the dock/fish: I'll provide an art-generation prompt, you generate the images (any AI image tool, or hand-drawn/sourced pixel art — whatever you used for the dock), and I process them (background/transparency cleanup, cropping, sizing) the same way.
- Placement density/variety (49 total instances per lake, background/rock/foreground bands) stays the same — this only changes what's drawn at each spot, not how many or where.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual asset swap, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/scenery.ts`: `SCENERY`'s `Path2D` layer data replaced with image references (5 entries instead of 9).
- `src/render-scene.ts`: `drawScenery()` rewritten to draw images instead of filling paths; `sinkColour()`'s tint reapplied via composite mode instead of a fill color.
- `src/types.ts`: `SceneryArt` shape updates to describe an image sprite instead of `Path2D` layer data.
- `assets/`: 5 new PNG sprites (2 rocks, 3 plants).
