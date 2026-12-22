## 1. Code change

- [x] 1.1 Widen `waterTexTiled` by one extra `WATER_TEXTURE` tile-width in
      `ensureWaterTexTiled()` (`src/render-scene.ts`).
- [x] 1.2 In `rebuildWaterFull()`, compute a time-based horizontal offset
      (wrapped into `[0, tileWidth)`) and draw the tiled buffer at that
      negative offset instead of `(0, 0)`.

## 2. Verification

- [x] 2.1 Build and visually verify in-browser: texture visibly drifts over
      a few seconds, no seam/gap at the wrap point, no perf regression
      (still no per-frame fill), day/night color rebuild still works.
