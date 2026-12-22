## 1. Process the sprite

- [x] 1.1 Remove the background from `assets/sky/sun.jpeg`, crop to content bbox, measure the source's apparent pixel size and content fill ratio.
- [x] 1.2 Resize with nearest-neighbor to a size that's an integer multiple/division of the apparent pixel size, sized to fit the existing sun body envelope (`bodyR` ~34-46px radius, i.e. ~68-92px diameter). Save as `assets/sky/sun.png`.
- [x] 1.3 Visually verify the exported PNG still reads as crisp pixel art (no blurred edges) at both native size and at typical in-game render scale.

## 2. Wire it into the game

- [x] 2.1 Load `sun.png` in `src/assets.ts` alongside `MOUNTAIN_SPRITE`/`CLOUD_SPRITES`, with a readiness check.
- [x] 2.2 In `drawSky()` (`src/render-scene.ts`), draw the sun sprite at the existing body position for the day half of the cycle, over the circle fill; keep the circle fill for the night half (moon), unchanged.
- [x] 2.3 Crossfade the sprite's alpha against the circle fill's return across the existing day/night transition band (reuse `dn`) so the swap isn't an abrupt pop.
- [x] 2.4 Keep `imageSmoothingEnabled = false` in effect for this draw so the upscale to render size stays crisp, consistent with the other sprites.

## 3. Verify

- [x] 3.1 Run `npm run build` and confirm no errors.
- [x] 3.2 Load the game in the browser, force/advance through day and night (via the debug-hook pattern if needed) and confirm: the sun sprite renders during the day, the moon circle still renders at night, and the transition between them doesn't pop.
