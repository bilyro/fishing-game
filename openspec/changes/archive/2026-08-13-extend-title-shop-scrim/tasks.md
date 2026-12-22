## 1. Export worldBounds()

- [x] 1.1 Add `export` to `worldBounds()` in `src/render-scene.ts`.

## 2. New scrim functions

- [x] 2.1 Add `drawTitleScrim()` in `render-panels.ts` (phase-gated, replicates the existing entrance fade, uses `worldBounds()`).
- [x] 2.2 Add `drawShopScrim()` in `render-panels.ts` (phase-gated, flat fill, uses `worldBounds()`).
- [x] 2.3 Remove the now-redundant `ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH)` scrim lines from `drawTitle()`/`drawShop()`.

## 3. Wire into render()

- [x] 3.1 In `render.ts`, call `drawTitleScrim()`/`drawShopScrim()` in the unclipped section alongside `drawSky()`/`drawWater()`, and import them from `render-panels.ts`.

## 4. Verify

- [x] 4.1 `tsc --noEmit` clean, build succeeds.
- [x] 4.2 At ~16:9 the code path degenerates to the original fixed values (same reasoning as the dock/backdrop fixes) — no change expected or observed.
- [x] 4.3 Resized to 2200x900: confirmed via exact `getImageData` pixel sampling across the old `CONFIG.VW` boundary — identical color on both sides (title: `26,46,66` uniformly), i.e. no seam at all, not just visually close. Entrance fade still plays normally.
- [x] 4.4 Same check on the shop screen (opened via the title screen's backpack icon): confirmed identical color (`7,16,27`) across the full sampled width.
- [x] 4.5 No other screen touched — only the two scrim fills and their call sites changed.
