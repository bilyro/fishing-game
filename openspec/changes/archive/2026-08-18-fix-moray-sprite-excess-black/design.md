## Context

Source: `assets/fish-originals/clean-backups/moray-clean-fullres.png` (860×449, background-removed, content-cropped — confirmed correct, untouched by this change). The prior round (`fix-moray-reefshark-sprite-style`) fixed the square-canvas/aspect-ratio bug and added a roster-matching outline; both of those are confirmed correct and out of scope here. This change targets only the interior-shading darkness regression the user flagged.

Measured facts:
- At full resolution, the source's dark camouflage-line pixels (luminance <20) are only ~15% of body pixels, spread across 4,743 distinct colors — a nuanced gradient, not flat black.
- Plain resize to 96px tall (no quantization) already darkens this: LANCZOS produces ~9.7% near-black (lum<20) pixels, BOX ~9.5%, BILINEAR ~6.1% — bilinear is measurably gentler on this specific fine, high-contrast repeating pattern.
- The current shipped file (LANCZOS resize + 27-color MEDIANCUT quantization + reserved near-black outline `[8,20,15]`) has that single outline color alone covering 15.4% of opaque pixels, with several adjacent quantized bins (`[24,42,21]`, `[18,35,16]`, `[19,39,18]`, `[13,33,13]`) nearly as dark — outline and interior shading are no longer visually separable, which is what reads as "a lot of black."

## Goals / Non-Goals

**Goals:**
- Interior camouflage shading reads as dark-green/charcoal detail, visually distinct from the outline ring, closer to the full-resolution source's actual tonal balance.
- Keep the square canvas, correct padding, and outline-ring convention from the prior round — this is a targeted tonal fix, not a redo of those already-correct decisions.

**Non-Goals:**
- Not touching `reefshark.png` — not flagged, and its own quantization used a different, already-distinct tonal family.
- Not touching background removal, canvas sizing/padding, or the outline ring's existence/thickness — only how dark the interior fill is allowed to get.
- Not building a general reusable tool.

## Decisions

1. **Switch the final resize filter from LANCZOS to BILINEAR** for this specific source. Measured to produce meaningfully fewer near-black pixels pre-quantization (6.1% vs 9.7%) on this fine, high-contrast repeating maze pattern — LANCZOS's ringing accentuates the dark/light alternation into harder dark clusters at this scale, bilinear smooths across it instead.
2. **Compute the outline ring mask first (as its own pixel set via binary erosion of the alpha silhouette), and quantize/floor the interior separately from it.** Concretely: after alpha binarization, take the outermost ~1px ring as "outline" (reserved near-black, unchanged), and treat everything else as "interior." Apply quantization to the interior only, then enforce a luminance floor (remap any interior pixel below roughly luminance 30 up to the nearest palette color at or above that floor) so no interior pixel can land as dark as the outline color. This directly targets the root cause — outline and interior sharing the same dark bin — rather than just generically "using more colors."
3. **Widen the interior quantization palette modestly** (e.g. ~32-40 colors instead of 27) so the luminance-floor remap has enough nearby bins to land on without visibly banding/flattening the camouflage pattern into fewer distinguishable shapes than before.
4. **Always visually verify against both the full-resolution source and the previous (too-dark) shipped version**, zoomed, side by side — not just a luminance-histogram number — before finalizing, consistent with this whole saga's repeated lesson that automated metrics alone have missed real problems every time they were trusted in isolation.

## Risks / Trade-offs

- [Risk] Raising the interior luminance floor could wash out real dark detail (the maze pattern's own dark lines are part of the intended camouflage look, not universally wrong). → Mitigation: floor is a modest lift (~30 luminance, not e.g. 60+), calibrated by comparing the result against the full-resolution source's actual dark-pixel fraction (~15%) rather than eliminating dark pixels entirely — the goal is distinguishing outline-from-interior and reducing the *excess* darkness introduced by resize/quantization aliasing, not removing all shading contrast.
- [Risk] This is the third processing pass on this specific file this session; each pass risks a new, different regression. → Mitigation: source and every already-correct prior decision (background removal, canvas padding, outline presence) are explicitly left untouched — only the resize filter and interior color-floor logic change, keeping the diff narrow and easy to reason about.
