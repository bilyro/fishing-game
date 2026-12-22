## 1. Shift the dock/angler position

- [x] 1.1 In `drawDock()` (`src/render-scene.ts`), set `ANGLER_POSE.x = worldBounds().left + 110` each frame (was the fixed constant `110`).
- [x] 1.2 Change the dock sprite's `drawImage` x-anchor from `0` to `worldBounds().left` (implemented as `ANGLER_POSE.x - 110`, equivalent, avoids a second `worldBounds()` call in the same function).
- [x] 1.3 Confirm `CONFIG.ROD_X`/`ROD_Y`/`ROD_CTRL_X` and everything in `update.ts`/`state.ts`/`render-hud.ts` that reads them are untouched — none of those files were edited.

## 2. Let the dock escape the entity clip

- [x] 2.1 In `render()` (`src/render.ts`), split the single `[0,VW]` clip block into two, moving `drawDock()` out to an unclipped call between them (fish still clipped and drawn first, line/hook/HUD still clipped and drawn after) — same draw order as today.

## 3. Verify

- [x] 3.1 `tsc --noEmit` clean, build succeeds.
- [x] 3.2 At `offX = 0` (16:9 or narrower), `worldBounds().left` is exactly `0` by construction (`-view.offX/view.scale = -0/scale = 0`), so `ANGLER_POSE.x` and the dock's draw x reproduce the original fixed `110`/`0` exactly — provably a no-op, not just visually unchanged.
- [x] 3.3 Resized to 2200x900 (well wider than 16:9): confirmed via screenshot the dock now starts right at the true screen edge with no gap, the angler stands correctly on it, and the rod curve still visibly connects the angler's hand to the line's departure point, reading as a natural (if slightly longer) fishing rod.
- [x] 3.4 Confirmed fish render underneath the dock and the line/hook/HUD render on top of it, same stacking as before — visible in the gameplay screenshot (cast line/hook, HUD chips, all still correctly layered).
- [x] 3.5 Cast power bar, hook trajectory, and line all appeared and behaved identically to a normal round — no code path touching `CONFIG.ROD_X`/cast physics was changed.
