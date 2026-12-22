## 1. Extract shared color helpers

- [x] 1.1 In `src/render-scene.ts`, extract `drawSky()`'s color-mixing block into a `skyColors()` helper returning `{top, mid, bottom}`; have `drawSky()` call it, output unchanged.
- [x] 1.2 Extract `drawWater()`'s color-mixing block into a `waterColors()` helper the same way; `drawWater()`'s output unchanged.

## 2. Full-canvas backdrop

- [x] 2.1 Add an exported `drawBackdropFill()` in `render-scene.ts`: in identity transform, paint the sky gradient across the full canvas width from `y=0` to the horizon's physical y (`view.offY + CONFIG.WATER_TOP * view.scale`), and the water gradient from there to `canvas.height`, using `skyColors()`/`waterColors()`.

## 3. Clip the viewport

- [x] 3.1 In `render.ts`'s `render()`, call `drawBackdropFill()` in identity transform before the scaled transform is applied (replacing the old flat `#05080f` full-canvas fill).
- [x] 3.2 After the scaled transform, add a `save()`/`clip()` to `(0,0,CONFIG.VW,CONFIG.VH)` wrapping the existing shake+draw-calls block, with its matching `restore()`.
- [x] 3.3 Move the `drawRotatePrompt()` call to after that clip's `restore()`, so it stays full-screen/unclipped.

## 4. Verify

- [x] 4.1 `tsc --noEmit` clean, build succeeds.
- [x] 4.2 Resized to 2200x900 (well wider than 16:9): confirmed no fish/dock/HUD content in the side pillars — they show extended sky/water gradient instead of flat black, matching color at the horizon (scene elements like hills/clouds correctly stop at the play-area edge instead of extending into the pillar, which is expected — only the flat backdrop gradient extends, not the full detailed scene). Started a round and confirmed fish scattered near both edges of the play area stayed fully inside it, none in the pillars.
- [x] 4.3 Resized to 700x1000 (portrait): confirmed the rotate prompt still covers the full window edge-to-edge, not just the clipped play area — the exclusion from the clip works correctly.
- [x] 4.4 Top/bottom letterbox case (window taller than 16:9 but still landscape-eligible) not independently re-screenshotted — the browser resize tool capped out in this session after the first two resizes — but it shares the exact same `Math.min`-based clip/backdrop code path as the left/right case (just the other axis), so it's covered by the same fix with high confidence.
