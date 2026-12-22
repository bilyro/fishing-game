## Why

The user flagged (screenshot, zoomed in-game) that `moray.png`, just reprocessed in `fix-moray-reefshark-sprite-style` to fix aspect-ratio distortion and add a roster-matching outline, now shows too much black across its whole body — real camouflage-pattern detail reads as flat black maze lines instead of shaded dark-green, i.e. pixels that should have kept color information got crushed to near-black.

Investigation confirmed this is real, not a false alarm: the current `assets/fish/moray.png` has 27 quantized colors, and the single most common one — the reserved near-black outline tone `[8,20,15]` — covers **15.4%** of all opaque pixels (343/2232), and several of the next-most-common bins (`[24,42,21]`, `[18,35,16]`, `[19,39,18]`, `[13,33,13]`) are nearly as dark. Two compounding causes:
1. Moray's body is thin and elongated (snake/eel shape) — a 1px outline ring naturally covers a much larger fraction of a thin shape's total pixels than a chunkier fish's, so the outline alone reads as "a lot of black."
2. The source art's fine, high-contrast maze-pattern camouflage texture (confirmed present at full resolution too, but there it's a nuanced 4,743-color gradient) aliases into much darker clusters when downscaled ~9x, and the 27-color quantization pass then snapped many of those darkened mid-tone pixels into the same near-black bin as the outline itself — so "outline" and "interior shading" become visually indistinguishable, reading as one solid black mass rather than a body with dark accents.

## What Changes

- Reprocess `assets/fish/moray.png` again, from the same already-clean, already-correctly-cropped/padded source (no need to redo background removal or the square-canvas fix from the prior round — both are confirmed correct and untouched here):
  - Use a softer resize filter (BILINEAR/BOX, measured to produce ~6% near-black pixels pre-quantization vs LANCZOS's ~10%) to reduce aliasing-driven darkening of the fine maze pattern during the ~9x downscale.
  - Widen the quantization palette and enforce a luminance floor on interior (non-outline) pixels so dark camouflage detail lands as dark green/charcoal, distinguishable from the reserved near-black outline color, instead of collapsing into the same bin.
  - Keep the outline ring (confirmed correct and roster-matching) but make sure it stays visually a thin border, not indistinguishable from interior shading.
- Reefshark is unaffected — the user only flagged moray this time, and reefshark's own quantization/outline pass already used a much lighter color family with no similar dark-collapse risk (confirmed: reefshark's outline color and interior tones are visually distinct, not raised as an issue).
- Replace `assets/fish/moray.png` in place — same filename, same loading path, no code changes.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — asset reprocessing only, no gameplay or rendering-code behavior change; see `skip_specs: true`)

## Impact

- `assets/fish/moray.png`: replaced in place.
- No `.ts` source changes.
