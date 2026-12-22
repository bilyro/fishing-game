## 1. Config

- [x] 1.1 In `src/config.ts`, add `export const JUNK_BITE_MARGIN = 0.05;`
      near `GOLDEN_CHANCE`/`JUNK_CHANCE`.
- [x] 1.2 In `src/config.ts`, add
      `export const JUNK_BITE_POWER: Record<"dock" | "reef" | "channel", number>`,
      computed once right after the `SPECIES` array literal per
      design.md — for each location, the max `bitePower` among that
      location's non-junk species, plus `JUNK_BITE_MARGIN`, capped at
      0.98.
- [x] 1.3 Add a short comment on `boot`/`can`'s `bitePower:0.98` field
      in the `SPECIES` array noting it's superseded by
      `JUNK_BITE_POWER` at the one place that reads it for the actual
      bite roll (`updateFish()`, `update.ts`).

## 2. Bite-roll read site

- [x] 2.1 In `src/update.ts`'s `updateFish()`, change the bite-roll
      read from `gear.bitePower(realSpecies.bitePower)` to substitute
      `JUNK_BITE_POWER[state.location]` when `realSpecies.junk` is
      true, per design.md. Import `JUNK_BITE_POWER` from `./config`.

## 3. Build

- [x] 3.1 `npm run build` passes clean (tsc + esbuild).

## 4. Empirical verification (bot-harness playtest — required, not optional)

- [x] 4.1 Set up the bot-harness playtest rig again (temp debug hooks
      exposing `state`/`input`/`update`/`startRound`/`buyReef`/
      `buyChannel` on `window` in `boot.ts`, same shape as the prior
      two playtest sessions), from a fresh 0-coin save.
- [x] 4.2 Run several bot-driven Channel rounds and compute catch-level
      junk share. Compare against the 41.5% measured before this fix.
      If it's not meaningfully closer to the ~10% spawn-share target,
      increase `JUNK_BITE_MARGIN` and re-measure — repeat until it
      lands in a reasonable band, don't stop at "the code looks right."
- [x] 4.3 Spot-check a Dock round and confirm junk's catch share is
      unchanged from before this fix (Dock's `JUNK_BITE_POWER` should
      still compute to exactly 0.98).
- [x] 4.4 Spot-check a Reef round and note its resulting junk catch
      share (expected to also improve, not just Channel's).
- [x] 4.5 Remove all temp debug hooks from `boot.ts` afterward, verify
      via `grep -n "__state\|__render\|__debug\|__bench" src/*.ts`
      returning no matches, and rebuild clean.
- [x] 4.6 Record the final `JUNK_BITE_MARGIN` value used and the
      measured before/after junk catch-shares per location in the
      change's summary when reporting back.
