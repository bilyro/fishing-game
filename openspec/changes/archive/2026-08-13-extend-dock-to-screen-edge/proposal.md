## Why

The dock/angler are drawn anchored to a fixed virtual x=0. On a non-16:9 window, `extend-backdrop-scene-into-bars` already extends the sky/water/hills seamlessly into the resulting side bar — but the dock itself still starts at the old fixed position, leaving a visible band of plain (if seamless) open water between the true left edge of the screen and where the dock/fisherman actually begin. The player wants the dock to hug the real screen edge instead, so that gap disappears.

## What Changes

- The dock sprite and the angler's on-dock position shift left to start at the actual visible left edge of the window (using the same `worldBounds()` helper the backdrop extension already computes), instead of a fixed virtual x=0. On an exact-16:9 window this is a no-op (the visible edge already is x=0); on a wider window, both move left by however wide the left bar currently is.
- **Explicitly NOT changed**: `CONFIG.ROD_X`/`CONFIG.ROD_Y` (where the line actually leaves the rod and the cast begins), fish spawn ranges, the cast-power/distance HUD math, or anything else gameplay-facing. Those all stay exactly where they are today. Only the dock's and angler's *visual* position moves — the fishing rod itself is drawn as a (possibly longer) curve connecting the now-shifted hand position to the same fixed cast-origin point it always used, the same way it already bends during a fight. This keeps casting feel and fish placement identical on every window size; only the cosmetic "empty water before the dock" gap is fixed.
- The dock draw call moves outside the render pipeline's existing fish/HUD clip (added by `fix-pillarbox-fish-leak`) so it isn't cut off when its new position lands left of virtual x=0 — sandwiched so fish (still clipped, unaffected) keep drawing underneath it and the line/hook/HUD (still clipped) keep drawing on top of it, same visual stacking as today.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual repositioning only, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/render-scene.ts`: `ANGLER_POSE.x` becomes a per-frame value (`worldBounds().left + 110`) instead of a fixed constant; `drawDock()`'s sprite `drawImage` x-anchor becomes `worldBounds().left` instead of `0`.
- `src/render.ts`: `render()` — `drawDock()` moves out of the existing entity clip into its own unclipped spot between two separately-scoped clip blocks (fish before it, everything else after), preserving today's draw order/stacking.
