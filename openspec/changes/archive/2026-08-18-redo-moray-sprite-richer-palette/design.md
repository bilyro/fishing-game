## Context

Source: `assets/fish-originals/clean-backups/moray-clean-fullres.png` (860×449, background-removed, content-cropped — confirmed correct across all three prior rounds, untouched here). Square-canvas geometry (96×96 canvas, ~84×44 content, centered) was fixed in `fix-moray-reefshark-sprite-style` and is also confirmed correct — untouched here. This round only revisits how aggressively color is quantized, and where the outline tone comes from.

Measured facts (this round's key finding):

| file | opaque px | unique colors | px-per-color ratio |
|---|---|---|---|
| `eel.png` (closest reference: same 96×96 canvas, thin body) | 1,531 | 1,273 | 1.2 |
| `marlin.png` | 3,601 | 2,326 | 1.55 |
| `napoleon.png` | 7,767 | 3,659 | 2.12 |
| `tigershark.png` | 6,675 | 2,484 | 2.69 |
| `hammer.png` | 5,655 | 1,852 | 3.05 |
| current `moray.png` (to be replaced) | 1,774 | 40 | 44.4 |

No roster fish comes anywhere close to a 40-color palette. The "pixel art" read comes from the source art's flat-shaded rendering technique itself (confirmed in the prior `fix-moray-reefshark-sprite-style` design doc: resampling `hammer.png` at 2-6x never reproduces it exactly, so it isn't a simple low-res grid either) — not from aggressive palette reduction. The 40-color quantization pass (and, before it, the 27-color one) was the actual mistake, not a stylistic choice that just needed calibration.

## Goals / Non-Goals

**Goals:**
- Palette size proportional to moray's own opaque-pixel count, calibrated against the measured roster ratio (~1.2-3.05 px-per-color) rather than picking an arbitrary small number again.
- Outline ring tone sampled from the sprite's own art rather than an arbitrary hardcoded near-black constant.
- Square canvas, content geometry, and background removal remain exactly as already validated — this round changes only the color-quantization aggressiveness and outline-sampling method.

**Non-Goals:**
- Not switching to a fully unquantized/continuous-gradient look — the user explicitly asked to keep the flat-shaded/banded style, just less aggressively reduced.
- Not touching `reefshark.png`.
- Not re-deriving background removal or canvas geometry — both already correct.

## Decisions

1. **Target palette size ≈ 600 colors** for moray's ~1,774-2,232 opaque pixels (ratio ≈ 3, matching `hammer.png`'s measured ratio — the most conservative/aggressive end of the real roster range, still far richer than the prior 40). This directly answers "you took a lot of colors" with a number grounded in what the actual roster looks like, not a guess.
2. **Keep BILINEAR for the resize step** (kept from the prior round — already confirmed to reduce aliasing-driven darkening on this specific fine maze pattern versus LANCZOS, and with a ~600-color palette the earlier "outline swallows interior shading" risk that motivated the luminance-floor fix is far less likely to recur, but the floor/ring-separation logic is kept anyway as a cheap safeguard).
3. **Sample the outline tone from the image's own darkest edge-adjacent pixels** (e.g. the darkest N percentile among ring-adjacent interior pixels) instead of a fixed literal RGB constant — a from-scratch pass shouldn't re-hardcode a number invented two rounds ago without re-checking it's still appropriate at the new palette size.
4. **Keep the ring/interior separation and luminance floor from the prior round** as a safety net, but expect it to rarely trigger at this palette size — verify by measuring how many interior pixels actually need remapping (should be much lower than the prior round's 41).
5. **Visually verify against the roster references and the user's most recent zoomed complaint screenshot** before finalizing — same standing lesson repeated every round of this saga.

## Risks / Trade-offs

- [Risk] A much richer palette could bring back a version of the very first complaint (distortion aside, "looks too smooth/different from roster") if it reads as too close to continuous shading. → Mitigation: 600 colors at ~1,800-2,200 pixels is still real quantization (ratio ~3, matching `hammer.png` — the most banded-looking roster reference measured), not unquantized; visual check against `hammer.png`/`eel.png` before finalizing will catch this if it happens.
- [Risk] Fourth processing pass on this exact file this session — each pass has introduced a different regression. → Mitigation: every already-validated decision (background removal, canvas geometry, BILINEAR resize, outline-ring separation) is explicitly kept unchanged; only palette size and outline-tone sourcing change, keeping the diff narrow.
