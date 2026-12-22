## 1. Cost curve

- [x] 1.1 In `src/config.ts`, change `UPGRADE_COSTS` from
      `[250, 600, 1400, 3200]` to `[500, 950, 1800, 3400, 6500]` (5
      entries — `MAX_LEVEL` updates automatically, it's derived as
      `UPGRADE_COSTS.length`).

## 2. New per-level constants

- [x] 2.1 In `src/config.ts`, add 7 new exported constants near
      `UPGRADE_COSTS`, per design.md's table:
      `HOOK_PCT_PER_LEVEL = 0.072`,
      `LINE_GRIP_DECAY_PER_LEVEL = 0.8946`,
      `REEL_PCT_PER_LEVEL = 0.104`,
      `LURE_RADIUS_PCT_PER_LEVEL = 0.128`,
      `LURE_DELAY_DECAY_PER_LEVEL = 0.9192`,
      `NERVE_SEC_PER_LEVEL = 0.144`,
      `BAIT_PCT_PER_LEVEL = 0.056`.

## 3. Shop tooltip text (config.ts)

- [x] 3.1 Barbed Hook's `detail`: `"+" + (lv * 9) + "% target zone"` →
      use `HOOK_PCT_PER_LEVEL` (`Math.round(lv * HOOK_PCT_PER_LEVEL * 100)`).
- [x] 3.2 Braided Line's `detail`: `Math.pow(0.87, lv)` →
      `Math.pow(LINE_GRIP_DECAY_PER_LEVEL, lv)`.
- [x] 3.3 Geared Reel's `detail`: `(lv * 13)` → use `REEL_PCT_PER_LEVEL`
      (`Math.round(lv * REEL_PCT_PER_LEVEL * 100)`).
- [x] 3.4 Glow Lure's `detail`: `(lv * 16)` → use
      `LURE_RADIUS_PCT_PER_LEVEL` (`Math.round(lv * LURE_RADIUS_PCT_PER_LEVEL * 100)`).
      (Glow Lure's `detail` only surfaces the attract-range stat today
      — the interest-delay stat has no separate tooltip line; leave
      that as-is, just repoint the mechanic per task 4.2.)
- [x] 3.5 Steady Hands' `detail`: `(lv * 0.18).toFixed(2)` → use
      `NERVE_SEC_PER_LEVEL` (`(lv * NERVE_SEC_PER_LEVEL).toFixed(2)`).
- [x] 3.6 Live Bait's `detail`: `(lv * 7)` → use `BAIT_PCT_PER_LEVEL`
      (`Math.round(lv * BAIT_PCT_PER_LEVEL * 100)`).

## 4. Gear mechanics (gear.ts)

- [x] 4.1 Import all 7 new constants from `./config` in `gear.ts`.
- [x] 4.2 Replace each inline magic number in the `gear` object with
      its named constant: `zoneWidth` (0.09→`HOOK_PCT_PER_LEVEL`),
      `grip` (0.87→`LINE_GRIP_DECAY_PER_LEVEL`), `pull`
      (0.13→`REEL_PCT_PER_LEVEL`), `biteRadius`
      (0.16→`LURE_RADIUS_PCT_PER_LEVEL`), `interestDelay`
      (0.90→`LURE_DELAY_DECAY_PER_LEVEL`), `reactWindow`
      (0.18→`NERVE_SEC_PER_LEVEL`), `bitePower`
      (0.07→`BAIT_PCT_PER_LEVEL`).

## 5. Verification

- [x] 5.1 `npm run build` passes clean (tsc + esbuild).
- [x] 5.2 Standalone script: compute each stat's value at level 5 with
      the new constants and confirm it matches the old level-4 value
      (within rounding) for all 7 — zone width +36%, grip ×0.5729,
      pull +52%, bite radius +64%, interest delay ×0.6561, react
      window +0.72s, bite chance +28pp.
- [x] 5.3 In-browser: open the shop, confirm all 6 gear cards show 5
      level pips (not 4) and the new costs (500/950/1800/3400/6500) at
      each step, with no layout overflow.
- [x] 5.4 In-browser: buy one gear item through all 5 levels, checking
      the tooltip text updates correctly and sensibly at each level
      (spot-check at least Braided Line and Glow Lure, the two with
      multiplicative decay formulas, since those are the least
      eyeball-obvious to get right).
