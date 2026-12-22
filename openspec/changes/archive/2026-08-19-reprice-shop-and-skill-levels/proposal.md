## Why

The user asked to raise shop prices across the board and give skills
("abilities") more levels to reach max, instead of the current 3 big
jumps. A research pass into the actual scoring/coin-earn math (points
per catch, per-round score → coins 1:1) grounded exactly how much
"more expensive" should mean per track, rather than picking arbitrary
numbers.

## What Changes

- **Gear** (`UPGRADES`, 6 items, 4 levels unchanged):
  `UPGRADE_COSTS` `[120, 260, 540, 1100]` → `[250, 600, 1400, 3200]`
  (~2.3–2.4x per step, ~2.7x total).
- **Skills** (`SKILLS`, 4 items — the "abilities"): level count
  **3 → 5**, `SKILL_COSTS` `[300, 700, 1400]` →
  `[220, 420, 800, 1500, 2800]`. Each skill's per-level effect formula
  is re-paced across 5 levels so the level-5 (max) effect lands close
  to today's level-3 (max) effect — more granular progression, not a
  stronger ceiling:
  - Trophy Sense: `+lv×12%` → `+lv×7.2%` (max still ≈36%).
  - Power Haul: `+lv×15%` → `+lv×9%` (max still ≈45%).
  - Chum Slick: `CHUM_EVERY = [13,9,6]` → `[15,12,9,7,6]` (max still 6s).
  - Iron Grip: **BREAKING mechanic change** — saves/round currently
    equal the skill level directly (`skillLevel("grip")` used as the
    save count in `src/update.ts`); at 5 levels that would mean 5
    saves/round, trivializing line-snap risk. Replaces the raw-level
    lookup with a new `GRIP_SAVES = [1,1,2,2,3]` step curve (max still
    3 saves), applied everywhere the save count is read, not just in
    the shop-card tooltip text.
- **Locations**: `REEF_COST` 180 → 350, `CHANNEL_COST` 400 → 900
  (~2x, proportional to the gear/skill increase).
- Two new named constants (`TROPHY_PCT_PER_LEVEL`, `HAUL_PCT_PER_LEVEL`)
  replace a hardcoded `0.12`/`0.15` magic number that today is
  duplicated between the shop tooltip text (`config.ts`) and the actual
  gameplay mechanic (`update.ts`/`gear.ts`) — since both call sites are
  being retuned anyway, centralizing them removes a place the two could
  silently drift apart in the future.

## Capabilities

skip_specs: true (gameplay-balance/data change, no new capability
surface — this project never tracks capability specs).

## Impact

- `src/config.ts`: `UPGRADE_COSTS`, `SKILL_COSTS`, `REEF_COST`,
  `CHANNEL_COST` values; new `GRIP_SAVES`, `TROPHY_PCT_PER_LEVEL`,
  `HAUL_PCT_PER_LEVEL` constants; `CHUM_EVERY` grows to 5 entries;
  every `SKILLS[].detail` formula updated to match.
- `src/update.ts`: Iron Grip's two `skillLevel("grip")`-as-save-count
  reads become `GRIP_SAVES[skillLevel("grip") - 1]`; Trophy Sense's
  `0.12 * lv` becomes `TROPHY_PCT_PER_LEVEL * lv`.
- `src/gear.ts`: Power Haul's `0.15 * lv` becomes
  `HAUL_PCT_PER_LEVEL * lv`.
- No change to `SKILL_MAX_LEVEL` itself (it's already derived as
  `SKILL_COSTS.length`, so growing the array to 5 entries updates it
  automatically) or to any UI layout code (the level-pip row in
  `render-panels.ts` already loops `0..SKILL_MAX_LEVEL`, so it renders
  5 pips with no code change — verified the wider row still fits the
  existing skill-card width).
