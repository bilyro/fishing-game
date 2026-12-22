## Why

A playtest (bot-driven, since browser automation can't run the live game
loop) surfaced that junk (`boot`, `can`) dominates catches at the Deep
Channel: a 20,000-sample check of `pickSpecies()` found junk at **50.7%
of catches by day, 33.3% by night** at Channel, versus 10.6% at Dock.
Root cause: `pickSpecies()` (`src/spawn.ts`) puts junk in the *same*
rarity-weighted pool as real species, and junk's rarity (`boot`: 8,
`can`: 9) is a fixed absolute number that was tuned against the Dock
roster's rarity scale (8–26). Reef's real species sit much lower
(2.5–9) and Channel's lower still (0.8–4), so the same fixed junk
rarity that reads as "occasional" on the Dock reads as "more common
than any real fish" on the Channel — a location the player just paid
900 coins to unlock.

## What Changes

- Junk stops sharing the location-species weighted pool. `pickSpecies()`
  first rolls a flat `CONFIG.JUNK_CHANCE` (10%, matching Dock's current
  measured rate) independent of location, season, day/night, or Tackle
  Box — if it hits, a junk item is picked (still weighted `boot` vs.
  `can` by their own relative rarity); if it misses, a real species is
  picked from the current location's roster exactly as today, just
  with junk excluded from that pool.
- This makes junk's share of catches uniform across all three
  locations (~10% everywhere) instead of scaling inversely with how
  rare a location's real roster happens to be.
- Small refactor while touching this function: the "roll from a
  weighted pool" logic (currently written out once) gets pulled into a
  shared local helper, since the fix now needs it twice (once for the
  junk pool, once for the real-species pool).

## Capabilities

skip_specs: true (spawn-weighting bug fix, no new capability surface —
this project never tracks capability specs).

## Impact

- `src/config.ts`: new `CONFIG.JUNK_CHANCE = 0.10`.
- `src/types.ts`: `Config` interface gains `JUNK_CHANCE: number`.
- `src/spawn.ts`: `pickSpecies()` restructured into a two-step
  junk-gate-then-location-pool pick, with a shared `weightedPick()`
  helper factored out.
