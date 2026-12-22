## Why

The user asked for `moray.png` to be redone again "from 0," specifically because the last two rounds "took a lot of colors" away. Measuring the actual roster confirms this is a real, well-founded complaint, not just taste: `eel.png` (the closest same-canvas-size, thin-body reference) has 1,531 opaque pixels and **1,273 unique colors** — a pixel-to-color ratio of ~1.2, i.e. barely any color reuse at all. Even the most visibly "blocky" roster fish, `hammer.png`, only has a ratio of ~3.05. The current `moray.png`, by contrast, was quantized down to a **40-color palette** for ~1,774 opaque pixels — a ratio of ~44, an order of magnitude more aggressive than anything actually in the roster. The roster's "pixel art" look comes from the source art's own flat-shaded rendering style, not from a post-process color-reduction step — that assumption, made two rounds ago, was the root mistake being corrected here.

Asked to confirm direction: user wants to keep the flat-shaded/pixel-art look (not switch to fully smooth/continuous shading) but with a much richer palette than 40 colors — i.e. calibrate quantization aggressiveness to match what the roster actually measures at, not an arbitrary small number.

## What Changes

- Reprocess `assets/fish/moray.png` fully fresh ("from 0") from the already-correct, already-background-removed source (`assets/fish-originals/clean-backups/moray-clean-fullres.png`) and the already-correct square-canvas geometry (both confirmed right in earlier rounds, not being redone) — but with a palette sized to match the roster's actual measured ratio (~3 opaque-pixels-per-unique-color, i.e. roughly 550-700 colors for moray's pixel count), not the 40-color palette used previously.
- Re-derive the outline ring's tone from the image's own darkest edge pixels rather than an arbitrary fixed near-black constant, keeping it a thin 1px border as before (not a complained-about part, kept for roster consistency, but recalibrated alongside everything else since this is a from-scratch pass).
- `reefshark.png` is unaffected — not mentioned by the user this round.
- Replace `assets/fish/moray.png` in place — same filename, same loading path, no code changes.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — asset reprocessing only, no gameplay or rendering-code behavior change; see `skip_specs: true`)

## Impact

- `assets/fish/moray.png`: replaced in place.
- No `.ts` source changes.
