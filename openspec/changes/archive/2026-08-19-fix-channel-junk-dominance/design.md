## Context

`pickSpecies()` (`src/spawn.ts`) currently does one weighted pick across
a single pool: `SPECIES.filter(s => s.junk || s.location === state.location)`,
weighting each entry by `rarity × bait.tierMult × season × dayNightMult`.
Junk (`boot` rarity 8, `can` rarity 9, both tier `"Easy"`) rides along in
that same pool. Real species' rarity ranges vary hugely by location band
(Dock 8–26, Reef 2.5–9, Channel 0.8–4 — see `add-location-tiers`'s
design table), so a fixed junk rarity that was implicitly tuned against
Dock's scale becomes disproportionately dominant the smaller a
location's real rarities get. There's a working precedent for a
decoupled flat-probability roll already in this codebase: golden
catches (`CONFIG.GOLDEN_CHANCE`) are decided as a separate check in
`spawnFish()`, entirely independent of which species `pickSpecies()`
picked.

## Goals

- Junk's share of catches is uniform across all three locations
  (~10%, matching Dock's current measured rate), regardless of how
  rare that location's real roster is.
- No location-specific tuning needed to keep it that way — the fix
  should not require re-balancing junk again the next time a
  location's species rarities change.

## Non-Goals

- No change to which junk item (`boot` vs. `can`) is more likely
  relative to each other — that stays weighted by their own rarity
  (8 vs. 9), just decided within a junk-only sub-pool now.
- No change to `CONFIG.GOLDEN_CHANCE`/golden-catch logic — untouched,
  still decided after `pickSpecies()` returns, still skipped for junk.
- Junk's flat chance is intentionally NOT nudged by season, day/night,
  or Tackle Box bait — today it accidentally inherited all of those
  through sharing tier `"Easy"` with real Easy fish (e.g. "Blood &
  Bone" bait, tuned to push toward Tough+ fish, incidentally also
  suppressed junk since it shares Easy tier). Decoupling junk removes
  this accidental coupling entirely, which is a deliberate part of the
  fix, not just a side effect: junk should read as a constant
  background "wasted cast" risk, not something a location or bait
  choice happens to shift.
- No change to Dock's *feel* — 10% is chosen to land close to Dock's
  current measured ~10.6%, so the location that's been playtested the
  longest barely changes.

## Decisions

- **`CONFIG.JUNK_CHANCE = 0.10`**, a new top-level constant next to
  `GOLDEN_CHANCE`/`GOLDEN_MULT` in `config.ts`.

- **`pickSpecies()` becomes a two-step pick**:
  ```ts
  function weightedPick<T extends { rarity: number }>(pool: T[]): T {
    let total = 0;
    for (const s of pool) total += s.rarity;
    let roll = rng() * total;
    for (const s of pool) { roll -= s.rarity; if (roll <= 0) return s; }
    return pool[0]!;
  }

  export function pickSpecies() {
    if (rng() < CONFIG.JUNK_CHANCE) {
      return weightedPick(SPECIES.filter(s => s.junk));
    }
    const pool = SPECIES.filter(s => !s.junk && s.location === state.location);
    const bait = currentBait();
    const season = SEASON_TIER_MULT[currentSeason().name];
    const dayNightMult = DAY_NIGHT_TIER_MULT[isNight() ? "night" : "day"];
    // weightedPick() takes a flat `rarity`; the tier/bait/season/day-night
    // multipliers need folding into each entry's effective rarity first —
    // map to plain objects carrying a pre-multiplied `rarity` before handing
    // off to the shared helper, rather than threading four extra multiplier
    // arguments through it.
    const weighted = pool.map(s => ({
      s, rarity: s.rarity * (bait.tierMult[s.tier] ?? 1) * (season[s.tier] ?? 1) * (dayNightMult[s.tier] ?? 1)
    }));
    return weightedPick(weighted).s;
  }
  ```
  (Exact implementation detail — e.g. whether `weightedPick` takes a
  parallel `weights` array instead of requiring a `rarity` field on
  each element — is an implementation choice; the shape above is a
  starting point, not a contract. What matters: one flat `JUNK_CHANCE`
  gate before any location/tier weighting happens, and no double-count
  of junk in the location pool.)

- **Junk's own `location` tag stays as-is** (`"dock"`, arbitrary) since
  the type still requires one, but it's now provably never read for
  junk — the junk branch never checks `s.location`.

## Risks / Trade-offs

- **10% is a judgment call**, chosen to match Dock's current measured
  rate rather than derived from any stated design target (no comment
  in the codebase states an intended junk rate). Easy to retune later
  since it's one constant controlling every location uniformly.
- **Reef's junk rate drops slightly** (measured ~17% in the one bot
  round played, though that was a 12-catch sample) toward the new flat
  10% — a minor, expected side effect of fixing the uniform-rate goal,
  not a separate bug.
