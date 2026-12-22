## Context

The bite roll (`src/update.ts`'s `updateFish()`, the `mood === "interested"`
branch) is a **one-shot check**: once an interested fish gets within
`CONFIG.STRIKE_DISTANCE` and has held interest for
`gear.interestDelay()`, it rolls once against `gear.bitePower(species.bitePower)`.
Success → bites (phase `"biting"`). Failure → `mood` resets to `"roam"`
immediately, same frame — no retry without a fresh jig-and-approach
cycle. This is the only call site that reads `.bitePower` anywhere in
the codebase (verified via grep).

Measured real-species `bitePower` ranges by location (from `SPECIES`,
`config.ts`):

| Location | Real-species range | Ceiling |
|---|---|---|
| Dock | 0.70 – 0.95 | 0.95 (minnow) |
| Reef | 0.44 – 0.68 | 0.68 (stingray) |
| Channel | 0.22 – 0.55 | 0.55 (lantern_ghost) |

Junk (`boot`, `can`) is fixed at 0.98 everywhere. At Dock that's a
trivial +0.03 over the ceiling — junk reads as "about as easy as the
easiest real fish," which is the intended flavor. At Channel it's
+0.43 over the ceiling — nearly double the best real species' odds —
which is what actually drives the 41.5% measured catch-share despite a
correctly-flat 10% spawn share.

## Goals

- Junk stays "the easiest thing to catch" at every location (never
  below the local ceiling), but the *margin* above that ceiling is
  small and consistent across locations, not a fixed absolute number
  that happens to dwarf whatever a location's real roster tops out at.
- Dock's behavior is unchanged (it already isn't broken).
- The fix is self-scaling: if a location's real `bitePower` values get
  rebalanced later, junk's effective value adjusts automatically
  without a separate re-tuning pass — computed from the roster, not
  hand-picked per location.

## Non-Goals

- No change to any real species' `bitePower` — this fix is entirely
  junk-side, so none of the ~30 already-tuned real-species values need
  touching or re-balancing.
- No change to the one-shot bite-roll mechanic itself (no retry logic,
  no second-chance window) — a bigger, riskier change to every
  species' feel, not just junk's, and not needed if junk's own value
  is brought back in line.
- No change to `CONFIG.JUNK_CHANCE` (stays flat 10%, from the prior fix).

## Decisions

- **`JUNK_BITE_MARGIN = 0.05`** — junk's effective `bitePower` at a
  location = `min(0.98, thatLocation'sRealCeiling + JUNK_BITE_MARGIN)`.
  Starting estimate: Dock stays 0.98 (0.95+0.05 exceeds the cap, no
  change); Reef becomes ~0.73 (0.68+0.05); Channel becomes ~0.60
  (0.55+0.05). **This margin is a starting point, not a final answer**
  — see Verification below.

- **Computed once at module load**, same pattern already used for
  `points` (computed once right after the `SPECIES` array literal,
  `config.ts`):
  ```ts
  export const JUNK_BITE_MARGIN = 0.05;
  export const JUNK_BITE_POWER: Record<"dock" | "reef" | "channel", number> = (() => {
    const out = {} as Record<"dock" | "reef" | "channel", number>;
    for (const loc of ["dock", "reef", "channel"] as const) {
      const ceiling = Math.max(...SPECIES.filter(s => !s.junk && s.location === loc).map(s => s.bitePower));
      out[loc] = Math.min(0.98, ceiling + JUNK_BITE_MARGIN);
    }
    return out;
  })();
  ```

- **One call-site change**, `updateFish()` in `update.ts`:
  ```ts
  const realSpecies = s as Species;
  const bp = realSpecies.junk ? JUNK_BITE_POWER[state.location] : realSpecies.bitePower;
  if (rng() < gear.bitePower(bp)) { ... }
  ```
  `gear.bitePower()`'s existing wrapper (bait-level bonus, night/storm
  bonus, 0.98 cap) still applies on top — junk keeps benefiting from
  Live Bait/night/storm exactly as it does today, just starting from a
  location-scaled base instead of a flat one.

- **`boot`/`can`'s own `bitePower:0.98` field in `SPECIES` stays**
  (the type still requires the field, and it's a reasonable "what it
  would read as at Dock" reference value) but gets a short comment
  noting it's superseded by `JUNK_BITE_POWER` at the one place that
  reads it for the actual bite roll — so a future reader isn't misled
  into thinking editing this field changes junk's real-world bite odds.

## Verification (empirical, not just by construction)

Unlike the spawn-rate fix, this one **cannot be verified by sampling
`pickSpecies()`** — the bug lives in the bite-roll/encounter dynamics,
which only show up across a simulated round (approach time,
interest-delay, re-jig cycles). Verification must reuse the bot-harness
playtest methodology from the earlier session (drive `update()`
directly, bypassing the paused `requestAnimationFrame` in the
automation browser):

1. Implement the starting `JUNK_BITE_MARGIN = 0.05`.
2. Re-run several bot-driven Channel rounds (same harness as the
   original bug-finding playtest) and measure catch-level junk share.
3. **Target: Channel's catch-level junk share lands meaningfully closer
   to its ~10% spawn share** — not necessarily exactly 10% (the bot's
   aggressive, zero-latency play and small per-round sample sizes both
   add noise), but nowhere near the 41.5% measured before this fix. If
   it's still far off, increase `JUNK_BITE_MARGIN` (or, if that alone
   isn't enough, revisit whether a single flat margin across all three
   locations is the right shape) and re-measure — don't stop at "the
   code looks right," stop at "the measured catch share looks right."
4. Spot-check Dock and Reef the same way to confirm neither regressed
   (Dock especially — it should be bit-for-bit unchanged).

## Risks / Trade-offs

- **0.05 is a judgment call, not a derived number** — chosen to keep
  junk clearly still "the easiest" without a huge gap. The empirical
  verification step exists specifically because this is hard to
  predict analytically (it depends on approach timing, jig-spook
  chance on re-encounters, and how many fish are competing for the
  bot's/player's attention at once) — expect to iterate at least once.
- **Reef's feel shifts too** (ceiling+margin ≈0.73 vs. today's 0.98),
  not just Channel's — proportionate and intentional, but worth
  calling out since the original bug report focused on Channel.
