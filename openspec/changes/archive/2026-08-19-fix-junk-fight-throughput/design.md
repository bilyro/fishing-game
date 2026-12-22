## Context

Once a fish is hooked, `r.progress += CONFIG.PROGRESS_RATE * r.pull *
haulBonus(r) * dt` while the marker tracks the zone (`update.ts`'s
`"reeling"` phase) — `pull` directly and roughly linearly sets how
fast a fight completes. Junk (`boot`/`can`) has a fixed `pull: 2.20`,
far above any real species anywhere. Measured rarity-weighted average
real `pull` per location:

| Location | Weighted-avg real `pull` | Ratio to junk (2.20) |
|---|---|---|
| Dock | 1.63 | 0.74 |
| Reef | 0.95 | 0.43 |
| Channel | 0.75 | 0.34 |

Dock's own ratio (0.74) is not 1.0 — junk is meaningfully faster than
the Dock average too — but Dock's catch-level junk share has measured
close to the ~10% spawn target throughout this whole investigation. So
Dock's gap is not the thing to eliminate; it's the *reference point*.
Reef and Channel's ratios are 0.43 and 0.34 — roughly half and a third
of Dock's — which lines up with why their catch-share problems are so
much worse: junk's throughput advantage over the local roster is
correspondingly larger there.

## Goals

- Junk's *catch-log share* moves closer to its intended ~10% at Reef
  and especially Channel, without changing Dock (empirically the one
  location that already works).
- Junk's actual fight (`pull`, `zoneWidth`) stays untouched — still
  fast and forgiving whenever it appears, matching its "wasted cast,
  not a fight" flavor. The lever is *how often it appears*, not *how
  it plays once it does*.
- Self-scaling from the roster, like `JUNK_BITE_POWER` — no manual
  per-location number to keep in sync if species stats change later.

## Non-Goals

- No change to `JUNK_CHANCE` (10%) as the base/reference value, and no
  change to `JUNK_BITE_POWER` (already fixed, separately, in
  `fix-junk-bite-rate`).
- No change to any real species' `pull`, `zoneWidth`, or any other
  fight stat.
- No attempt to also correct for `zoneWidth`'s contribution to
  throughput (a wider zone is more forgiving to track, which likely
  compounds the same effect for imperfect play). `pull` is the
  dominant, directly-quantifiable lever; `zoneWidth`'s contribution is
  real but harder to model cleanly and is accepted as residual noise,
  same as this chain has already accepted some residual gap at each
  step rather than chasing every last contributing factor.
- No claim that this fully closes the gap to exactly 10% — see
  Verification.

## Decisions

- **Junk's spawn chance becomes location-scaled, anchored to Dock's
  own (imperfect but empirically-fine) ratio**, not to an idealized
  ratio of 1:
  ```ts
  export const JUNK_SPAWN_CHANCE: Record<"dock" | "reef" | "channel", number> = (() => {
    const junkPull = SPECIES.find(s => s.junk)!.pull; // boot and can share the same pull
    const avgPull = (loc: "dock" | "reef" | "channel") => {
      const reals = SPECIES.filter(s => !s.junk && s.location === loc);
      let num = 0, den = 0;
      for (const s of reals) { num += s.rarity * s.pull; den += s.rarity; }
      return num / den;
    };
    const ratio = (loc: "dock" | "reef" | "channel") => avgPull(loc) / junkPull;
    const dockRatio = ratio("dock");
    const out = {} as Record<"dock" | "reef" | "channel", number>;
    for (const loc of ["dock", "reef", "channel"] as const) {
      out[loc] = CONFIG.JUNK_CHANCE * Math.min(1, ratio(loc) / dockRatio);
    }
    return out;
  })();
  ```
  By construction, `out.dock === CONFIG.JUNK_CHANCE` exactly (ratio
  divided by itself is 1) — Dock is untouched, not just "close."
  Starting computed values: Dock 10%, Reef ≈5.85%, Channel ≈4.64%.

- **`pickSpecies()`'s junk gate reads the per-location table instead
  of `CONFIG.JUNK_CHANCE` directly**:
  ```ts
  if (rng() < JUNK_SPAWN_CHANCE[state.location]) {
    return weightedPick(SPECIES.filter(s => s.junk));
  }
  ```
  `CONFIG.JUNK_CHANCE` stays exactly as it is (10%, unchanged) — it's
  now consumed only inside `JUNK_SPAWN_CHANCE`'s computation, as the
  Dock-calibrated reference value, rather than being read directly at
  every location.

- **`Math.min(1, ...)` cap** guards against a hypothetical future
  location whose real average `pull` exceeds junk's own — without it,
  such a location's ratio could exceed Dock's and push junk's spawn
  chance above the 10% base, which should never happen; junk's spawn
  chance should only ever be held at or below the reference value.

## Verification (empirical, required — same discipline as the last two fixes in this chain)

1. Implement as above.
2. Re-run the bot-harness playtest (same rig used for the prior two
   fixes) across several Channel rounds and measure catch-level junk
   share against the ~20–30% baseline measured after `fix-junk-bite-rate`.
3. **Target: meaningfully closer to ~10%**, not necessarily exact — a
   rough back-of-envelope predicts ~14% at Channel (scaling the
   observed 3–3.9x throughput multiplier by the ~0.46x spawn-chance
   reduction), but that estimate itself carries real uncertainty
   (small-sample noise dominated the last fix's fine-tuning), so
   measure rather than trust the arithmetic.
4. Spot-check Dock (should be bit-for-bit unchanged — confirm
   `JUNK_SPAWN_CHANCE.dock === CONFIG.JUNK_CHANCE` directly, not just
   via playtest sampling) and Reef.
5. If Channel is still far off after this, that's a signal `zoneWidth`
   (the acknowledged non-goal above) is a bigger contributor than
   assumed — report that finding rather than silently over-tuning
   `pull`'s correction to compensate for a different stat.

## Risks / Trade-offs

- **Anchoring to Dock's ratio (not 1.0) is a judgment call** — it
  treats Dock's existing feel as "correct by definition" because it's
  the one measured-good data point, not because 0.74 is a principled
  target ratio. If Dock's own junk feel is later found to be slightly
  off too, this fix's calibration would need revisiting.
- **This is the third fix in a chain for the same underlying
  complaint** ("Channel is mostly junk"). Diminishing-but-real returns
  each time — worth stating plainly in the report rather than implying
  this is certain to be the final word.
