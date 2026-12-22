## Why

Sand went through three rounds (`pixel-art-lakebed-sand`, `fix-lakebed-sand-visibility`, `sand-lakebed-floor`) chasing a visibility bug, and each fix technically worked — but the user has now seen the final, fully-visible result and doesn't like how it looks. This isn't a bug to fix; it's a design direction to undo.

Per the user's own scoping answer just now: remove the sand decoration entirely, but don't bring back the original "black floor" complaint that started this whole line of work — the lakebed floor should stay a plain dark color that isn't flat black/navy, just not specifically sand-toned either.

## What Changes

- Remove the sand-patch placement loop from `plantLakebed()` (`render-scene.ts`) — no more sand-a/sand-b instances scattered among the rocks/seaweed.
- Remove `sandA`/`sandB` from `SCENERY` (`scenery.ts`) and `SCENERY_SPRITES` (`assets.ts`) — stop loading the sand sprite images entirely.
- Change the lakebed floor's fill color (`drawWater()`'s `mixHex(...)` in `render-scene.ts`) away from the sand-toned `#3a2f1c`/`#100c06` to a plain dark neutral tone that isn't flat black/navy either — a dark muted slate/gray tone, not evoking sand or reverting to the original near-black. Exact values are a screenshot-and-adjust judgment call during implementation, same as the last two color changes.
- The sand sprite files themselves (`assets/scenery/sand-a.png`, `sand-b.png`, and the original `.jpeg` sources) are left on disk, not deleted — same "not mine to remove unilaterally" convention this project has followed for every other unused source asset.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual removal, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/render-scene.ts`: `plantLakebed()`'s sand loop removed; lakebed fill color changed.
- `src/scenery.ts`: `sandA`/`sandB` entries removed from `SCENERY`.
- `src/assets.ts`: `sandA`/`sandB` removed from `SCENERY_SPRITES`, no longer loaded.
- No changes to rocks, seaweed, mountains, clouds, or any other scenery.
