## Why

`remove-moon-sprites` pulled the disliked two-phase moon art but deliberately left all the phase-alternation code in place so new art could drop straight in. The user has now supplied one new moon image (`assets/sky/moon-crescent.jpeg` — despite the filename, it's actually a full round moon, not a crescent) and wants only a single moon this time, not two alternating phases. This is a scope simplification back to the originally-recommended design (mirroring the sun sprite exactly — one sprite, one fade), not a new feature.

## What Changes

- One new pixel-art moon sprite, processed from the already-supplied source image, replacing the two-phase art.
- `drawSky()`'s night-half block goes back to drawing a single fixed sprite (same fade/size treatment as the sun), instead of picking between two via `activeMoonPhase()`.
- The two-phase machinery added in `add-moon-phases-night-sky` — `MOON_SPRITES` map, `activeMoonPhase()` — is removed as dead complexity now that there's only one phase to show. `moonSpriteReady()` stays (same non-blocking-load check every sprite in this codebase uses).
- Star-sparkle work is untouched — not in scope, not mentioned by the user.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual asset change, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/assets.ts`: `MOON_SPRITES` (`{full, crescent}`) replaced with a single `MOON_SPRITE`, mirroring `SUN_SPRITE` exactly.
- `src/render-scene.ts`: `activeMoonPhase()` removed; `drawSky()`'s moon block simplified to reference the single sprite directly, same `nightAlpha` fade/`MOON_SPRITE_SIZE` sizing as before.
- `assets/sky/`: the supplied `moon-crescent.jpeg` is processed into a single `moon.png` (renamed — the source's filename doesn't match its actual content, a plain round moon, so carrying the misleading "crescent" name forward would be worse than a clean rename).
- No changes to `state.ts`, `config.ts`'s day/night constants, or save data.
