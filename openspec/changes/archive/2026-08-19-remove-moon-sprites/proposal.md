## Why

The two moon sprites added in `add-moon-phases-night-sky` (full + crescent) don't look right to the user. Rather than iterate on the current art, the user will generate new source images themselves and have them processed in later. Until then, the game should fall back to its pre-change night appearance (the flat circle), not ship art nobody's happy with.

## What Changes

- Delete the current moon sprite files — both the processed PNGs (`assets/sky/moon-full.png`, `assets/sky/moon-crescent.png`) and their raw `.jpeg` sources (they're the ones that produced the disliked look, so there's no reason to keep them around as reprocessing material).
- No code changes. `drawSky()`'s moon-sprite block already gates on `moonSpriteReady(moonSprite)` (`img.complete && img.naturalWidth > 0`), which is false for a missing/404 image — so with the files gone, the night sky automatically falls back to the flat circle fill that was there before `add-moon-phases-night-sky`, with zero code edits needed.
- All the moon-phase *code* (`MOON_SPRITES`, `moonSpriteReady`, `activeMoonPhase()`, the `drawSky()` block) stays exactly as-is, so dropping in new PNGs at the same two filenames later is all that's needed to bring the feature back — no rewiring.
- Star-sparkle work from the same prior change is untouched — this is scoped to the moon sprites only, the user didn't mention stars.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — asset removal only, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `assets/sky/`: 4 files deleted (`moon-full.png`, `moon-crescent.png`, `moon-full.jpeg`, `moon-crescent.jpeg`).
- No `.ts` changes.
- Net visible effect: night sky reverts to the flat circle (no pixel-art moon) until new sprites are supplied.
