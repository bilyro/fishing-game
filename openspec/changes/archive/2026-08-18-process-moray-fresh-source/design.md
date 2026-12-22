## Context

New source: `assets/fish-originals/moray.jpeg` (1408×768, RGB, JPEG). Border-tone check confirms a genuinely flat near-white background (`[255,255,255]` dominant, minor JPEG noise in the 250-255 range) — unlike every prior moray/reefshark source this session, which had a fake checkerboard-transparency pattern baked into a fully-opaque image. This is a materially simpler background-removal case.

Established, still-valid conventions from prior rounds (reused here, not re-derived):
- Square canvas, content width ≈ 90% of canvas width, content height in the ~40-46% band (reference: `eel.png`, same `shape:"fish"` elongated body).
- No forced palette quantization — last round's finding was that a plain resize of genuinely detailed source art already lands in the roster's real measured color-richness range (`eel.png` ratio 1.2, `hammer.png` ratio 3.05); an explicit quantize/posterize step is what caused every "too much black" / "not enough colors" complaint in rounds 2-4.
- Save a full-resolution post-background-removal backup to `assets/fish-originals/clean-backups/` before downscaling.

## Goals / Non-Goals

**Goals:**
- Clean background removal exploiting the simpler flat-background source (generous but not excessive tolerance for JPEG noise).
- Square canvas matching roster convention.
- Preserve the new source's genuine color richness — no quantization step.

**Non-Goals:**
- Not touching `reefshark.png`.
- Not re-deriving the square-canvas fill-ratio convention or reinventing the outline approach — reuse what's already validated, only revisit if the new source's proportions actually require it.

## Decisions

1. **Border-tone flood-fill with a moderate tolerance** (this source's background is flat, so a much smaller tolerance than the checkerboard-source pipeline needed is sufficient and safer — less risk of eating into real body-edge detail).
2. **No quantization/posterization step** — carried forward as a hard lesson from the immediately preceding round, not re-litigated.
3. **Outline**: sample from the new source's own dark tones (same approach as last round — the source already has a strong natural dark outline per the visual, so this may end up nearly a no-op; verify visually rather than assuming).
4. **Recompute the square-canvas target size from this source's own content aspect ratio**, rather than reusing the previous round's exact pixel offsets (which were calibrated to the old source's different crop) — apply the same *ratio* convention (~90% width fill, ~40-46% height fill vs. `eel.png`), not the same literal numbers.

## Risks / Trade-offs

- [Risk] Fifth processing pass on "moray" this session, across two different source images now. → Mitigation: this source is qualitatively different (flat background, real detail) from every prior one, so the same failure modes are less likely; still verify visually against the roster and the user's own screenshots before finalizing, not just by pixel-ratio metrics.
