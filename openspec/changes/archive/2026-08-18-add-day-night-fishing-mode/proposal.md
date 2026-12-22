## Why

The last change (`add-day-night-fish-availability`, archived) made 9
species hard-exclusive to day or night. The user has reconsidered: every
fish should stay catchable at any time, but night should still feel
meaningfully different — pulling toward bigger, tougher, more varied
catches, the way `SEASON_TIER_MULT` already nudges the roster by season
without ever excluding a tier. They also want a way to actually *play*
in one mode or the other, rather than only experiencing whichever slice
of the auto-cycling clock a session happens to land on.

## What Changes

- **BREAKING (reverts prior change)**: remove the hard day/night
  `time:"day"|"night"` exclusion tags added in
  `add-day-night-fish-availability` — every species goes back to being
  catchable at any time.
- Add a `DAY_NIGHT_TIER_MULT`-style weighting (same shape and chaining
  point as `SEASON_TIER_MULT`) that skews `pickSpecies()`'s odds toward
  heavier/tougher tiers (Tough, Brutal, Monstrous, Abyssal) at night and
  toward common tiers (Easy, Fair) by day — nothing is ever excluded,
  only reweighted, satisfying "all fish should be available" while still
  making night feel like the more complex, higher-variety, bigger-catch
  session.
- Add a title-screen mode toggle — a third stacked button below the
  existing Dock/Reef toggle — cycling **Auto → Day → Night → Auto**.
  "Auto" preserves today's behavior (the ambient clock drifts on its
  own); "Day"/"Night" pin the session's effective time-of-day so the
  lighting, the existing `NIGHT_BITE_BONUS`, and the new tier weighting
  all agree for the whole session, instead of only some of them
  reflecting whatever the live clock happens to read.

## Capabilities

skip_specs: true (gameplay-data + weighting-logic change plus a new
title-screen control, no new capability surface — this project never
tracks capability specs).

## Impact

- `src/config.ts`: remove the 9 `time:"day"|"night"` tags from
  `SPECIES`; add `DAY_NIGHT_TIER_MULT`.
- `src/types.ts`: remove `time?: "day" | "night"` from `Species`; add
  `state.fishingMode` to `GameState`.
- `src/spawn.ts`: `pickSpecies()` drops the `time` filter clause, adds
  the new tier multiplier into its existing weight chain.
- `src/state.ts`: add `state.fishingMode: "auto" | "day" | "night"`
  (session-only, default `"auto"`); `dayFrac()` returns a pinned value
  when `fishingMode` is not `"auto"`, instead of deriving from
  `state.time` — every other day/night consumer (`isNight()`,
  `dayNight()` in `render-scene.ts`, the bite bonus in `gear.ts`) already
  reads through `dayFrac()`, so pinning it there is the single point
  that keeps lighting, bite bonus, and spawn weighting consistent.
- `src/render-panels.ts`: new stacked toggle button + rect function,
  title-stack layout shift (icon row moves down to make room).
- `src/boot.ts`: click handling for the new toggle.
