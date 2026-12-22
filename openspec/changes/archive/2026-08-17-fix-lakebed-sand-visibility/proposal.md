## Why

The sand patches added in `pixel-art-lakebed-sand` render correctly (verified with a debug hook and a brightened/contrast-boosted screenshot at the time) but are effectively invisible in normal play — confirmed by the user's own screenshot from live gameplay, where no sand is visibly distinguishable anywhere on the lakebed floor.

Root cause: `plantLakebed()` gives sand `depth: -1`, specifically so the existing `out.sort((a,b) => a.depth - b.depth)` draws it *before* — i.e. behind — every rock and plant. That was a unilateral design choice made during implementation (framed as "floor texture, not an object sitting on top"), but it means sand only shows in the narrow gaps where no rock or plant happens to overlap it, at only 6 sparse instances across the whole lake. Combined with a fairly aggressive depth-tint (`sink: 0.4–0.6`, blending toward the same dark anchor color rocks/plants fade toward), sand ends up both rarely visible *and* low-contrast on the rare occasion it is. The result reads as "not implemented" even though the code path is functioning as written — the implementation choice itself was wrong, not just under-tested.

This also doesn't match what was actually asked for: the user's own scoping answer during propose was "a lakebed patch, mixed in with the rocks/seaweed" — i.e. sand as a peer decoration alongside rocks, not a hidden base layer permanently behind them.

## What Changes

- Move sand out of its own always-behind `depth: -1` band and into the same tier as rocks (`depth: 1`), so it's interleaved with them by the existing stable sort instead of systematically hidden underneath — sand instances will draw after (visually on top of/alongside) rocks at the same depth, the same way rocks and background/foreground plants already overlap each other today.
- Increase instance count (6 → more, exact count decided during implementation based on how it reads) so sand actually shows up often enough to register as a lakebed feature, not a rare accident.
- Reduce the depth-tint/sink range and raise the alpha range slightly so a visible sand patch reads clearly as sand-colored rather than blending almost fully into the dark lakebed fill.
- No changes to the sprites themselves (`sand-a.png`/`sand-b.png` from the prior change) or to `drawScenery()`'s rendering pipeline — this is purely a placement/tuning fix in `plantLakebed()`.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual placement/tuning fix, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/render-scene.ts`: `plantLakebed()`'s sand placement loop — depth value, count, alpha/sink ranges.
- No changes to `assets.ts`, `scenery.ts`, or `drawScenery()`.
