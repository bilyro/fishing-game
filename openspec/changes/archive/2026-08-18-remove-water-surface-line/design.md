## Context

See proposal.md - Why. The block to remove is `render-scene.ts`'s
`drawWater()`, the "Animated surface" comment through its closing
`ctx.stroke()` (currently the last statement in that function).

## Goals / Non-Goals

**Goals:**
- Remove the stroke with no other visual or behavioral change to
  `drawWater()` (gradient, texture, caustics, scenery all untouched).

**Non-Goals:**
- No replacement effect at the water's top edge — this is a straight
  removal, not a redesign.

## Decisions

- Delete the block outright rather than gating it behind opacity/time-of-day
  logic, per the user's explicit choice (remove entirely, not "make subtle"
  or "tint by time of day").

## Risks / Trade-offs

- [Risk] None expected — nothing else in the codebase reads state derived
  from this stroke (it's drawn last in `drawWater()`, purely visual, no
  side effects).
