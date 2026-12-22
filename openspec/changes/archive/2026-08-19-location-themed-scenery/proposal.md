## Why

The lakebed scenery (`plantLakebed()`, `render-scene.ts`) rolls the same pool of sprites — 2 rock variants, green/warm seaweed, grass — at every location, once at boot, and never again. The only location-specific visual today is a subtle green sky/water tint on the Reef (`REEF_TINT`). The Reef and Deep Channel are meant to feel like distinct places (they already gate their own exclusive fish species — `location:"reef"`/`location:"channel"` in `SPECIES`, `config.ts`), but the ground you're actually fishing over looks identical everywhere. The user asked for each location to read as visually distinct: rocks at the Dock, a reef structure at the Reef, and mountain/canyon-scale rock formations in the Deep Channel.

## What Changes

- Two new sprite pairs, sourced and processed the same way every other pixel-art asset in this project has been (`pixel-art-rocks-and-seaweed`, `pixel-art-mountains`, etc.): a coral-formation pair for the Reef, and a large jagged abyssal-rock/cliff pair for the Deep Channel.
- `plantLakebed()` (`render-scene.ts`) becomes location-aware: each of the three locations gets its own sprite pool (Dock keeps today's rocks/seaweed/grass mix unchanged; Reef mixes the new coral with the existing warm seaweed and drops grass; Deep Channel uses the new abyssal rocks, sparse and larger, with no plants) and its own placement counts/scale range suited to that pool.
- All three locations' layouts are rolled once at boot from the seeded RNG (same "given SEED always grows the same lake" guarantee `plantLakebed()` already documents) and cached, so toggling locations on the title screen swaps between three fixed, already-generated layouts rather than re-rolling scenery every time you switch.
- No change to fish spawning, species gating, or any other location-conditioned gameplay logic — this is scenery/visual only.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual asset addition, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/render-scene.ts`: `plantLakebed()` reworked to build and cache per-location scenery arrays; `state.scenery` becomes "the active location's array" rather than one flat array built once.
- `src/state.ts`: the location-toggle path (`nextLocation()` call sites, currently only `boot.ts`) needs to swap the active scenery array when the location actually changes.
- `src/scenery.ts` / `src/assets.ts`: 4 new `SCENERY` entries (coralA, coralB, abyssalRockA, abyssalRockB) wired the same way as the existing 5.
- `assets/scenery/`: 2 new raw source images (to be supplied by the user from the generation prompts in `design.md`) and their processed, background-removed PNG counterparts, following the project's established `fix_transparency.py`/`fix_scenery.py` flood-fill pipeline.
- No changes to `spawn.ts`, `config.ts` species gating, or save data.
