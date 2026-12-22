## Why

`moray.png` and `reefshark.png` have each been through multiple rounds of automated background-removal/noise-cleanup passes (`pixel-art-rocks-and-seaweed`-era pipeline reused across the whole fish roster, then `audit-fish-sprite-transparency`'s three rounds, then `fix-moray-sprite-damage`'s targeted repair). Moray was confirmed genuinely damaged by that history (fixed in `fix-moray-sprite-damage`) and reefshark was investigated and found unchanged from its own pre-audit state — but the user, comparing the current files against their own originals directly, isn't satisfied with how either looks now. Rather than keep incrementally patching files that have already been touched several times, the user offered to supply the original (pre-any-processing) source images so both can be redone from a clean slate.

## What Changes

- User supplies original, unprocessed source images for the Coral Moray and Reef Shark (any format — same as every other asset this project has used).
- Both are run through the background-removal pipeline fresh, informed by everything learned across the whole fish-sprite saga (see design.md) — not a repeat of any of the specific mistakes already made (over-aggressive connected-component noise removal that can eat fine linework; distance thresholds that need per-file calibration, not a fixed constant; verify against a real image, not just automated heuristics).
- Replace `assets/fish/moray.png` and `assets/fish/reefshark.png` in place — same filenames, same loading path, no code changes.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — asset replacement, no gameplay or rendering-code behavior change; see `skip_specs: true`)

## Impact

- `assets/fish/moray.png`, `assets/fish/reefshark.png`: replaced in place.
- No `.ts` source changes.
