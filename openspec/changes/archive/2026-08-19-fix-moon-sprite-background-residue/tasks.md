## 1. Reprocess the moon sprite

- [x] 1.1 Diagnosed background tones across the source `moon.jpeg`, including the bottom-left region specifically. Hypothesis about a lighting/gradient anomaly there was disproven — the bottom-left region had the exact same checkerboard tones as everywhere else. Real cause: the prior one-off script's `tol` was simply too tight to fully flood-fill that corner. Measured the actual safety margin (full removal at `tol=25`, content-safe up to `tol=28`, catastrophic breach at `tol=29`) before picking parameters.
- [x] 1.2 Reprocessed into `assets/sky/moon.png` using `tol=24, max_tol=32, growth_iters=6`, fully removing the leftover bottom-left background while keeping crisp NEAREST-resized edges and crater shading intact.

## 2. Verification

- [x] 2.1 Corner-symmetry check: all four corners now measure 1.00 transparent (was TL=1.00, TR=1.00, BR=1.00, BL=0.06 before) — independently re-verified.
- [x] 2.2 Visual check (120x120 and 6x zoom) confirms a clean circular silhouette, four craters, black outline, no white residue, no over-eaten content — independently re-verified.
- [x] 2.3 `npm run build` clean.
- [x] 2.4 Live in-browser check: forced night, moon renders with clean circular silhouette, no white patch artifact; forced day, sun renders fine with no moon visible.
