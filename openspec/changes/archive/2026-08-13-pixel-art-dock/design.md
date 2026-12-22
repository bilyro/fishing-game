## Context

See `proposal.md` - Why/Impact. `drawDock()` (`render-scene.ts`) today: `drawAngler()` first, then a deck slab (`fillRect(0, WATER_TOP-34, 300, 34)`), a darker underside strip (`fillRect(0, WATER_TOP, 300, 10)`), and three separate leg rectangles (`fillRect(40+i*100, WATER_TOP+8, 16, 90)` for i=0,1,2) — the legs are visually separate posts with open water gaps between and around them, not a solid block. `assets.ts` already establishes the exact loading pattern to reuse: a plain `new Image()`, `.src` set once, a `spriteReady()` check gated on `.complete && naturalWidth > 0`, no fallback path, nothing gating `requestAnimationFrame`.

## Goals / Non-Goals

**Goals:**
- Same loading pattern as `ANGLER_SPRITE`/`anglerSpriteReady()` — no new pattern invented.
- The replacement image occupies the exact same footprint (position + size) the procedural version does today, so nothing else that assumes the dock's geometry needs to change.
- The image itself must reproduce the open gaps between/around the three legs — a single opaque rectangle would read as a solid wall, not a pier on posts.

**Non-Goals:**
- Not adding new dock behavior (no interactivity, no animation) — it's a static background image, same as the fisherman sprite is (mostly) static beyond its idle-sway transform.
- Not changing where the fisherman stands, the rod origin, or the steering pad — all stay at their current fixed coordinates, unaffected by this change.

## Decisions

- **Reuse `assets.ts`'s exact pattern**: add `export const DOCK_SPRITE = new Image(); DOCK_SPRITE.src = "assets/dock.png";` and `export function dockSpriteReady(): boolean { return DOCK_SPRITE.complete && DOCK_SPRITE.naturalWidth > 0; }`, mirroring `ANGLER_SPRITE`/`anglerSpriteReady()` line for line. No fallback rendering if not ready (matches the angler precedent — a same-origin static asset loads before the first frame in practice, so a brief invisible dock on the very first frame is an accepted, already-precedented trade, not a new risk).
- **The image itself carries the leg gaps as transparency**, not the code. The alternative — keep drawing the current 3 leg rectangles in code and only image-ify the deck slab — was considered and rejected: it reintroduces exactly the "detailed sprite sitting on crude rectangles" mismatch this change exists to fix, just one tier smaller. The art guidance in `proposal.md` calls this out explicitly so the supplied image is built with the gaps already painted in.
- **Anchor at the same top-left origin the deck slab uses today** (`x=0, y=CONFIG.WATER_TOP-34`), scaled so the image's own width/height fill the same ~300×132 footprint — `ctx.drawImage(DOCK_SPRITE, 0, CONFIG.WATER_TOP - 34, W, H)` with `W`/`H` derived from the target footprint, not the image's native pixel size (same "scale art to the game's own footprint" approach the fish sprites use, not the angler's fixed-frame-size approach, since the dock has no animation frames to preserve an exact source aspect for).
- **Draw order unchanged**: `drawAngler()` still runs first, dock image after — the fisherman's legs/feet should still read as standing at the dock's edge, painted over by the dock exactly as before.

## Risks / Trade-offs

- [Risk] If the supplied image doesn't paint the leg gaps as real transparency, the dock will look like a solid wall instead of a pier on posts → Mitigation: called out explicitly in `proposal.md`'s art guidance; verify with the same rigor `fish-sprite-fallback-system` learned the hard way (check actual per-pixel alpha via `getImageData`/a PNG decode, not just visual inspection, before trusting a "transparent background" claim).
- [Risk] A single flat image can't sway/creak the way the fisherman's sprite idle-sways → Mitigation: the dock never animated before either (it was three static rectangles); this is not a regression, just an accepted scope boundary matching the proposal.
