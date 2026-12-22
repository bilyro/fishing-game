## Why

Follow-up to `image-based-angler-sprite`. Two real problems, confirmed by actually inspecting the current rendering (not guessed from the code):

1. **The fisherman is a single static frame** — no animation at all, even though the sprite sheet already shipped with a 4-frame idle cycle (`assets/angler.png` is the whole strip; only frame 1 is drawn today).
2. **The rod looks broken.** The game's own dynamically-drawn rod (a thick, flat gray-tan curve, `lineWidth: 5`, color `#c9b391`) currently starts at `handX/handY` — a point tuned for the *old* vector figure's grip, not this sprite. That point sits well before the sprite's own baked-in golden rod ends, so the two rods run alongside each other for a stretch: different colors, wildly different widths (a thick flat curve next to a thin pixel-art line), reading as two separate, badly-aligned rods instead of one. Pixel-measuring the actual sprite (`ctx.getImageData()`, not eyeballing) found the sprite's own rod tip at a precise pixel per frame — the fix is to start the game's rod exactly there instead, so the two connect at a single point rather than overlapping.

## What Changes

- Animate the fisherman through the sprite sheet's existing 4 idle frames (~6fps, no new asset needed — they're already in `assets/angler.png`), replacing the current single static frame.
- Move the game's dynamic rod's start point (`handX`/`handY`) from the old grip-based estimate to the sprite's actual measured rod-tip pixel, looked up per animation frame (the tip shifts a few pixels frame to frame) — this removes the overlap entirely instead of trying to make two overlapping rods match.
- Thin the rod stroke (`lineWidth`) down from `5` to better match the sprite's own thin pixel-art rod's proportions.
- Warm the default "Classic" rod color (`ROD_COSMETICS[0]`) closer to the sprite's own golden rod tone, so the color doesn't jump at the handoff point. The other five achievement-unlocked cosmetic colors are left as deliberately distinct trophy colors, not touched.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — no capability-spec-level behavior changes; see `skip_specs: true` in `.openspec.yaml`)

## Impact

- `src/render-scene.ts`: `drawAngler()` cycles through 4 source frames instead of always frame 1; `ANGLER_POSE.handX`/`handY` become a per-frame lookup instead of one fixed pair; `ctx.lineWidth` for the rod stroke reduced.
- `src/config.ts`: `ROD_COSMETICS[0]` ("Classic")'s `rodColor` updated.
- No changes to `state.ts`, `update.ts`, or any gameplay logic — the rod's actual tip position (`CONFIG.ROD_X`/`ROD_Y`, where casts/hooks originate) is untouched; only where the *drawn* rod curve starts changes.
