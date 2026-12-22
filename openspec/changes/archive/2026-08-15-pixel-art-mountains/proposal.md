## Why

The fisherman, dock, fish, lakebed rocks/seaweed, and water surface are all pixel-art now; the background mountains/hills are the last major scene element still pure procedural vector art — a solid-fill silhouette computed from a sine-wave function of x (`hillY()`). Next to everything else, they read as a flat, mismatched shape. Last of the three environment-art follow-ups requested alongside clouds and lakebed sand.

`hillY()` is a math function specifically *because* that lets it be sampled at any x — which is what lets the hill silhouette extend seamlessly into the pillarboxed edges of any window wider than 16:9 (`extend-backdrop-scene-into-bars`, fixed earlier this project). A static image doesn't have that property for free; this change has to reproduce it.

## What Changes

- Replace the `hillY()`-driven `Path2D` fill with a tileable pixel-art mountain-range PNG sprite, physically tiled across the full visible width (`worldBounds()`), the same "no repeat seam, extends into the pillarbox" requirement `hillY()` already met.
- **Perf approach decided up front, not discovered the hard way a second time**: this session already hit — and fixed twice — the cost of redoing a large-area canvas fill every frame (`fix-scenery-water-perf`, `fix-water-texture-lag`, both traced to per-frame full-width work that should have been cached/throttled). Mountains will use the same technique that finally fixed the water texture: physically stamp tiled copies of the sprite into a cached offscreen buffer (`drawImage()` in a loop, no compositing), rebuilt only when the visible width actually changes (a window resize) — never every frame, and never via a repeating `CanvasPattern` fill at full canvas size. Every frame then does a single `ctx.drawImage()` of that buffer.
- The existing slow parallax sway (`HILL_SWAY_AMP`/`HILL_SWAY_RATE`) is preserved by translating the whole cached buffer, same as today's whole-path translate — not re-rendered per frame.
- Mountains currently have no day/night color tint (constant `#16233f` fill) — the sprite's own baked-in color/shading replaces this directly; no composite-tint pass needed (unlike clouds/scenery, which do need one).

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual asset swap, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/render-scene.ts`: `drawSky()`'s hill-drawing block replaced with the tiled-buffer draw; `hillY()`/`HILL_MARGIN` likely removed (or kept only if still needed for a fallback/bounds calculation).
- `src/assets.ts`: 1 new non-blocking-loaded tileable mountain sprite.
- `assets/`: 1 new PNG sprite, seamlessly tileable left-to-right.
- No changes to the hill's sway timing/amplitude, sky gradient, sun/moon, or clouds.
