## Why

The dock the fisherman stands on is currently three flat `fillRect()` calls — a brown deck slab, a darker strip, and three rectangular legs — while the fisherman himself (`image-based-angler-sprite`) is a real pixel-art sprite. The mismatch is obvious: a detailed character standing on crude programmer-art planks. This brings the dock up to the same visual standard, the same way `fish-sprite-fallback-system` did for the fish.

## What Changes

- Replace `drawDock()`'s three `fillRect()` calls (`render-scene.ts`) with `ctx.drawImage()` of a new pixel-art dock sprite, sized and positioned to occupy the same footprint the procedural version does today (roughly 300×132 virtual px: a deck spanning `CONFIG.WATER_TOP - 34` to `CONFIG.WATER_TOP`, legs continuing to `CONFIG.WATER_TOP + 98`), so nothing else that's positioned relative to the dock (the fisherman, the rod, the steering pad) needs to move.
- Follow the same loading pattern `image-based-angler-sprite` established for the fisherman — a single required image (`assets/dock.png`), non-blocking load (`assets.ts`'s pattern: `.complete && naturalWidth > 0`), no fallback needed since it's a same-origin static asset that loads before the first frame is visible in practice. Not the fish roster's per-species ready/absent pattern — the dock, like the fisherman, is one required asset, not one of many optional variants.
- **Blocking dependency, same shape as `image-based-angler-sprite`**: this proposal doesn't include the actual image. The user will supply a PNG (AI-generated or sourced), matching the fisherman's pixel-art style, before implementation can proceed past the loading infrastructure — the "Art guidance" section below is what they need to generate or source it.

## Capabilities

### New Capabilities
(none — visual-only change to the existing scene-rendering; see `skip_specs: true`)

### Modified Capabilities
(none — no capability-spec-level behavior changes)

## Impact

- `src/assets.ts`: gains a second image export (`DOCK_SPRITE`) and readiness check, following the exact pattern `ANGLER_SPRITE`/`anglerSpriteReady()` already established.
- `src/render-scene.ts`: `drawDock()`'s three `fillRect()` calls replaced with one `drawImage()` call at the existing footprint; `drawAngler()` (called first, unchanged) continues to draw on top in the same order, so the fisherman still reads as standing at the dock's edge.
- New binary asset `assets/dock.png`.
- No changes to `state.ts`, `update.ts`, gameplay logic, or anything positioned relative to the dock (rod origin, steering pad, etc.) — the footprint stays identical.

## Art guidance (for the image itself)

- **Format**: PNG, transparent background (same requirement fish sprites had — this composites over the water/sky, not a solid rectangle).
- **Style**: pixel art, matching the fisherman sprite (`assets/angler.png`, 60×60px per frame) and the fish sprites already in `assets/fish/` — same low-res, chunky pixel-art look, not smooth/vector.
- **Size/proportions**: the current procedural footprint is roughly 300px wide × 132px tall (a flat deck ~34px thick sitting atop three ~90px-tall support legs) — supply the image at a similar aspect ratio; it'll be scaled to fit that footprint exactly like the fish sprites were scaled to their species' `length`.
- **Framing**: the fisherman stands near the left edge of the deck (roughly 1/4 to 1/3 of the way across) — leave enough flat, unobstructed deck surface there that a character sprite drawn on top doesn't look like it's floating off the edge or clipping through a post.
