## 1. Source and process sprites

- [x] 1.1 Run `moon-full.jpeg`, `moon-crescent.jpeg`, and `star-sparkle.jpeg` (`assets/sky/`) through the flood-fill background-removal pipeline, verifying real alpha programmatically (not a faked checkerboard) for all three.
- [x] 1.2 Crop each to its content bounding box; resize with NEAREST (not a smoothing filter) to a working size, matching the sun sprite's pixel-art crispness. Correct the crescent's crop so its visual weight roughly matches the full moon's (see design.md risk).
- [x] 1.3 Save as `moon-full.png`, `moon-crescent.png`, `star-sparkle.png` in `assets/sky/`. Found and fixed a real bug here: the two raw source `.jpeg` files had swapped content vs. filenames (`moon-full.jpeg` contained a crescent shape, `moon-crescent.jpeg` contained a full disc) — the processing agent correctly preserved content per filename as instructed, so the two output PNGs were swapped after processing to make filenames match actual content, with no code changes needed.

## 2. Wire moon phases into assets/render

- [x] 2.1 `assets.ts`: add `moonFull`/`moonCrescent` sprites, non-blocking-loaded the same way as `SUN_SPRITE`, cache-busted with `ASSET_VERSION`.
- [x] 2.2 `render-scene.ts`: add a pure function picking the active phase from `Math.floor(state.time / CONFIG.DAY_SECONDS) % 2`.
- [x] 2.3 `drawSky()`: mirror the existing `sunAlpha`/`SUN_SPRITE` block for the night half — `nightAlpha = clamp((0.5 - dn) * 2, 0, 1)`, draw the active moon sprite over the circle at a fixed on-screen size when `nightAlpha > 0` and the sprite is ready.

## 3. Wire star sparkle into assets/render

- [x] 3.1 `assets.ts`: add `starSparkle` sprite, same non-blocking load pattern.
- [x] 3.2 `render-scene.ts`: extend the `Star` interface with `sparkle: boolean` and `rot: number`; `placeStars()` marks roughly the top ~15% by `r` (or a fixed small count) as sparkle stars with a random `rot`.
- [x] 3.3 `drawStars()`: after drawing each star's existing plain dot, layer the sparkle sprite (own fixed on-screen size, rotated by `rot`) on top for instances marked `sparkle`, using the same twinkle-driven alpha as the dot beneath it.

## 4. Verification

- [x] 4.1 `npm run build` clean.
- [x] 4.2 Live in-browser check: forced night showed a crisp pixel-art moon (no blur) in place of the old flat circle; forced day showed the sun sprite alone with no moon visible simultaneously; star sparkle accents confirmed visible and proportionate among the dot field.
- [x] 4.3 Confirmed the two moon phases alternate across successive night cycles by setting `state.time` to `240*N + 180` for N=0,1,2 — cycle 0 = full, cycle 1 = crescent, cycle 2 = full again, matching parity-based alternation; day sun sprite/timing unaffected.
- [x] 4.4 Visual sanity check: crescent reads proportionate next to the full moon at the same fixed size, no mismatch.
- [x] 4.5 Debug hooks removed by the verification agent; `grep -n "__state\|__render\|__debug\|__bench" src/*.ts` returns no matches; confirmed via `git diff src/boot.ts` showing no residue.
