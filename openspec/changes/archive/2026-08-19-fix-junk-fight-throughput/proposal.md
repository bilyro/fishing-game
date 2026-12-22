## Why

`fix-junk-bite-rate` closed most of the gap on *whether* junk converts
an encounter into a catch, but a bot-driven playtest afterward found
Channel's catch-level junk share still sits around 20–30% (down from
41.5–58%, but still 2–3x the ~10% spawn-rate target). The residual
cause is a third, distinct mechanism found while investigating that
fix: junk's fight stats (`pull: 2.20`, `zoneWidth: 0.48`) let it finish
a reel dramatically faster than real species once hooked — so even at
now-matched bite odds, junk completes more full spawn→catch cycles per
minute than a slow, hard-fighting Channel-tier fish, skewing the catch
log toward junk again through sheer throughput rather than through
spawn weight or bite odds.

Measured (rarity-weighted average `pull` per location, vs. junk's
fixed 2.20): Dock 1.63 (ratio to junk 0.74), Reef 0.95 (ratio 0.43),
Channel 0.75 (ratio 0.34). Dock's catch-share was never actually
broken despite its own real/junk pull gap — which is the key
calibration signal: the fix should treat Dock's ratio as the accepted
baseline and scale other locations' junk *spawn* chance down relative
to Dock, not relative to some idealized "no gap at all."

## What Changes

- Junk's *spawn* chance (not its bite chance, already fixed) becomes
  location-scaled: `JUNK_SPAWN_CHANCE[loc] = CONFIG.JUNK_CHANCE ×
  min(1, pullRatio[loc] / pullRatio["dock"])`, where `pullRatio[loc]`
  is that location's rarity-weighted average real `pull` divided by
  junk's own `pull`. Locations where real fish fight much slower than
  junk (Reef, Channel) get a proportionally smaller junk spawn chance,
  compensating for junk's higher catch throughput once it does appear.
  Dock is unaffected by construction (its own ratio divided by itself
  is exactly 1).
- This does **not** touch junk's actual fight feel (`pull`,
  `zoneWidth` stay as-is — junk still reels in near-instantly whenever
  it appears, preserving "the punishment is the wasted cast, not the
  fight"). It only appears somewhat less often at locations where that
  fast fight would otherwise let it dominate the catch log.
- Like the previous two fixes in this chain, the exact numbers are a
  starting estimate to be confirmed (or iterated) via the same
  bot-harness playtest methodology, not trusted from the formula alone.

## Capabilities

skip_specs: true (spawn-weighting tuning fix, no new capability
surface — this project never tracks capability specs).

## Impact

- `src/config.ts`: new `JUNK_SPAWN_CHANCE: Record<"dock"|"reef"|"channel", number>`,
  computed once from `SPECIES` right after the array literal (same
  pattern as `JUNK_BITE_POWER`).
- `src/spawn.ts`: `pickSpecies()`'s junk gate
  (`if (rng() < CONFIG.JUNK_CHANCE)`) becomes
  `if (rng() < JUNK_SPAWN_CHANCE[state.location])`. `CONFIG.JUNK_CHANCE`
  itself is unchanged (10%) — it's now the Dock-calibrated reference
  value the per-location table scales from, not a value read directly
  at every location anymore.
