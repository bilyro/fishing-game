## 1. Process the new sprite

- [x] 1.1 Run `assets/sky/moon-crescent.jpeg` through the flood-fill background-removal pipeline, verify real alpha programmatically.
- [x] 1.2 Crop to content bounding box; resize with NEAREST for crisp pixel edges, matching the sun sprite's working-size envelope.
- [x] 1.3 Save as `assets/sky/moon.png` (renamed — see design.md; the source's "crescent" filename didn't match its actual full-disc content).
- [x] 1.4 Kept the raw source, renamed to `assets/sky/moon.jpeg` to match the processed output's new name — this isn't disliked art like the previous two-phase set, just misnamed, so it stays as reprocessing material per the project's general convention.

## 2. Simplify moon code back to a single sprite

- [x] 2.1 `assets.ts`: replaced `MOON_SPRITES`/two-arg `moonSpriteReady` with a single `MOON_SPRITE` + parameterless `moonSpriteReady()`, mirroring `SUN_SPRITE`/`sunSpriteReady()` exactly.
- [x] 2.2 `render-scene.ts`: deleted `activeMoonPhase()`; `drawSky()`'s moon block now references `MOON_SPRITE` directly. `nightAlpha`/`MOON_SPRITE_SIZE` unchanged.
- [x] 2.3 Grepped for `MOON_SPRITES`, `activeMoonPhase`, `moonFull`, `moonCrescent`, `moon-full`, `moon-crescent` across `src/*.ts` — no matches remain.

## 3. Verification

- [x] 3.1 `npm run build` clean.
- [x] 3.2 Live in-browser check: forced night, single moon sprite (full disc, crater shading) renders crisply in place of the flat circle.
- [x] 3.3 Forced day: sun sprite renders alone, no moon visible simultaneously.
- [x] 3.4 Star field/sparkle accents visibly unaffected in the same screenshots.
- [x] 3.5 Temp debug hook removed; `grep -n "__state\|__render\|__debug\|__bench" src/*.ts` returns no matches.
