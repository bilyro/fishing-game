## Why

`fix-channel-junk-dominance` fixed junk's *spawn* rate (now a flat 10%
everywhere), but a bot-driven playtest afterward found Channel's
*catch log* is still ~41.5% junk — down from ~55%, but nowhere near
10%. The remaining cause is a different mechanism entirely: junk
(`boot`/`can`) has a fixed `bitePower` of 0.98 (near-certain to bite
once approached), while Channel's real species range only 0.22–0.55
(Reef: 0.44–0.68; Dock: 0.70–0.98). The bite roll is a one-shot check —
fail it and the fish "shies off" back to roaming, requiring a whole
fresh jig-and-approach cycle to try again. So even at a correctly flat
10% spawn rate, junk converts nearly every encounter into a landed
catch while most real Channel-tier encounters don't convert at all —
skewing the actual catch log toward junk regardless of what's in the
water.

## What Changes

- Junk's effective `bitePower` becomes **location-scaled** instead of
  a flat 0.98: computed once as *the current location's toughest real
  species' `bitePower` + a small margin, capped at 0.98*. This keeps
  junk "the easiest thing to catch here" at every location (preserving
  its "comes up almost instantly" flavor) without a fixed value that
  was implicitly tuned against Dock's roster standing out as an
  overwhelming, structural advantage against Reef's or Channel's much
  warier fish.
- Dock is unaffected: its real-species ceiling (0.95) plus the margin
  already exceeds the 0.98 cap, so junk's effective value there stays
  exactly 0.98 — no behavior change at the most-playtested location.
- The exact margin is a starting estimate, not a final number — this
  change includes re-running the same bot-harness playtest used to
  find the bug, to measure the resulting catch-level junk share and
  confirm (or adjust) the margin empirically, the same way
  `fix-channel-junk-dominance`'s spawn-rate fix was verified by
  sampling rather than by trusting the diff.

## Capabilities

skip_specs: true (bite-mechanic tuning fix, no new capability surface
— this project never tracks capability specs).

## Impact

- `src/config.ts`: new `JUNK_BITE_MARGIN` constant; new
  `JUNK_BITE_POWER: Record<"dock"|"reef"|"channel", number>` computed
  once from `SPECIES` right after the array literal (same "derive once
  at module load" pattern already used for `points`).
- `src/types.ts`: no new `Config` field needed — `JUNK_BITE_POWER`
  isn't part of `CONFIG`, it's its own standalone export (a per-
  location table, not a single tunable number).
- `src/update.ts`: the one call site that reads `.bitePower` for the
  bite roll (`updateFish()`) substitutes `JUNK_BITE_POWER[state.location]`
  for junk species instead of reading their static config field.
- `src/config.ts`: comment added to `boot`/`can`'s `bitePower:0.98`
  field noting it's superseded by `JUNK_BITE_POWER` at the one place
  that matters, so a future reader isn't misled by a value that's no
  longer actually read for bite rolls.
