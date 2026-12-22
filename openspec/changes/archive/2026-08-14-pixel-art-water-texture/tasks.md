## 1. Art (you)

- [x] 1.1 Generated a tileable water texture (as JPEG, 1408x768 — the generator's default canvas size regardless of what was requested).
- [x] 1.2 Supplied the image file.

## 2. Process the image (me, once supplied)

- [x] 2.1 No transparency needed for a full-opacity tiled texture, so the JPEG format itself wasn't a blocker here (unlike the rock/seaweed sprites) — just needed a tileability + quality check.
- [x] 2.2 Verified the raw 1408x768 image is already seamlessly tileable (2x2 composite showed no visible seam). Downscaled 8x to 176x96 with Lanczos resampling (preserves the ripple pattern's smooth tonal gradation better than nearest-neighbor would for a multiply-blended background texture, unlike the hard-edged object sprites) — re-verified tileability at 5x5 on the downscaled result, still clean. Saved to `assets/scenery/water-texture.png`.

## 3. Code integration

- [x] 3.1 Loaded non-blocking in `assets.ts` (`WATER_TEXTURE`/`waterTextureReady()`), `ASSET_VERSION` cache-busting, same pattern as the dock.
- [x] 3.2 Added the multiply-blend tiled-pattern fill to `drawWater()`, right after the existing gradient fill, anchored to `wb.left` so the tile grid stays at a consistent world position regardless of pillarboxing.

## 4. Verify

- [x] 4.1 `tsc --noEmit` clean, build succeeds.
- [x] 4.2 Loaded the game: water shows visible ripple texture, correctly tinted by the existing gradient. Checked both night (default) and forced daytime (via a temporary `window.__setTime()` debug hook, removed after) — texture is subtle at night (expected: multiply only darkens, and the night gradient is already dark, so there's little room for the texture to read against it) and clearly visible in daytime against the brighter gradient.
- [x] 4.3 No visible tile seams at 0.5 alpha and 176x96 tile size, both in isolated tiling tests and in-game.
- [x] 4.4 Surface line, light shafts, caustics, lakebed, and scenery all render on top unaffected — no change to their code.
- [x] 4.5 `wb.left`-anchored fill inherited from the existing gradient fill's own extension — same reasoning already verified for the backdrop/dock/scrim fixes, not re-tested in isolation here.
- [x] 4.6 Kept `globalAlpha = 0.5` — looked balanced in daytime (visible texture, not muddying the color) without needing further tuning.
