## Why

The player wants the score/best/combo readout and the daily challenge chips moved from the left side to the right, and the round timer moved from the right to the left — the opposite of today's layout.

## What Changes

- SCORE / BEST / x-COMBO block: moves from left-aligned at `x:32` to right-aligned at `x:CONFIG.VW-32` (mirrors today's TIME position).
- TIME block: moves from right-aligned at `x:CONFIG.VW-32` to left-aligned at `x:32` (mirrors today's SCORE position).
- Challenge chips (the two session-goal pills, e.g. "Catch 4 different species"): move from the left column (`x:30`) to a mirrored right column (right edge at `x:CONFIG.VW-30`), same `y`/size/stacking.
- **Also moving, to avoid a new collision**: the in-fight reel panel (the vertical strain/catch-progress bars shown while reeling) is currently on the right, positioned to stay clear of nothing else being there — once SCORE/BEST/COMBO and the chips move to the right, they'd sit inside that same panel's footprint while reeling. Mirroring the reel panel to the left (where TIME now leaves only a small top strip occupied, same as the panel avoids TIME today) keeps the same "always clear of the readouts" relationship, just flipped. The player didn't ask for this specifically, but leaving the panel on the right would mean the score readout gets covered mid-fight — flagging this now in case a different resolution (e.g. leaving it right and shrinking the moved elements) is preferred instead.
- The steering pad (bottom-left) and center-top text ("M mute · H how to play..." and the season/conditions line) are unaffected — nothing proposed here reaches them.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — HUD layout only, no behavior change; see `skip_specs: true`)

## Impact

- `src/render-hud.ts`: `drawHUD()` (SCORE/BEST/COMBO/TIME anchors and alignment), `CHAL_CHIP`/`chalChipRect()` (x anchor), `drawReelUI()` (panel x anchor, mirrored).
