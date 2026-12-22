## Why

Abilities (skills) went from 3 levels to 5 (`reprice-shop-and-skill-levels`)
— more gradual pacing to max, and more expensive overall. The user
wants gear brought in line the same way: 4 levels → 5, and gear's
total cost raised to match the same ~2.4x increase abilities got, so
both halves of the shop follow the same shape.

## What Changes

- **Gear** (`UPGRADES`, 6 items: hook/line/reel/lure/nerve/bait):
  level count **4 → 5**. `UPGRADE_COSTS` `[250, 600, 1400, 3200]`
  (total 5450) → `[500, 950, 1800, 3400, 6500]` (total 13150, ~2.41x —
  matches abilities' own ~2.39x increase and growth-curve shape).
- Each gear stat's per-level effect is re-paced across 5 levels so the
  level-5 (max) effect lands at the same ceiling as today's level-4
  max — more granular progression, not a stronger cap, exactly the
  approach used for abilities:
  - Barbed Hook (zone width): `+lv×9%` → `+lv×7.2%` (max still +36%).
  - Braided Line (strain reduction): decay base `0.87^lv` → `0.8946^lv`
    (grip multiplier still ×0.573 at max level, displayed as the same
    "-43% strain" tooltip text as before — verified live).
  - Geared Reel (reel speed): `+lv×13%` → `+lv×10.4%` (max still +52%).
  - Glow Lure (attract range): `+lv×16%` → `+lv×12.8%` (max still +64%).
  - Glow Lure (strike-interest delay — the same upgrade affects two
    stats): decay base `0.90^lv` → `0.9192^lv` (max still ≈−34.4%).
  - Steady Hands (time to strike): `+lv×0.18s` → `+lv×0.144s` (max
    still +0.72s).
  - Live Bait (bite chance): `+lv×7%` → `+lv×5.6%` (max still +28pp).
- Like the abilities re-level, each formula is centralized into a
  named constant shared between the shop tooltip text (`config.ts`)
  and the actual mechanic (`gear.ts`) — today these are two separately
  hardcoded copies of the same magic number per stat (e.g. `9` in the
  tooltip, `0.09` in the mechanic), the same duplication risk already
  found and fixed for abilities.

## Capabilities

skip_specs: true (gameplay-balance/data change, no new capability
surface — this project never tracks capability specs).

## Impact

- `src/config.ts`: `UPGRADE_COSTS` (5 entries now); 7 new named
  per-level constants (one per gear stat, `LURE` splits into two);
  each `UPGRADES[].detail` formula updated to match.
- `src/gear.ts`: all 7 reads in the `gear` object switch from inline
  magic numbers to the new named constants.
- No change to `MAX_LEVEL` itself (already derived as
  `UPGRADE_COSTS.length`, updates automatically) or to any UI layout
  code (the level-pip row in `render-panels.ts` already loops
  `0..MAX_LEVEL` inside a 320px-wide gear card — comfortably fits 5
  pips with no code change, verified against the same pip-spacing math
  used when abilities' pip row grew to 5).
