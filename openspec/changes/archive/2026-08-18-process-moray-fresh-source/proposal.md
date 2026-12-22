## Why

Four rounds of reprocessing the old moray source (itself already a small, multiply-downscaled/compressed image) kept running into the same complaint — not enough color detail — because that source simply didn't have much left to preserve. The user generated a genuinely new source image instead (`assets/fish-originals/moray.jpeg`, 1408×768) using a prompt tuned to this game's actual conventions. It's a real improvement: a flat, clean near-white background (not the checkerboard fake-transparency every prior source had) and real tonal gradation in the camouflage pattern rather than a few flat color patches.

## What Changes

- Process `assets/fish-originals/moray.jpeg` from scratch:
  - Background removal via border-tone flood-fill (simpler than prior sources — genuinely flat white background, not a checkerboard, so a modest tolerance suffices).
  - Crop to content, pad into a square canvas matching the roster convention already established and validated (content width ~90% of canvas, height in the ~40-46% band, reference `eel.png`).
  - Resize with no forced color-palette reduction, per the lesson learned last round: a plain high-quality resize of genuinely detailed source art already lands in the roster's real color-richness range (measured: `eel.png` ratio 1.2, `hammer.png` ratio 3.05) without an explicit quantize/posterize step.
  - Save a full-resolution, background-removed backup to `assets/fish-originals/clean-backups/` before downscaling, per this project's standing durability lesson.
- Replace `assets/fish/moray.png` in place — same filename, same loading path, no code changes.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — asset reprocessing only, no gameplay or rendering-code behavior change; see `skip_specs: true`)

## Impact

- `assets/fish/moray.png`: replaced in place.
- `assets/fish-originals/clean-backups/moray-clean-fullres.png`: replaced with a backup derived from the new source.
- No `.ts` source changes.
