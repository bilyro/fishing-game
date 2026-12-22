## 1. Config

- [x] 1.1 In `src/config.ts`, add `JUNK_CHANCE: 0.10,` to the `CONFIG`
      object, next to
      `GOLDEN_CHANCE`/`GOLDEN_MULT`, with a comment explaining it's the
      flat, location-independent chance any cast is junk (fixes
      fix-channel-junk-dominance — junk used to ride the same
      rarity-weighted pool as real species, which broke down once a
      location's real rarities got much lower than junk's fixed one).
- [x] 1.2 In `src/types.ts`'s `Config` interface, add
      `JUNK_CHANCE: number;` next to `GOLDEN_CHANCE`/`GOLDEN_MULT`.

## 2. Spawn logic

- [x] 2.1 In `src/spawn.ts`, add a local `weightedPick()` helper per
      design.md, and restructure `pickSpecies()` into the two-step
      junk-gate-then-location-pool pick. Update the function's doc
      comment to describe the new two-step shape (currently describes
      a single combined pool with junk exempted from the location
      filter — that description becomes wrong once junk is a separate
      gate, not a filter exemption).
- [x] 2.2 Confirm the real-species branch excludes junk explicitly
      (`!s.junk && s.location === state.location`) so junk is never
      double-counted (once via the new flat gate, once via the
      location pool if `state.location === "dock"`, since junk's own
      `location` tag is `"dock"`).

## 3. Verification

- [x] 3.1 `npm run build` passes clean (tsc + esbuild).
- [x] 3.2 Standalone script: sample `pickSpecies()` 20,000 times at
      each of Dock/Reef/Channel (both a daytime and nighttime
      `state.time`) and confirm junk's share lands close to 10% at
      every location — the whole point of the fix, so verify it
      directly rather than trusting the code.
- [x] 3.3 Standalone script: confirm bait/season/day-night no longer
      shift junk's rate — e.g. sample with each of the 4 `BAITS`
      loaded via `state.baitId` and confirm junk stays ~10% regardless
      of which bait is active (previously "Blood & Bone" would have
      suppressed it, "Fry Flakes" boosted it, since both shared Easy
      tier with junk).
- [x] 3.4 Confirm real-species relative odds within a location are
      unaffected by the refactor — spot-check that the ratio between
      two real species' pick counts at a given location matches their
      `rarity × tierMult` ratio, same as before this change.
