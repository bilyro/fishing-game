## 1. Data model

- [x] 1.1 Add `time?: "day" | "night"` to the `Species` interface in
      `src/types.ts`, alongside `lake?: "reef"`, with a comment explaining
      undefined = always available (mirroring the existing `lake` comment).

## 2. Tag species

- [x] 2.1 In `src/config.ts`, add `time:"night"` to: `eel`, `angler`,
      `jelly`, `boxjelly`, `lantern_ghost`.
- [x] 2.2 In `src/config.ts`, add `time:"day"` to: `clown`, `damsel`,
      `sardine`, `trout`.

## 3. Filter logic

- [x] 3.1 In `src/spawn.ts`, import `isNight` from `./state` alongside the
      existing `state` import.
- [x] 3.2 Extend `pickSpecies()`'s filter chain with a clause excluding
      `time:"night"` species when `!isNight()` and `time:"day"` species
      when `isNight()`.

## 4. Verification

- [x] 4.1 `npm run build` passes clean (tsc + esbuild).
- [x] 4.2 In-browser: force `state.time` to a daytime value, call
      `pickSpecies()` (or observe spawns) repeatedly, confirm no
      night-only species appear and day-only species can appear.
- [x] 4.3 In-browser: force `state.time` to a nighttime value, confirm the
      inverse — no day-only species, night-only species can appear.
- [x] 4.4 Confirm untagged species (majority of the roster) still spawn at
      both times, and that reef/dock `lake` filtering still works
      unchanged (combine with a `state.location` check).
