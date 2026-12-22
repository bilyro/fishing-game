## Context

Coins are earned 1:1 with round score (`state.coins += state.earned`,
`src/update.ts`). A catch's points are
`round(kg × ptsPerKg × goldenMult × comboMult × cleanMult)`, and
`kg = min + (max−min) × rng()^1.7` (`WEIGHT_BIAS = 1.7`), which skews
rolls toward the light end — expected weight fraction ≈ 0.37 of a
species' range, not 0.5. A research pass (this change) computed
rarity-weighted expected points/catch per location band: **Dock ≈13,
Reef ≈58, Channel ≈210**, and — assuming ~7 catches/round at
`ROUND_SECONDS=90` and an average effective multiplier ≈1.8 (partial
combo build, occasional clean-catch/golden bonus) — **coins/round ≈164
(Dock), ≈731 (Reef), ≈2646 (Channel)**. These are estimates from the
scoring formula, not measured playtest telemetry — noted as a risk
below.

Skills already have a working "N levels, cost array, per-level effect
formula" shape (`SKILL_COSTS`/`SKILL_MAX_LEVEL` derived from its
`.length`, same pattern gear already uses via `UPGRADE_COSTS`/
`MAX_LEVEL`) — growing the level count is extending that existing
shape, not building a new one.

## Goals

- All three shop tracks (gear, skills, locations) cost roughly
  2–2.7x more than today, pegged against the estimated earn rates
  above so the increase reads as "a real goal," not arbitrary.
- Skills go from 3 to 5 levels, each skill's *maximum* effect staying
  close to today's level-3 max (more granular pacing, not a power
  creep) — except where a skill's mechanic can't extend linearly
  (Iron Grip).
- No skill's actual in-round mechanic is allowed to silently diverge
  from its shop-card tooltip text — every formula changed here is
  changed at its one source of truth, and any duplicated magic number
  is centralized into a named constant while it's already being
  touched.

## Non-Goals

- No change to gear's level count (stays 4) or to which stats gear
  affects.
- No change to how coins are earned (still 1:1 with round score) or to
  `CONFIG.CHALLENGE_REWARD`.
- No rebalancing of individual species' `ptsPerKg`/weight ranges — the
  location-tier repricing from `add-location-tiers` is untouched;
  this change only touches shop costs and skill-level pacing.
- No playtest-driven tuning pass — the earn-rate estimate is formula-
  derived, not measured. Flagged as a real gap, not silently assumed
  accurate (see Risks).

## Decisions

- **New cost arrays** (exact values, from the research pass):
  - `UPGRADE_COSTS = [250, 600, 1400, 3200]` (was `[120, 260, 540, 1100]`).
  - `SKILL_COSTS = [220, 420, 800, 1500, 2800]` (was `[300, 700, 1400]`,
    now 5 entries instead of 3 — `SKILL_MAX_LEVEL` updates automatically
    since it's `SKILL_COSTS.length`).
  - `REEF_COST = 350` (was 180), `CHANNEL_COST = 900` (was 400).

- **Per-skill level-5 formulas**, each chosen so the level-5 (max)
  effect is close to today's level-3 (max) effect:
  - **Trophy Sense**: replace the hardcoded `0.12` in both
    `SKILLS[].detail` (`config.ts`) and `applyTrophySense()`
    (`update.ts`, currently `0.12 * lv`) with a new exported constant
    `TROPHY_PCT_PER_LEVEL = 0.072` used in both places. Max effect:
    `5 × 7.2% = 36%`, same as today's `3 × 12% = 36%`.
  - **Power Haul**: replace the hardcoded `0.15` in both
    `SKILLS[].detail` (`config.ts`) and `haulBonus()` (`gear.ts`,
    currently `0.15 * lv`) with a new exported constant
    `HAUL_PCT_PER_LEVEL = 0.09`. Max effect: `5 × 9% = 45%`, same as
    today's `3 × 15% = 45%`.
  - **Chum Slick**: `CHUM_EVERY` grows from `[13, 9, 6]` to
    `[15, 12, 9, 7, 6]` — floor stays 6s at max level, level 1 eases
    from 13s to 15s since it's now rung 1 of 5 rather than 1 of 3.
    `CHUM_EVERY[lv - 1]` (already the pattern in both `config.ts`'s
    `detail` and `update.ts`'s two read sites) needs no other code
    change, just the longer array.
  - **Iron Grip — the one skill that can't extend linearly**. Today,
    `skillLevel("grip")` is used *directly* as the number of
    saves/round in **two places in `update.ts`**
    (`e.saves = skillLevel("grip")` at round start, and
    `state.effects.saves = skillLevel("grip")` right after a purchase)
    — this is a real gameplay mechanic, not just tooltip text. A naive
    `lv` at 5 levels means 5 saves in a 90s round (~1 every 18s),
    which would make line-snap risk nearly irrelevant — a real
    difficulty regression, not just a display inconsistency. New
    exported constant `GRIP_SAVES = [1, 1, 2, 2, 3]` (indexed by
    `level - 1`) replaces every direct `skillLevel("grip")`-as-count
    read: both spots in `update.ts`, and the `detail` text in
    `config.ts` (`lv + " save" + ...` → look up `GRIP_SAVES[lv-1]`
    first, pluralize off *that* number). Max stays 3 saves, same as
    today, just reached at level 5 instead of level 3.

- **New constants live in `config.ts`**, exported alongside
  `CHUM_RADIUS`/`GRIP_SECONDS`/`GRIP_RESET`/`HAUL_RAMP` (the existing
  per-skill tuning constants block), imported into `update.ts`/
  `gear.ts` wherever the old magic number was.

## Risks / Trade-offs

- **Earn-rate estimate is formula-derived, not measured** — the ~7
  catches/round and ~1.8 average multiplier are reasonable but
  unverified assumptions. If real play earns meaningfully more or less
  than this, the new costs could land too easy or too grindy. Not
  fixable without actual playtest data; flagged rather than hidden.
- **Channel's 900-coin unlock is ~0.34 Channel-rounds but ~5.5
  Dock-rounds** — by design (it's supposed to be a mid-game goal you
  grind toward from the Dock, then trivial to re-afford once you're
  actually fishing there), but worth confirming in play doesn't feel
  like a wall.
- **Iron Grip's mechanic change is the one place this touches actual
  difficulty, not just economy** — a returning player who remembers
  "level = saves" will need to relearn the new step curve. Mitigated
  by the tooltip always showing the true current save count (read from
  `GRIP_SAVES`, never `lv` directly) rather than silently disagreeing
  with it.
