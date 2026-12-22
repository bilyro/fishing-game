## Context

`pickSpecies()` (`src/spawn.ts`) already filters its weighted pool by two
axes: Deep-Channel `locked` (gated on `state.unlocks.channel`) and
`lake` (gated on `state.location`, `"reef"` vs. undefined-for-dock). Adding
a day/night axis is the same shape of change: a new optional field on
`Species`, one more `.filter()` clause, no UI work — the existing `lake`
tag has no dedicated logbook badge either, so day/night doesn't need one.

`isNight()` (`src/state.ts`) already exists and already drives
`CONFIG.NIGHT_BITE_BONUS` in `src/gear.ts`, so the day/night boundary
itself is not new — only gating species membership on it is.

## Goals

- Retag a handful of existing species as night-only or day-only.
- `pickSpecies()` excludes night-only species while `isNight()` is false,
  and excludes day-only species while `isNight()` is true.
- Everything else in the roster (the majority) stays available around the
  clock, unchanged.

## Non-Goals

- No new species.
- No change to `NIGHT_BITE_BONUS` or any other bite/fight tuning.
- No UI badge/indicator for which species are time-gated (matches the
  existing `lake` tag, which has none either).
- No change to how `state.location`/`lake` filtering works — day/night is
  an independent filter axis, applied in addition to it.

## Decisions

- **Field shape**: `time?: "day" | "night"` on `Species`, mirroring the
  existing `lake?: "reef"` field exactly (undefined = always available).
- **Which species get tagged**: pick from the existing roster based on
  name/flavor that already reads as nocturnal or diurnal, so the change
  feels natural rather than arbitrary:
  - Night-only: `eel` (Electric Eel), `angler` (Lantern Angler),
    `jelly` (Moon Jellyfish), `boxjelly` (Box Jellyfish),
    `lantern_ghost` (Ghost Lanternfish, already Deep-Channel-locked —
    both gates apply, same as `locked` + `lake` already can combine).
  - Day-only: `clown` (Coral Clownfish), `damsel` (Azure Damselfish),
    `sardine` (Glass Sardine), `trout` (Rainbow Trout).
  - Everything else (including all sharks, rays, the marlin, junk items,
    etc.) stays untagged and available at all times — this is
    intentionally a light touch, not a full-roster retrofit.
- **Filter placement**: extend the existing filter chain in `pickSpecies()`
  with one more `.filter()` clause, right after the `lake` one, calling
  `isNight()` (already imported indirectly via `state.ts`; `spawn.ts`
  already imports `state` from `./state` and can import `isNight`
  alongside it).
- **Golden/tier weighting untouched**: the day/night filter runs before
  the rarity/tier/season weighting exactly like the `lake` filter does —
  it only shrinks the pool, it doesn't touch weights.

## Risks / Trade-offs

- **Pool could go empty for a tag in a pathological combination** (e.g. a
  night-only species that's also `lake:"reef"` while on the dock in
  daytime) — not a real risk here since none of the newly-tagged species
  also carry a `lake` tag, and the pool as a whole always has plenty of
  untagged species regardless of time/location, so `pickSpecies()` never
  sees an empty pool.
- **Logbook/collection completion**: a night-only species is simply
  harder to encounter at any given moment, not uncatchable — achievements
  like "Collector" remain completable, just possibly requiring a
  night-time session, same as reef-exclusive species already require
  picking that location.
