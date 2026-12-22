## Context

`assets/sky/moon.png` was produced by a quick one-off script (not the more careful per-file diagnosis a parallel agent used for the earlier two-phase moon sprites, which explicitly measured border-tone vs. content-tone separation before picking tolerances). The result: most of the background was correctly flood-filled to transparent, but a large contiguous region in the bottom-left corner of the 120×120 canvas was left fully opaque — confirmed via `alpha[-15:,:15]==0`, which is only 6% true, vs. 100% for the other three corners. Visually this reads as a solid white patch outside the moon's black outline.

Likely cause: the background-removal flood-fill grows from the image border inward through tolerance-relaxation passes and a trapped-island cleanup that only sweeps small (≤1% of image area) leftover regions — if the bottom-left corner's checkerboard tone in the *source* JPEG had a subtle gradient/lighting difference (e.g. a soft vignette or shadow baked into the AI-generated source) pushing it outside the tolerance window used, the flood-fill would stop short there, and since the leftover blob is large (not a small trapped island), the cleanup pass wouldn't sweep it either — it would just get carried through to the final crop as content.

## Goals / Non-Goals

**Goals:**
- `moon.png`'s background is fully transparent outside the moon's own silhouette, verified objectively (corner-symmetry check), not just eyeballed.
- No regression to the moon's own coloring, crater shading, or crisp pixel-art edges from the working reprocess.

**Non-Goals:**
- No new source image, no re-generation — the existing `moon.jpeg` source is fine, this is a reprocessing/tolerance fix, not an art-quality issue.
- No code changes.

## Decisions

**Diagnose per-region tolerance before reprocessing, don't reuse the same blind settings.** Sample border/background tones from multiple regions of the source (not just corners assumed uniform) and measure actual distance to genuine moon-body content, the same diagnostic discipline used for the star-sparkle sprite's high-risk white-on-light-checkerboard case. If the bottom-left region's background tone differs from the rest, either widen `max_tol` enough to safely cover it (checking it still doesn't reach into real moon-body colors) or run a targeted second pass seeded from that specific region.

**Verify with the corner-symmetry check, not a visual pass alone.** A circular sprite centered in a square canvas should have all four corners fully transparent; checking `(alpha[corner] == 0).mean()` for a small sample in each of the four corners and requiring all four to be at or near 1.0 is a cheap, objective, automatable check that would have caught this bug immediately — use it as the actual pass/fail gate, not just "does it look okay."

**Delegate to an agent**, per the user's explicit request — this is a mechanical, fully-specified task (one file in, one file out, one objective verification check) well suited to delegation for speed.

## Risks / Trade-offs

- [Risk] Widening tolerance to catch the bottom-left region's background could risk eating into the moon's own pale-colored edge pixels if not checked carefully. → Mitigation: the corner-symmetry check plus a visual crop review together catch both failure directions (leftover background AND over-eaten content).
