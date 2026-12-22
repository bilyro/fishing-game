## Context

See `proposal.md` - Why. Relevant fixed vertical extents on the left side of the screen (`CONFIG.VH = 720`):
- The fisherman's sprite spans `y: 108–216` (`ANGLER_POSE.y` to `+destH`).
- The dock spans `y: 216–307` (`CONFIG.WATER_TOP - 34` to `+91`, its current footprint after `shrink-dock-and-fix-script-caching`).
- The steering pad (`PAD`, `input.ts`) spans `y: 506–704` (`PAD.y = CONFIG.VH - 214` through 3 rows of 62px cells with 6px gaps), `x: 40–238`.
- `CHAL_CHIP` currently sits at `y: 186`, two chips tall (`h: 38`, `gap: 6`) — `y: 186–268` — squarely inside both the fisherman's sprite and the dock.
- Lure-status text (`"m deep"`/`"m out"`/`"TAP: jig"`) is positioned relative to `state.hook.x/y` (wherever the player casts), not this fixed column — the nearest a lure can land is `CONFIG.CAST_MIN_X = 400`, well clear of `x: 30–206`, so it can never land in this column.

That leaves `y: 307` (dock bottom) to `y: 506` (steering pad top) — a clear 199px vertical gap in the same `x: 30` column — unused by anything else.

## Goals / Non-Goals

**Goals:**
- Move the two-chip stack into that clear gap, with comfortable margin on both sides, not just barely fitting.

**Non-Goals:**
- Not changing `CHAL_CHIP.x`, chip width/height, or the ellipsis-truncation logic — this is a pure vertical repositioning.
- Not re-deriving the horizontal (x) clearance reasoning (steering pad, cast-preview arc, reel panel) — unaffected by a y-only change.

## Decisions

- **`CHAL_CHIP.y`: 186 → 330.** Two chips then span `y: 330–412` (`330` to `330 + 38 + 6 + 38`), leaving 23px clear above (below the dock's 307 bottom edge) and 94px clear below (above the pad's 506 top edge) — comfortable margin on both sides, not a tight fit.

## Risks / Trade-offs

- [Risk] `y=330` is computed from the dock/pad's current fixed extents — if either moves again in a future change, this could need re-checking → Mitigation: the gap is large (199px) relative to the 82px the chips need, so it should tolerate modest future adjustments to either boundary without a collision.
