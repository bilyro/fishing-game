## Why

Confirmed by loading the game and opening the LOGBOOK's CREATURES tab: the last row in each column visibly clips through the panel's rounded bottom corner — its icon extends past the panel's actual bottom edge. This is a real, reproducible layout bug, not a one-off: with the current 33-species roster, `drawLogbookCreatures()` (`src/render.ts:82-132`) computes each column's row spacing (`rowH`) to fit exactly between `rowsTop` and `rowsBottom`, but `rowsBottom` is only 6px above the panel's bottom border — far less than the vertical space an icon or its idle bob animation actually needs (icons can be up to `rowH * 1.05` tall, i.e. roughly half that in each direction from the row's center, well over 6px). The same undersized-margin problem exists at the top, though it's currently masked because the header text happens to leave enough incidental clearance.

## What Changes

- Rework the row-layout math in `drawLogbookCreatures()` so the vertical space reserved for row centers (`rowsTop`/the row-spacing formula) accounts for the actual maximum extent an icon can reach — including its idle bob animation — above and below its row center, not just a fixed small buffer. This must hold for any roster size, including the current 33 species and any species added later (the existing code already anticipates a growing roster; the containment guarantee it's missing needs to hold too).
- No visual change intended for the common case (today's roster already mostly fits) — this fixes the specific clipped last-row case and makes the guarantee correct going forward instead of accidentally-close.
- Scope: the CREATURES tab list only. The TANK tab already clips to its panel bounds (`ctx.clip()` in `drawLogbookTank()`) and isn't affected by this bug.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — internal layout/rendering fix, no new player-facing capability or data change; see `skip_specs: true`)

## Impact

- `src/render.ts`: `drawLogbookCreatures()` row-layout math changes.
- No asset changes, no other files.
