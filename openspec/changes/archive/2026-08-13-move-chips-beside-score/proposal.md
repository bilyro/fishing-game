## Why

After the last change (`swap-hud-score-timer-sides`), SCORE/BEST/COMBO sit top-right (y:32-180) and the challenge chips sit lower-right (y:330), roughly the same x column but a different height. The player wants the chips moved up to sit immediately to the left of the score readout instead, so both form one row near the top-right corner.

## What Changes

- Challenge chips move from `y:330` up to `y:48` (level with the top of the SCORE/BEST/COMBO block) and from the right-edge-flush `x` they have today to a position that ends clear of the score column's left edge with a safety margin (score's width varies with digit count/hud scale), so the two never collide even at wide/large score values.
- No other change: chip size, stacking, done/not-done styling, and the reel panel's position (already resolved for the dock collision in the previous change) are untouched.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — HUD layout only; see `skip_specs: true`)

## Impact

- `src/render-hud.ts`: `CHAL_CHIP`'s `x`/`y` constants.
