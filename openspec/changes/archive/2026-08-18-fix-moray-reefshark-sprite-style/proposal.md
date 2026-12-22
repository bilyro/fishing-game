## Why

`moray.png` and `reefshark.png` (redone from the user's own originals in `redo-moray-reefshark-from-originals`) still don't look right: the user reports the moray looks off again ("more px where take than needed" — visibly distorted) and that both fish's icons don't match the art style of every other fish in the logbook. Investigation found two concrete, root-caused problems, not vague dissatisfaction:

1. **Aspect-ratio distortion.** `moray.png` is 184×96 (1.92:1) and `reefshark.png` is 378×160 (2.36:1) — the only two non-square files among all 33 real fish sprites in `assets/fish/`. `drawCreatureSprite()` (`src/render-creatures.ts:101`) always draws a sprite into a forced-square `L×L` box (`ctx.drawImage(img, -L/2, -L/2, L, L)`), which every other sprite satisfies by being square itself. A non-square source gets squashed to fit — that's the visible distortion.
2. **Art-style mismatch.** Zoomed pixel inspection shows every other roster sprite (checked: `hammer.png`, `tigershark.png`) uses genuinely blocky pixel art — flat color bands, hard-edged stair-step boundaries, no gradients. The redone `moray.png`/`reefshark.png` retain smooth, anti-aliased, gradient-shaded detail from the high-res source (produced by the prior LANCZOS-only downscale), which reads as a different, more "photoreal" style next to the rest of the logbook.

## What Changes

- Reprocess `assets/fish/moray.png` and `assets/fish/reefshark.png` from the already-saved full-resolution clean backups (`assets/fish-originals/clean-backups/*-clean-fullres.png`, background already removed — no need to redo that step):
  - Recrop/pad to a **square** canvas (matching the convention every other sprite follows), with the fish content filling roughly the same ~40-50% fraction of the canvas observed on comparable-shape sprites (e.g. `hammer.png`, `tigershark.png`, `napoleon.png`), instead of a tight non-square bounding-box crop.
  - Re-derive the final sprite with a **blocky pixel-art shading pass** (color quantization/posterization + hard-edged resize) instead of a plain smooth LANCZOS downscale, so flank/body shading reads as flat color bands with hard edges like the rest of the roster, not a smooth gradient.
- Each fish is reprocessed independently by its own agent (moray and reefshark have unrelated source art and don't share any state), so both run in parallel.
- Replace `assets/fish/moray.png` and `assets/fish/reefshark.png` in place — same filenames, same loading path, no code changes.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — asset reprocessing only, no gameplay or rendering-code behavior change; see `skip_specs: true`)

## Impact

- `assets/fish/moray.png`, `assets/fish/reefshark.png`: replaced in place.
- No `.ts` source changes.
