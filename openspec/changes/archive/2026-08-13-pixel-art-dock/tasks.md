## 1. Sprite loading infrastructure

- [x] 1.1 In `src/assets.ts`, add `DOCK_SPRITE` (`new Image()`, `.src = "assets/dock.png"`) and `dockSpriteReady()`, mirroring `ANGLER_SPRITE`/`anglerSpriteReady()` exactly (per design.md's decision — no fallback path, nothing gates `requestAnimationFrame`).
- [x] 1.2 `npm run build` — confirm clean.

## 2. Image-drawing path in `drawDock()`

- [x] 2.1 In `drawDock()` (`render-scene.ts`), replace the three `fillRect()` calls (deck slab, underside strip, three leg rectangles) with one `ctx.drawImage(DOCK_SPRITE, ...)` call, anchored/scaled to the same footprint (`x=0, y=CONFIG.WATER_TOP-34`, ~300×132 target size), gated on `dockSpriteReady()`.
- [x] 2.2 Confirm draw order is unchanged: `drawAngler()` still runs first, the dock image drawn after, so the fisherman still reads as standing at the dock's edge. (Unchanged — `drawAngler()` call sits above the replaced block, untouched.)
- [x] 2.3 `npm run build` — confirm clean.

## 3. Verify graceful no-image state

- [x] 3.1 With no `assets/dock.png` present yet, confirm the game runs without errors and the dock area is simply blank/invisible. (Confirmed in-browser: fisherman appears to stand on nothing, no crash, no broken-image icon, zero console messages of any kind across a page reload.)
- [x] 3.2 The user supplied the image directly with the apply request (`/Users/roman/Downloads/dock.png`) — no blocking pause needed. (However: the supplied PNG had the exact same fake-checkerboard-instead-of-real-transparency problem `fish-sprite-fallback-system` hit — confirmed via PNG decode, all 1,053,696 pixels read alpha 224-255, i.e. fully opaque, despite `sips` reporting `hasAlpha: yes` and the image visually showing a checkerboard. Fixed by reusing that change's flood-fill background-removal script unchanged: sampled the two checkerboard reference colors `(248,250,249)`/`(196,196,196)` from the border, flood-filled matching pixels from the border inward (67.8% of pixels cleared), resized to the target 300×132 footprint. Verified the result spatially (alpha map, not just totals) — clean deck slab, distinct leg posts with genuinely transparent gaps between them. Note: the delivered art has 4 support legs (one pair close together), not the original 3 the procedural version had — a fine design variation, not a defect.)

## 4. Verification (once `assets/dock.png` is supplied)

- [x] 4.1 Place the supplied file at `assets/dock.png`. Verify actual per-pixel transparency via PNG decode, not visual inspection. (300×132, transparent=26193/opaque=12253/partial=1154 out of 39600 total — clean distribution, all 4 corners confirmed alpha=0.)
- [x] 4.2 Visual check in the browser: the dock renders at the same position/size, the fisherman reads as standing at its edge, leg gaps show real background through them. (Confirmed — real wood-plank texture, correct pixel-art style, fisherman correctly positioned, light rays/bubbles visible through the leg gaps.)
- [x] 4.3 Confirm nothing else shifted. (Confirmed both by code review — no positional constants touched, only the `drawDock()` fill calls replaced — and visually in an actual started round: rod/line/lure, cast-power UI, and swimming fish all render at their normal positions.)
- [x] 4.4 Remove any temporary debug hook added for verification from `boot.ts`. (None was added this session — no in-page state manipulation was needed, only visual checks.)
- [x] 4.5 Stop any local verification server started for this change.
