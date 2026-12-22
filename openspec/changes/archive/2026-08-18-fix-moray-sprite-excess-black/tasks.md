## 1. Reprocess moray interior shading

- [x] 1.1 Resized `assets/fish-originals/clean-backups/moray-clean-fullres.png` content to 84×44 with BILINEAR (kept the exact centering offset (6,26) on a 96×96 canvas, matching the prior round's already-correct geometry).
- [x] 1.2 Binarized alpha (threshold 140) and derived the outline ring via 1px binary erosion of the silhouette; ring kept the same reserved outline color `[8,20,15]`.
- [x] 1.3 Quantized interior (non-ring) pixels to a 40-color MEDIANCUT palette (35 of the 40 land above the luminance floor), then remapped the 41 interior pixels that fell below luminance 30 up to their nearest above-floor palette color.
- [x] 1.4 Zoom-crop compared (8x nearest) against the previous shipped version: interior now shows clearly varied dark-to-mid greens instead of a flat black maze; measured 0 interior pixels below luminance 30 (all sub-30 pixels are exclusively the 391-pixel outline ring — confirmed via erosion re-check on the saved file). Ring is 22.0% of total opaque pixels; checked against `eel.png` (the closest thin-body roster reference) which has an 18.9% ring under the same measurement — in the same range, not an outlier, consistent with thin elongated bodies naturally having a higher outline-to-area ratio.
- [x] 1.5 Saved to `assets/fish/moray.png`. Confirmed 96×96, square; content bbox (6,27)-(90,69), matching the prior round's (6,26)-(90,70) to within 1px — silhouette preserved, not thinned.

## 2. Verify

- [x] 2.1 `npm run build` clean. Served locally, asset returned HTTP 200.
- [x] 2.2 Near-black (lum<20) fraction is now 22.0%, but unlike the prior file (where outline and interior shading were indistinguishable), this entire fraction is exclusively the outline ring — 0 interior pixels are below the luminance-30 floor. The relevant fix wasn't "fewer dark pixels," it was separating outline from interior so camouflage detail no longer collapses into the outline's color.
- [x] 2.3 Shown to the user below for their own judgement.
