## 1. Reprocess moray with a richer palette

- [x] 1.1 Resized content to the already-correct 84×44 with BILINEAR, centered on a 96×96 transparent canvas at offset (6,26) — geometry unchanged, confirmed via final bbox (6,27)-(90,69), matching prior rounds.
- [x] 1.2 Binarized alpha (threshold 140), derived the outline ring via 1px erosion.
- [x] 1.3 Sampled outline tone from the sprite's own darkest ring-adjacent interior pixels (5th percentile by luminance, then darkened 45% further to stay visually distinct as a border) → `[13, 24, 12]`, not a hardcoded constant.
- [x] 1.4 **Skipped explicit palette quantization entirely** — tested a 600-color MEDIANCUT palette first, but PIL's palette mode caps at 256 colors, so tried per-channel posterization instead; found that even fine posterization (step=4) only reached 125 colors, because the underlying resized content doesn't have enough local variation to fill a large discrete palette. Checked the *unquantized* raw BILINEAR-resized content directly and found it naturally lands at 790 unique colors / 1,774 px (ratio 2.25) — already inside the roster's real measured range — so no color-reduction step was applied at all this round; only the luminance floor (41 interior pixels lifted, same as before) and outline-ring coloring were applied on top of the raw resize.
- [x] 1.5 Final: 1,774 opaque px, 578 unique colors, ratio **3.07** — matches `hammer.png`'s measured 3.05 almost exactly, versus the prior round's 44.4 and two rounds ago's much smaller effective palette.
- [x] 1.6 Zoom-cropped (6x) and compared against the prior (40-color) version and the user's complaint screenshot: camouflage pattern now shows genuine tonal gradation instead of flat maze bands; outline still reads as a clear border.
- [x] 1.7 Saved to `assets/fish/moray.png`. Confirmed 96×96, square, silhouette unchanged from prior rounds.

## 2. Verify

- [x] 2.1 `npm run build` clean. Served locally, asset returned HTTP 200.
- [x] 2.2 Shown to the user below — this is the fourth round on this specific file; only their own look closes it out.
