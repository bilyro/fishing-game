## 1. Setup

- [x] 1.1 Add `WAVE_BAND_*` tuning constants to `src/config.ts` (count,
      alpha, amplitude range, wavelength/frequency, speed range).
- [x] 1.2 Add `WaveBand` interface + `placeWaveBands()` to
      `src/render-scene.ts`, following the `Caustic`/`placeCaustics()`
      pattern.
- [x] 1.3 Call `placeWaveBands()` once at boot in `src/boot.ts`, alongside
      `placeCaustics()`.

## 2. Rendering

- [x] 2.1 Draw the wave bands in `drawWater()`, after the water/texture
      blit and before the light shafts: clipped to the water rect, each
      band a stroked sine path that undulates and drifts horizontally over
      `state.time`.

## 3. Verification

- [x] 3.1 Build and visually verify in-browser: bands are visible and
      moving (undulating + drifting), no seam/hard edge, jig/float/fish
      still readable on top, no perf regression, day/night still correct.
