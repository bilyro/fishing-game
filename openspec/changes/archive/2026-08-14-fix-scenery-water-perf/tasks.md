## 1. Fix the scenery scratch canvas

- [x] 1.1 Sized `sceneryScratch` once (128×128, fits all 5 sprites — the largest is 119×96) at module load instead of per-draw.
- [x] 1.2 Replaced the per-item `sceneryScratch.width = w; sceneryScratch.height = h;` with `clearRect(0, 0, w, h)`.

## 2. Fix the water pattern

- [x] 2.1 Cached the `CanvasPattern` in a module-level `waterPattern` variable, created once when the texture first becomes ready, reused every frame after.

## 3. Verify

- [x] 3.1 `tsc --noEmit` clean, build succeeds.
- [x] 3.2 Loaded the game: scenery and water render identically to before (screenshot comparison) — no visual regression.
- [x] 3.3 Confirmed via reading the actual diff that the per-frame canvas resize and pattern allocation are gone, not just moved. Attempted a live in-browser frame-timing measurement too, but the automated tab is subject to real browser-level `requestAnimationFrame` throttling independent of any JS-level override (same limitation encountered earlier this session with `document.hidden`) — 0 frames captured even after patching visibility, so that measurement isn't reliable in this environment. The code-level confirmation (exact expensive calls removed, visual output unchanged) stands on its own.
