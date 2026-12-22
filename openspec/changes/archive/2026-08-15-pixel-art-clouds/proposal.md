## Why

The fisherman, dock, fish, and lakebed rocks/seaweed are all pixel-art sprites now; the water surface got a pixel-art texture too. Clouds are the last major background element still pure procedural vector art — soft overlapping ellipses (`CLOUD_LOBES`). Next to everything else, they read as a mismatched, softer-edged layer. Third of the three environment-art follow-ups requested alongside mountains and lakebed sand.

## What Changes

- Replace the ellipse-blob cloud rendering (`drawClouds()`'s `CLOUD_LOBES` loop) with 1–2 pixel-art cloud PNG sprites, drawn with `ctx.drawImage()`.
- Preserve the existing dynamic sky-color tint (today: a flat `mixHex(skyTop, white, CLOUD_TINT_MIX)` fill color, so a cloud always matches the current day/night/storm/season mood instead of sitting on top of it in a fixed color) via a per-cloud composite-mode tint pass, cached and only recomputed when the mixed tint color actually changes — not redone from scratch every frame regardless of whether anything changed, the mistake this session's scenery/water perf work (`fix-scenery-water-perf`, `fix-water-texture-lag`) already paid down elsewhere.
- Existing placement/drift/wrap logic (`placeClouds()`, `CLOUD_COUNT`, speed/scale/y ranges, the width-wrapping drift that already extends into pillarboxed edges) is untouched — only how each cloud is drawn changes, not where or how many.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual asset swap, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/render-scene.ts`: `drawClouds()` rewritten to draw sprites instead of filling ellipses; `CLOUD_LOBES` removed.
- `src/assets.ts`: 1–2 new non-blocking-loaded cloud sprite(s).
- `assets/`: 1–2 new PNG sprites.
- No changes to `placeClouds()`, `CLOUD_COUNT`/speed/scale/y config, or anything in `update.ts`/gameplay logic.
