## Why

Two things from testing `fix-dock-sprite-anchor-and-size`:

1. The dock (480×146) reads as too big now — overcorrected past the "too small" complaint it was fixing.
2. The fisherman still appeared to be floating in the user's browser even after the anchor fix shipped and a hard refresh — but a fresh, cache-bypassed test tab shows it correctly fixed. The most likely explanation: **the browser is serving a cached copy of `assets/dock.png` from before the fix.** The image URL (`"assets/dock.png"`) never changes between edits — only the file's bytes on disk do — and a browser's HTTP cache keys on that URL, independent of the page/script cache-busting already in place. A hard refresh reliably busts the *document* and resources discovered during navigation, but doesn't reliably force a re-fetch of an image assigned programmatically via `new Image().src` after the page has already loaded once from that origin. This project is now in a phase of iterating on art assets repeatedly (dock already revised twice; fish art, and soon plants/sky, likely to follow) — this same confusion will keep recurring on every asset update unless fixed once, generally.

## What Changes

- Shrink the dock's target draw size in `drawDock()` — smaller than the current 480×146, closer to (but not identical to) the original 300×132 that was reported as too small; a concrete size is proposed in `design.md`, easy to tune again after seeing it.
- Add a cache-busting query parameter to every image asset URL this project loads (`assets/angler.png`, `assets/dock.png`, and each `assets/fish/<id>.png`) so a changed file on disk is always reflected on the very next page load, with no reliance on the user knowing to hard-refresh or clear cache.

## Capabilities

### New Capabilities
(none — a size tweak plus a loading-robustness fix; see `skip_specs: true`)

### Modified Capabilities
(none — no capability-spec-level behavior changes)

## Impact

- `src/render-scene.ts`: `drawDock()`'s `ctx.drawImage()` width/height constants reduced.
- `src/assets.ts`: `ANGLER_SPRITE.src`/`DOCK_SPRITE.src` gain a cache-busting suffix.
- `src/creature-sprites.ts`: each fish sprite's `img.src` gains the same cache-busting suffix, for consistency and to prevent the same confusion the next time fish art changes.
- No changes to positioning/anchor math — `fix-dock-sprite-anchor-and-size`'s fix is believed correct as shipped; this addresses why it might not have been *visible* as fixed, plus the separate, unrelated "too big" sizing feedback.
