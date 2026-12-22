## Why

Day/night is already visible (lighting, stars, caustics dimming) and already
has one gameplay effect (`CONFIG.NIGHT_BITE_BONUS`, a flat bite-chance bump
at night), but it has no effect on *which* fish can turn up. The lake
already has a precedent for gating the roster by context — `lake:"reef"`
on a species restricts it to one location, filtered in `pickSpecies()`
(`src/spawn.ts`) — and the user asked for the same kind of gating driven by
`isNight()` instead of location.

## What Changes

- A small number of existing species are retagged as day-only or
  night-only, picked for ones whose name/flavor already reads as
  nocturnal or diurnal (e.g. Electric Eel, Lantern Angler, Moon Jellyfish,
  Ghost Lanternfish lean night; bright reef/sunlit species like Coral
  Clownfish, Azure Damselfish lean day). Most of the roster stays
  available at all times, same as most of the roster stays available at
  both locations today.
- `pickSpecies()` in `src/spawn.ts` filters out day-tagged species during
  night and night-tagged species during day, the same way it already
  filters `lake`-tagged species by `state.location`.
- No change to `NIGHT_BITE_BONUS`, to the lighting/ambience cycle, or to
  the location (`lake`) gating — this is an additional, independent
  filter axis on the same `pickSpecies()` pool.

## Capabilities

skip_specs: true (pure gameplay-data + filter-logic change using an
existing pattern, no new capability surface — this project never tracks
capability specs).

## Impact

- `src/config.ts`: add an optional `time?: "day" | "night"` field to a
  handful of existing `SPECIES` entries.
- `src/types.ts`: add the optional `time` field to the `Species` type.
- `src/spawn.ts`: extend `pickSpecies()`'s existing filter predicate to
  also check `time` against `isNight()`.
- `src/state.ts`: no change — reuses the existing `isNight()`.
