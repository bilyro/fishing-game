## Context

See proposal.md for the diagnosis. Current state (`render-scene.ts`):

- `ANGLER_FRAME = { sx: 0, sy: 0, w: 60, h: 60 }` — always frame 1 of the 4-frame strip in `assets/angler.png` (240×60px total, 60×60 per frame).
- `ANGLER_POSE = { x: 70, y: <computed>, handX: 126, handY: 167 }`, `ANGLER_DRAW_SCALE = 1.8` — the sprite draws at 108×108px on screen.
- `drawDock()` strokes the game's own rod from `(handX, handY)` through a fixed control point to `(CONFIG.ROD_X, CONFIG.ROD_Y)`, at `lineWidth: 5`, colored by `currentRodCosmetic(state.rodCosmetic).rodColor`.
- Direct pixel measurement (`ctx.getImageData()` on an offscreen canvas, scanning for the sprite's bright rod-tip highlight — not eyeballed) found the tip's source-pixel position in each of the 4 frames:

  | frame | tip (source px) |
  |---|---|
  | 0 | (48, 17) |
  | 1 | (49, 17) |
  | 2 | (51, 20) |
  | 3 | (50, 18) |

  Converted to virtual-canvas space via `ANGLER_POSE.x + tipX × ANGLER_DRAW_SCALE`, `ANGLER_POSE.y + tipY × ANGLER_DRAW_SCALE`.

## Goals / Non-Goals

**Goals:**
- Get the existing 4-frame idle cycle animating — no new asset, no new capability, just using what's already loaded.
- Make the game's own rod look like one continuous object with the sprite's rod, not two overlapping ones — by starting it exactly where the sprite's rod ends, not by trying to visually reconcile an overlap.

**Non-Goals:**
- Not adding new animation states (cast/reel/catch sprites from the original pack) — this is still just the idle cycle, per `image-based-angler-sprite`'s own non-goal of not building a general animation-state system.
- Not re-deriving `CONFIG.ROD_X`/`ROD_Y` or any cast/hook physics — those are gameplay-relevant and untouched; only the *drawn* rod's start point changes.
- Not touching the five achievement-unlocked rod cosmetic colors — only the default "Classic" one, which is what every new save starts with and what most players will actually see next to the sprite.

## Decisions

**1. Per-frame hand/tip lookup, not a single fixed point.** The measured tip position shifts a few pixels between frames (a natural consequence of the idle bob). A single averaged `handX`/`handY` would leave a small but real gap or overlap in whichever frames deviate most from the average. Since the exact per-frame values are already measured, use them directly — a 4-entry lookup array indexed by the current animation frame, not meaningfully more code than a fixed pair.

**2. Animation rate: ~6fps (`Math.floor(state.time * 6) % 4`).** Matches typical pixel-art idle-cycle pacing — fast enough to read as alive, slow enough not to look frantic on a small, mostly-still figure. `state.time` already drives every other idle animation in this file (sway, caustics, clouds), so this reuses the existing "derive everything from state.time, no per-entity animation clock" convention rather than introducing one.

**3. Rod width and color are tuned together, once, by eye, after the tip-alignment fix lands.** The exact new `lineWidth` and `Classic` color are decided during apply by rendering and comparing against the sprite directly — matching every prior visual-tuning decision this session, not guessed here. The proposal's direction (thinner, warmer) is fixed; the exact numbers aren't.

## Risks / Trade-offs

- **A per-frame handoff point means the rod's base subtly shifts as the idle animation plays** — this is intentional (decision 1) and should read as the rod moving naturally with the hand, not as a glitch; confirm this visually rather than assuming, since a shift that's too large could look like a jitter instead.
- **Thinning the rod stroke changes its look during an active fight too** (the same stroke draws the bent rod during a catch), not just at rest — confirm it still reads clearly under tension (`state.rodBend` near 1), not just in the idle pose this change is primarily fixing.
