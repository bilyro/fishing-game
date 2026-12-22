## 1. Cost curves

- [x] 1.1 In `src/config.ts`, change `UPGRADE_COSTS` from
      `[120, 260, 540, 1100]` to `[250, 600, 1400, 3200]`.
- [x] 1.2 In `src/config.ts`, change `SKILL_COSTS` from
      `[300, 700, 1400]` to `[220, 420, 800, 1500, 2800]` (5 entries —
      `SKILL_MAX_LEVEL` updates automatically, it's derived as
      `SKILL_COSTS.length`).
- [x] 1.3 In `src/config.ts`, change `CONFIG.REEF_COST` from 180 to
      350, and `CONFIG.CHANNEL_COST` from 400 to 900.

## 2. New per-level constants

- [x] 2.1 In `src/config.ts`, add `export const TROPHY_PCT_PER_LEVEL = 0.072;`
      and `export const HAUL_PCT_PER_LEVEL = 0.09;`, placed alongside
      the existing `CHUM_RADIUS`/`GRIP_SECONDS`/`GRIP_RESET`/`HAUL_RAMP`
      per-skill tuning constants.
- [x] 2.2 In `src/config.ts`, add `export const GRIP_SAVES = [1, 1, 2, 2, 3];`
      (indexed by `level - 1`) in the same place.
- [x] 2.3 In `src/config.ts`, change `CHUM_EVERY` from `[13, 9, 6]` to
      `[15, 12, 9, 7, 6]`.

## 3. Skill detail text (config.ts)

- [x] 3.1 Trophy Sense's `detail`: change
      `"+" + Math.round(lv * 12) + "% toward its top weight"` to use
      `TROPHY_PCT_PER_LEVEL` (e.g.
      `"+" + Math.round(lv * TROPHY_PCT_PER_LEVEL * 100) + "% toward its top weight"`).
- [x] 3.2 Power Haul's `detail`: change
      `"up to +" + Math.round(lv * 15) + "% reel speed"` to use
      `HAUL_PCT_PER_LEVEL` the same way.
- [x] 3.3 Iron Grip's `detail`: change
      `lv + " save" + (lv > 1 ? "s" : "")` to look up
      `GRIP_SAVES[lv - 1]` first and pluralize off *that* number, not
      off `lv` directly.
- [x] 3.4 Chum Slick's `detail` already reads `CHUM_EVERY[lv - 1]` —
      confirm no change needed there beyond the array itself (task 2.3).

## 4. Skill mechanics (update.ts, gear.ts)

- [x] 4.1 In `src/update.ts`, change `applyTrophySense()`'s
      `0.12 * lv` to `TROPHY_PCT_PER_LEVEL * lv` (import
      `TROPHY_PCT_PER_LEVEL` from `./config`).
- [x] 4.2 In `src/gear.ts`, change `haulBonus()`'s `0.15 * lv` to
      `HAUL_PCT_PER_LEVEL * lv` (import `HAUL_PCT_PER_LEVEL` from
      `./config`).
- [x] 4.3 In `src/update.ts`, change both direct
      `skillLevel("grip")`-as-save-count reads —
      `e.saves = skillLevel("grip")` and
      `state.effects.saves = skillLevel("grip")` — to
      `GRIP_SAVES[skillLevel("grip") - 1] ?? 0` (import `GRIP_SAVES`
      from `./config`). Double-check there isn't a third read site
      before calling this done — search the file for every
      `skillLevel("grip")` occurrence.

## 5. Verification

- [x] 5.1 `npm run build` passes clean (tsc + esbuild).
- [x] 5.2 In-browser: open the shop, confirm gear cards show the new
      (higher) costs at each level as you buy up, and location cards
      show 350/900.
- [x] 5.3 In-browser: buy Iron Grip up through all 5 levels one at a
      time, confirming the tooltip's save count reads 1, 1, 2, 2, 3 at
      each level (not 1, 2, 3, 4, 5) — this is the one mechanic change,
      verify it directly rather than trusting the code.
- [x] 5.4 In-browser: with Iron Grip at max level, play a round and
      confirm the line actually gets saved at most 3 times (not 5) —
      confirms the display fix and the actual gameplay mechanic agree,
      not just the tooltip.
- [x] 5.5 In-browser: confirm Trophy Sense and Power Haul's tooltip
      percentages match `7.2%`/`9%` per level (e.g. level 2 reads
      "+14%"/"+18%"), and confirm the skill-card level-pip row (now 5
      dots instead of 3) still fits inside the card with no overflow.
