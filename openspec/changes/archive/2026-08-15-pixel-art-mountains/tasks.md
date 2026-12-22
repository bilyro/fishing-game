## 1. Art (you)

- [x] 1.1 Generate the mountain range tile per design.md's prompt.
- [x] 1.2 Supply the image file (JPEG is fine).

## 2. Process the image (me, once supplied)

- [x] 2.1 Verify transparency (real alpha vs. fake checkerboard).
- [x] 2.2 Flood-fill background removal — including confirming the area ABOVE the peak line is actually transparent, not just the border color.
- [x] 2.3 Verify left/right edge tileability (place two copies side by side, check for a visible seam); if the AI-generated art doesn't tile cleanly, either regenerate with a tighter prompt or manually blend the edges. (Initial crop had a visible seam notch — fixed by re-cropping to a sub-window whose left/right edge columns match exactly.)
- [x] 2.4 Crop/resize to a working size with the base aligned to a known reference row (for `CONFIG.WATER_TOP` alignment later).
- [x] 2.5 Save into `assets/sky/mountains.png`.

## 3. Code integration

- [x] 3.1 Load the sprite non-blocking in `assets.ts`.
- [x] 3.2 Add a persistent `mountainTiled` offscreen canvas + build function: physically stamps tile copies (`drawImage()` in a loop, no compositing) across a width matching `worldBounds().width`, height matching the sprite, base aligned to `CONFIG.WATER_TOP`.
- [x] 3.3 Rebuild `mountainTiled` only when its width no longer matches the current `worldBounds().width` (i.e. lazily, on the frame after a resize) — never every frame.
- [x] 3.4 Replace `drawSky()`'s `hillY()` `Path2D` fill with: `ctx.save()`, `ctx.translate(sway, 0)`, one `ctx.drawImage(mountainTiled, ...)`, `ctx.restore()` — same sway calculation as today (`Math.sin(state.time * HILL_SWAY_RATE) * HILL_SWAY_AMP`).
- [x] 3.5 Remove `hillY()` (confirmed no other callers). `HILL_MARGIN` kept — still used as the same left/right safety margin, now sized into the tiled buffer instead of into path bounds.

## 4. Verify

- [x] 4.1 `tsc --noEmit` clean, build succeeds.
- [x] 4.2 Mountains render as pixel-art, base sitting correctly at the waterline, at the title screen and mid-round.
- [x] 4.3 Resize the browser window to several different aspect ratios (including much wider than 16:9, tested up to 2400×700) — confirmed the mountain layer extends fully to both edges with no gap and no visible tile seam.
- [x] 4.4 Confirm the slow parallax sway still reads correctly (whole layer drifts together, doesn't expose an edge).
- [x] 4.5 No visible frame-pacing regression — verified via a synchronous (non-rAF) render() benchmark: average cost (~1.2-2ms) matches the pre-existing optimized baseline exactly, including immediately after a resize (the one time the tiled buffer rebuilds).
