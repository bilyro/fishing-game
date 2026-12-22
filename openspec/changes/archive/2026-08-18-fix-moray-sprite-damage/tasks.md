## 1. Restore and re-clean

- [x] 1.1 Copied `moray.png`'s content from the pre-fix backup, overwriting the damaged `assets/fish/moray.png`.
- [x] 1.2 Re-ran background noise detection with a distance-from-silhouette-gated method. First attempt (flat 8px dilation "protected zone") was too conservative and left ~103 background specks untouched; recalibrated using per-component minimum-distance-from-core (real detail components measured ≤2.24px from the core, genuine noise started at 2.83px — clean separation, threshold set at 2.5). Removed 44 components / 358px on that pass; 2 small stray components (22px total) at distances 2.0–2.24 slipped through the threshold on close inspection — visually confirmed as genuine noise (isolated gray/tan specks, not detail) and removed directly.
- [x] 1.3 Confirmed via pixel-diff: zero opaque pixels changed color from the backup (no body content damaged) — only fully-transparent, previously-noise pixels were touched.

## 2. Verify

- [x] 2.1 Diffed the re-cleaned file against the pre-fix backup: 380 total pixels differ, all confirmed removed-noise (gray/tan color signature matching the confirmed speck locations); zero color changes on any opaque pixel.
- [x] 2.2 All three known signatures re-checked on the final file: exactly 1 connected component (both `alpha>10` and `alpha>0` thresholds), zero opaque pixels with altered color. One raw "far partial-alpha" metric (296px) initially looked concerning but traced to reusing an opaque-255-only distance check that isn't well-suited to this file's intricate multi-tone linework (286 of those 296 are legitimate detail pixels within the single connected component; the other 10 turned out to be a labeling artifact in the check script itself, not real pixels outside the sprite — re-verified with a corrected component count showing exactly 1 component covers everything).
- [x] 2.3 Visual side-by-side (damaged / fixed / pristine-backup, composited over mid-gray): fixed version's body art is pixel-identical to the pristine backup's body art, with the backup's background specks correctly absent. Damaged version's perforated head/neck detail clearly visible by contrast.
- [x] 2.4 `npm run build` clean. Served locally, `moray.png` returns HTTP 200, no console errors.
- [x] 2.5 See the before/fixed/backup comparison — visual evidence, not just a written claim.
