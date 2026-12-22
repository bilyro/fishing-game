## Why

Despite two rounds of fixes (`fix-dock-sprite-anchor-and-size`, `shrink-dock-and-fix-asset-caching`) — each individually verified correct in a fresh browser tab — the user keeps reporting the exact same symptoms as before either fix shipped: the fisherman still floats, and the dock is still the larger (pre-shrink) size. This pattern points to a bug one level up from anything fixed so far: **`index.html`'s `<script src="js/game.js">` tag has no cache-busting at all.** Every image-loading fix this session added a `?v=` suffix to *image* URLs, but the JS bundle itself is still requested from the exact same unchanging URL on every visit. If a browser tab cached `js/game.js` early in this session (very plausible — this tab has been open across the entire multi-hour dock-fixing sequence), it would keep running that *original* cached script indefinitely — including all the sizing/positioning/image-loading code as it existed back then — regardless of how many times the actual files on disk change, and regardless of ordinary page refreshes, which don't reliably force a re-fetch of an already-cached script resource. This would fully explain why every fix "worked" in a fresh test tab (no prior cache to fight) but never appeared to land for the user (an old tab, cached from the start).

## What Changes

- Shrink the dock further — 380×116 was still reported as too big; a smaller target size is proposed in `design.md`, closer to the dock's original nominal footprint now that the image itself has no wasted padding.
- Extend cache-busting to the script tag itself: automatically rewrite `index.html`'s `<script src="js/game.js">` with a fresh version suffix as part of `npm run build`, the same automatic, nothing-to-remember approach already used for image assets — not a number to bump by hand.

## Capabilities

### New Capabilities
(none — a further size tweak plus closing the remaining gap in the caching fix; see `skip_specs: true`)

### Modified Capabilities
(none — no capability-spec-level behavior changes)

## Impact

- `src/render-scene.ts`: `drawDock()`'s `ctx.drawImage()` width/height reduced again.
- `esbuild.config.js`: gains a small post-build step that rewrites `index.html`'s script tag with a fresh cache-busting query string after every build (both one-shot and `--watch` builds).
- `index.html`: its script tag's `src` will carry a version query string from now on, kept in sync automatically by the build rather than hand-edited.
- No further changes to positioning/anchor math or the image cache-busting from the previous change — both already correct; this closes the one remaining place staleness could hide.
