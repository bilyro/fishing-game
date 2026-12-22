## 1. Process the new source

- [x] 1.1 Background removal on `assets/fish-originals/moray.jpeg` via border-tone flood-fill (k=12, tol=12→30 over 5 growth passes, plus a trapped-island pass — removed only 1 small island, confirming this source's flat white background was much simpler to strip than any prior checkerboard source). Visually verified over mid-gray: clean edges, no white halo, no lost detail.
- [x] 1.2 Saved full-resolution, background-removed result (1303×370) to `assets/fish-originals/clean-backups/moray-clean-fullres.png`, replacing the old one.
- [x] 1.3 This source's content aspect ratio (3.52 — a much more pronounced S-curve pose than the old source's 1.92) makes the width-90%/height-40-46% dual target unreachable simultaneously (same tension hit on `reefshark.png` last round, worse here). Prioritized width fill (88.1%, in range) on a 160×160 canvas; height fill landed at 25% — lower than `eel.png`'s 41%, a direct consequence of this pose's wider horizontal footprint, not a processing defect. Flagged for the user's visual check (see note below).
- [x] 1.4 Resized with LANCZOS (tested against BILINEAR — this source doesn't have the old source's fine-noise-aliasing problem, so LANCZOS's sharper detail preservation looked better; picked by direct visual comparison, not assumption), no color quantization applied.
- [x] 1.5 Result: 2,703 opaque px, 2,208 unique colors, ratio **1.22** — matches `eel.png`'s 1.2 almost exactly, i.e. genuinely rich, unflattened color detail.
- [x] 1.6 The source's own line art already has a clean, consistent dark outline — no separate outline-ring injection was needed or added this time (unlike every prior round on the old source).
- [x] 1.7 Saved to `assets/fish/moray.png`, 160×160 square.

**Note for the user:** rendered at equal scale against `eel.png` for comparison, this moray reads visibly thinner-bodied (its S-curve pose spreads the same body over a wider horizontal span without adding thickness) — likely a genuine consequence of the new art's pose, not a bug. Flagging rather than "fixing" since it wasn't something automated checks can judge — if it looks too small/thin in actual play, a small `visualScale` bump (the mechanism already exists in `config.ts` for exactly this) would be a one-line follow-up.

## 2. Verify

- [x] 2.1 `npm run build` clean. Served locally, asset returned HTTP 200.
- [x] 2.2 Zoom-cropped and compared against the source image and against `eel.png` at equal scale.
- [x] 2.3 Shown to the user below.
