## Context

See `proposal.md` - Why for the root-cause investigation. The original source is still available at `/Users/roman/Downloads/dock.png` (1568×672, the same file `pixel-art-dock` processed) — this reprocesses from that source directly rather than patching the already-downscaled `assets/dock.png`, to avoid compounding quality loss from resizing twice. `fix_transparency.py` (the background-removal script built during `fish-sprite-fallback-system` and reused as-is for `pixel-art-dock`) is still available in the job's tmp directory and needs only parameter changes, not new logic.

## Goals / Non-Goals

**Goals:**
- Fix the float: crop to the content bounding box before resizing, so the drawn image has no wasted transparent margin between its own edges and the actual deck/leg artwork.
- Fix the white specks: widen the background-removal tolerance enough to catch the ~220-226 RGB residual pixels, confirmed safe since the source's actual wood tones never get that close to gray/white.
- Make it visibly bigger: resize to a larger footprint than the old 300×132, preserving the cropped content's own aspect ratio (not stretching it to arbitrary new proportions).
- Keep `ANGLER_POSE.y` and the dock's draw-position formula (`0, CONFIG.WATER_TOP - 34`) unchanged — both already anchor correctly once the image itself has no top padding; only the width/height constants need to grow.

**Non-Goals:**
- Not asking the user for a new/different source image — the original already has everything needed once properly processed.
- Not changing the loading infrastructure (`assets.ts`) — same pattern, same file path.
- Not redesigning the flood-fill/crop pipeline itself — reusing `fish-sprite-fallback-system`'s proven script with different parameters, not new logic.

## Decisions

- **Reprocess from the original 1568×672 source, not the already-shrunk 300×132 file.** Cropping-then-resizing at native resolution avoids a second lossy downscale on top of the first, which would soften pixel-art edges further than necessary.
- **Raise the background-removal tolerance from 40 to ~60.** The residual white specks sit at distance ~45-47 from the two checker reference colors — comfortably closed by 60 — while the brightest actual wood-toned pixel found in the source (174, 133, 89) is a saturated tan, nowhere near gray/white, so there's no risk of this wider tolerance eating into the wood texture the way a similarly wide tolerance risked doing for a few gray-toned fish species. Verify the result the same rigorous way established twice now: `getImageData`/PNG-decode the actual alpha channel, not a visual check, and confirm zero near-white (RGB>200, low saturation) opaque/semi-opaque pixels remain outside the intended wood color range.
- **Crop to the tight content bounding box before resizing**, not after. This is what actually fixes the float — the deck's real top edge becomes the cropped image's y=0, so `drawDock()`'s existing `ctx.drawImage(DOCK_SPRITE, 0, CONFIG.WATER_TOP - 34, W, H)` call places it correctly for any `W`/`H`, with no separate offset math needed.
- **Target size ~450×160** (roughly 1.5x the old 300×132 linear scale, aspect ratio matched to the cropped content rather than forced to a specific number) — a visible, clearly-"bigger" size without dominating the scene (dock width stays under ~35% of the 1280 virtual-width canvas). Treat as a starting point: the exact numbers are easy to tune again after seeing it in the browser, and should be adjusted if it reads as too big/small rather than treated as final.
- **`ANGLER_POSE.y` needs no code change** — confirm this rather than assume it: after the fix, both the dock's draw-y and the angler's feet-y are still independently derived from the same `CONFIG.WATER_TOP - 34` constant, so they stay in sync automatically. If verification shows any residual mismatch, that's a sign the crop wasn't actually tight (still has padding), not a reason to add compensating offset math.

## Risks / Trade-offs

- [Risk] A larger dock footprint might visually crowd the title-screen panels (PLAY / THE DOCK buttons) that overlay this area → Mitigation: those panels are semi-transparent overlays already coexisting with the dock today; verify visually after resizing rather than assume it's fine, and shrink the target size if it reads as cramped.
- [Risk] Tolerance 60 is a judgment call, not derived from a hard boundary — if the source has any subtler light-wood highlight closer to gray than the sampled brightest pixel, it could still get eaten → Mitigation: verify the processed result's actual wood/deck area pixel-by-pixel (not just the background), same rigor as the transparency check, before trusting it.
