## Why

The session-challenge chips (`CHAL_CHIP`, `render-hud.ts`) sit at a fixed `y: 186` — a position chosen before the dock and fisherman grew into their current size/position over several recent changes. Per the user's screenshot, the chips now visually collide with the fisherman standing on the dock, exactly the risk `reposition-angler-and-fix-challenge-text-overflow`'s design.md flagged as "accepted, not fixed" and asked to be verified rather than assumed — it's now clearly a real problem, not just a theoretical one.

## What Changes

- Move the challenge chips down, below the dock's bottom edge, instead of overlapping the fisherman — same left column (`x: 30`, unchanged, preserving the existing clearance reasoning around the steering pad and cast-preview arc for that x position), just a lower `y`.

## Capabilities

### New Capabilities
(none — a position tweak; see `skip_specs: true`)

### Modified Capabilities
(none — no capability-spec-level behavior changes)

## Impact

- `src/render-hud.ts`: `CHAL_CHIP.y` moved down, below the dock's bottom edge (`CONFIG.WATER_TOP - 34 + 91`, the dock's current footprint) and clear of the steering pad below it (`PAD.y = CONFIG.VH - 214`).
- No changes to `CHAL_CHIP.x`, chip size, or the ellipsis-truncation logic from the previous change — only where the chip stack sits vertically.
