## 1. Config

- [x] 1.1 In `src/config.ts`, add `JUNK_SPAWN_CHANCE: Record<"dock" | "reef" | "channel", number>`
      per design.md, computed once right after `SPECIES` (alongside
      `JUNK_BITE_POWER`) — Dock-anchored `pull`-ratio scaling of
      `CONFIG.JUNK_CHANCE`, capped at the base value.
- [x] 1.2 Confirm `CONFIG.JUNK_CHANCE` itself is unchanged (still 10%)
      — it's consumed only inside the new computation now, not read
      directly at every location anymore.

## 2. Spawn gate

- [x] 2.1 In `src/spawn.ts`'s `pickSpecies()`, change the junk gate
      from `rng() < CONFIG.JUNK_CHANCE` to
      `rng() < JUNK_SPAWN_CHANCE[state.location]`. Update the
      function's doc comment (currently says junk uses "a flat
      CONFIG.JUNK_CHANCE... independent of state.location") since that
      description is no longer accurate — junk's spawn chance is now
      location-scaled, just still independent of season/day-night/bait.

## 3. Build

- [x] 3.1 `npm run build` passes clean (tsc + esbuild).
- [x] 3.2 Standalone script: print `JUNK_SPAWN_CHANCE` for all three
      locations and confirm `dock === CONFIG.JUNK_CHANCE` exactly
      (not just close), matching design.md's "unaffected by
      construction" claim.

## 4. Empirical verification (bot-harness playtest — required)

- [x] 4.1 Set up the bot-harness playtest rig again (temp debug hooks
      on `boot.ts`, same shape as the prior two playtest sessions),
      from a fresh 0-coin save.
- [x] 4.2 Run several bot-driven Channel rounds and compute catch-level
      junk share. Compare against the ~20–30% baseline measured after
      `fix-junk-bite-rate`. Confirm it's meaningfully closer to ~10%;
      note the actual measured number honestly even if it doesn't hit
      the back-of-envelope ~14% estimate.
- [x] 4.3 Spot-check a Dock round and confirm junk's catch share is
      unchanged from before this fix.
- [x] 4.4 Spot-check a Reef round and note its resulting junk catch
      share.
- [x] 4.5 If Channel is still far from ~10% after this fix, do not
      silently over-tune `JUNK_SPAWN_CHANCE`'s formula to compensate —
      report that `zoneWidth` (or another untouched factor) likely
      accounts for the remainder, per design.md's stated non-goal.
- [x] 4.6 Remove all temp debug hooks from `boot.ts` afterward, verify
      via `grep -n "__state\|__render\|__debug\|__bench" src/*.ts`
      returning no matches, and rebuild clean.
- [x] 4.7 Record the measured before/after junk catch-shares per
      location when reporting back.
