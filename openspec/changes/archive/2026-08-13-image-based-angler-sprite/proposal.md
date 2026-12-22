## Why

Follow-up to `redesign-angler-figure`: the user wants a genuinely good-looking fisherman, sourced from the web, in a raster image format rather than more hand-authored vector shapes. This game currently has **zero image assets** — everything is drawn as code on canvas, with no loading step at all. Adding one is a real first for this project, not a small tweak.

Research found "Old Man Likes to Fish" (itch.io, by Danger Goose) — a small fisherman sprite pack (idle with/without line, reel-in, catch-fish, cast-out states) that's free for personal and commercial use with no attribution required. It's pixel art, which won't match this game's flat-vector look everywhere else (flat fish, flat dock, flat UI) — better style matches all required attribution and account-gated downloads I can't complete on the user's behalf. The user chose to accept the style mismatch for the clean license and ready-made asset rather than continue searching or stay procedural.

**Blocking dependency**: itch.io's download is a name-your-price checkout flow — I cannot complete it. The user needs to download `Fishing Game Pack.zip` from https://danger-goose.itch.io/old-man-likes-to-fish-asset-pack themselves and hand the PNG file(s) over before implementation can proceed past adding the loading infrastructure itself.

## What Changes

- Add a minimal image-preloading capability (new `src/assets.ts` or similar) — the first time this project loads any image file — gating game start until the sprite is ready, the same way `stockLake()`/`resize()` already run once before the render loop starts.
- Replace `drawAngler()`'s current Path2D-fill rendering (from `redesign-angler-figure`) with `ctx.drawImage()`, using one representative frame from the sprite pack (the idle-with-line state, since that's what's visible whenever the figure isn't otherwise animating) — not the pack's full cast/reel/catch animation set, which is a larger feature the user hasn't asked for (noted as a non-goal, not built now).
- Keep the same idle-sway and fight-lean transforms (`ctx.translate`/`ctx.rotate`) applied to the image the same way they're applied to the vector shape today — the animation math doesn't care whether it's rotating a path or an image.
- Drop the blink-dot and jacket/cap color-band tricks — those work by clipping to a vector path, which a raster image doesn't have; the sprite's own baked-in coloring replaces them.
- Set canvas pixel-art rendering (`imageSmoothingEnabled = false` or equivalent) so the pixel-art sprite doesn't get blurred by the browser's default image scaling at this game's render size.

## Capabilities

### New Capabilities
(none — image loading is internal supporting infrastructure for the angler's own visual, not a new player-facing capability; see `skip_specs: true`)

### Modified Capabilities
(none — no capability-spec-level behavior changes; see `skip_specs: true` in `.openspec.yaml`)

## Impact

- New `src/assets.ts` (or similar): image preloading, exporting a loaded `HTMLImageElement` (or a promise resolved before boot proceeds).
- `src/boot.ts`: gate `requestAnimationFrame(frame)` behind the image finishing its load.
- `src/render-scene.ts`: `drawAngler()` rewritten to `drawImage()` the sprite instead of filling `ANGLER.body`/`ANGLER.head`; `ANGLER_HAT_COLOR`/`ANGLER_JACKET_COLOR` and the blink-timing constants removed as dead code.
- `src/scenery.ts`: `ANGLER`/`AnglerArt` (the Path2D source data and its type) removed — no longer used once the figure is image-based.
- A new binary asset file (the sprite PNG) added to the project and referenced by a static path — this project's first non-code, non-text asset.
- No changes to `state.ts`, `update.ts`, or any gameplay logic.
