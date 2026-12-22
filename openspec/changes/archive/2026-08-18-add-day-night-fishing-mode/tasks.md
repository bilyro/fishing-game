## 1. Revert prior hard exclusion

- [x] 1.1 In `src/config.ts`, remove the `time:"day"` / `time:"night"`
      tag from all 9 species (`sardine`, `jelly`, `clown`, `trout`,
      `boxjelly`, `eel`, `angler`, `lantern_ghost`, `damsel`).
- [x] 1.2 In `src/types.ts`, remove the `time?: "day" | "night"` field
      and its comment from the `Species` interface.
- [x] 1.3 In `src/spawn.ts`, remove the
      `.filter(s => !s.time || (s.time === "night") === isNight())`
      clause and the now-unused `isNight` import (re-add it in task 3.1
      if the tier-weight code needs it directly).

## 2. Day/night tier weighting

- [x] 2.1 In `src/config.ts`, add `DAY_NIGHT_TIER_MULT` (`day`/`night`
      partial tier-multiplier maps) per design.md, alongside
      `SEASON_TIER_MULT`.
- [x] 2.2 In `src/spawn.ts`'s `pickSpecies()`, multiply each species'
      weight by `DAY_NIGHT_TIER_MULT[isNight() ? "night" : "day"][s.tier] ?? 1`,
      chained the same way `season[s.tier] ?? 1` already is.

## 3. Manual fishing-mode toggle — state & logic

- [x] 3.1 In `src/state.ts`, add `fishingMode: "auto"` to the initial
      `GameState` object next to `location`.
- [x] 3.2 In `src/types.ts`, add `fishingMode: "auto" | "day" | "night"`
      to `GameState`.
- [x] 3.3 In `src/state.ts`, rewrite `dayFrac()` to return a pinned
      value (`0.25` day / `0.75` night) when `state.fishingMode !==
      "auto"`, falling back to the existing `state.time`-derived
      computation otherwise.

## 4. Manual fishing-mode toggle — UI

- [x] 4.1 In `src/render-panels.ts`, add `fishingModeToggleRect()`
      stacked `BIG_BTN_GAP` below `locationToggleRect()`, and update
      `titleStackBottom()` to read off it instead.
- [x] 4.2 In `src/render-panels.ts`'s `drawTitle()`, draw the new button
      with the current mode's label (`◀ AUTO ▶` / `◀ DAY ▶` /
      `◀ NIGHT ▶`).
- [x] 4.3 In `src/boot.ts`, add a click handler for the new rect that
      cycles `state.fishingMode` `auto → day → night → auto` and
      returns, same shape as the existing location-toggle handler.

## 5. Verification

- [x] 5.1 `npm run build` passes clean (tsc + esbuild).
- [x] 5.2 Standalone script (or in-browser instrumentation): with
      `fishingMode: "auto"`, sample `pickSpecies()` at forced daytime
      and nighttime `state.time` values and confirm every previously-
      excluded species (e.g. `eel`, `clown`) now appears at both, with
      Tough+ tiers noticeably more frequent at night and Easy/Fair more
      frequent by day.
- [x] 5.3 With `fishingMode: "day"` and `"night"`, confirm `dayFrac()` /
      `isNight()` return the pinned value regardless of `state.time`,
      and that `pickSpecies()`'s weighting follows the pinned mode, not
      the live clock.
- [x] 5.4 In-browser: load the title screen, confirm the new toggle
      renders below THE DOCK/REEF button, cycles through its three
      labels on click, and that the icon row / info text below it still
      land correctly with no overlap.
- [x] 5.5 In-browser: start a round with `fishingMode: "night"` pinned
      and confirm the lighting renders as night throughout (not just at
      the moment of starting).
