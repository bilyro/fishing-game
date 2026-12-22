## 1. Source images (you)

- [x] 1.1 Supplied: `assets/fish-originals/moray.png` (1024×1024, fully opaque with a fake checkerboard baked in, same pattern as every prior asset — different filename than suggested but unambiguous).
- [x] 1.2 Supplied: `assets/fish-originals/reefshark.png` (1024×1024, same fake-checkerboard pattern).

## 2. Process (me, once supplied)

- [x] 2.1 Verified: both fully opaque (alpha=255 everywhere), no real transparency, as expected.
- [x] 2.2 Background removal: k=16 border-tone detection, graduated-tolerance growth passes, trapped-island pass (removed 122 islands on moray — matches the blotchy/watermark-textured checkerboard visible in the source — and 43 on reefshark, whose checkerboard was cleaner).
- [x] 2.3 Full-resolution background-removed result saved to `assets/fish-originals/clean-backups/` before any further processing — durable, in the project, not job-scratch temp.
- [x] 2.4 **No additional noise-cleanup pass was needed or run.** Unlike the prior damaged version (built by repeatedly reprocessing an already-small, already-multiply-touched sprite), this is a single pass on a clean, never-before-processed, high-resolution source — the border-flood-fill + trapped-island removal alone produced a clean result. Checked for leftover non-main connected components anyway (moray: 11, reefshark: 9) — every single one visually confirmed as **legitimate art** (both sprites' own outline strokes, naturally broken into short segments by the pixel-art style + anti-aliasing during downscale — e.g. moray's jagged dorsal ridge, reefshark's belly contour), not background noise. None were touched, avoiding a repeat of the exact mistake that damaged the previous version.
- [x] 2.5 Downscaled with LANCZOS (not nearest-neighbor — source is a >10x reduction from 1024px, which would alias badly with nearest-neighbor) to moray 96px-tall / reefshark 160px-tall, matching prior working dimensions. The game's existing `imageSmoothingEnabled=false` + nearest-neighbor upscale at render time keeps the result crisp in-game regardless of how the downscale itself was done.

## 3. Verify

- [x] 3.1 Visual zoom check on both, composited over solid mid-gray: full body/head/fin detail intact on both, no gaps, no perforation, no background remnants visible.
- [x] 3.2 Programmatic checks: 0 opaque checkerboard-remnant pixels on moray; 3 on reefshark, investigated and confirmed to be the shark's own teeth (light beige, coincidentally matched the "light/desaturated" heuristic) — a textbook false positive, left untouched. "Far partial-alpha" metric flagged both (expected — this metric is known to false-positive on sprites with rich internal multi-tone detail, established during the moray repair). All flagged non-main components individually visually confirmed as real art, not noise (see 2.4).
- [x] 3.3 `npm run build` clean. Served locally, both assets return HTTP 200, no console errors.
- [x] 3.4 Ready for the user's own look — screenshots below; only the user can judge whether this is actually the improvement they wanted.
