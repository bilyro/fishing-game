## Why

`assets/fish/` has 34 PNG sprites (species plus junk-catch items like `boot.png`/`can.png`) accumulated across this whole project's history, each added individually whenever a new creature was introduced. Every other asset category in this project (dock, angler, lakebed rocks/seaweed, water texture, mountains, clouds) has already hit and been fixed for the same recurring bug class: AI-generated source images faking transparency with a checkerboard pattern baked into fully-opaque pixels, or leaving a translucent white/light "halo" around the silhouette from imperfect background removal. The fish roster has never had a systematic pass — only individual fish were ever touched when a specific bug was reported, so there's no confidence the other 30+ are actually clean.

## What Changes

- Programmatically audit all 34 files in `assets/fish/` for two failure signatures, reusing the detection logic already proven this project (flood-fill background removal, trapped-island checks, partial-alpha halo scans):
  1. Fully-opaque pixels matching a white/light background tone (the "fake checkerboard baked into JPEG" failure mode).
  2. Partially-transparent edge pixels whose *color* is white/light-tinted rather than matching the adjacent opaque silhouette color (the "translucent halo left by imperfect background removal" failure mode) — distinguished from ordinary, correct anti-aliasing, which also produces partial-alpha edge pixels but tinted toward the sprite's own color, not white.
- For any sprite that fails either check: clean it with the same flood-fill removal pipeline used for every prior asset this session (border-tone detection, graduated-tolerance growth passes for soft edges, trapped-island removal for enclosed background pockets).
- Run the audit in parallel across multiple agents (batches of the 34 files) to get through the full roster quickly, per the user's request.
- Once fixes are applied, an independent agent re-audits the *entire* roster (not just the files that were flagged/fixed) — guards against the audit itself missing something, not just against the fix step.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — asset cleanup, no gameplay or rendering-code behavior change; see `skip_specs: true`)

## Impact

- `assets/fish/*.png`: in-place replacement only for files that fail the audit — clean files are left untouched.
- No changes to any `.ts` source file — `drawImage()` rendering doesn't care about how a PNG got its alpha channel, only that it's correct.
