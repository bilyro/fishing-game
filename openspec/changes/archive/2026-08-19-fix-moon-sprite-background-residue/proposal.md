## Why

`assets/sky/moon.png` (from `single-moon-sprite`) has a real background-removal bug: its bottom-left corner is almost entirely leftover opaque near-white background instead of transparent. Checked programmatically — the top-left, top-right, and bottom-right corners are 100% transparent as expected for a circular sprite inscribed in a square canvas, but the bottom-left corner is only 6% transparent (94% still opaque). Visually this shows as a solid white patch bleeding out past the moon's own black outline. The quick one-off processing script used to produce this file didn't get the same careful per-file tolerance diagnosis and corner-symmetry verification that earlier sprite-processing sessions in this project used (and caught real bugs with).

## What Changes

- Reprocess `assets/sky/moon.jpeg` (the raw source, already in the repo, untouched) into a clean `assets/sky/moon.png` with the leftover background fully removed.
- No code changes — `assets.ts`/`render-scene.ts` already reference `moon.png` by path; this only fixes the file's content.
- Verify with the same objective check that caught the bug: alpha-channel corner-symmetry (all four corners of the square canvas should be fully transparent for a centered circular sprite), not just a visual glance.
- Use an agent to do the reprocessing + verification, since it's a mechanical, well-specified task with an established pipeline.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — asset content fix, no gameplay or code behavior change; see `skip_specs: true`)

## Impact

- `assets/sky/moon.png`: reprocessed in place (same filename, same path referenced by code).
- No `.ts` changes.
- `assets/sky/moon.jpeg` (raw source) untouched.
