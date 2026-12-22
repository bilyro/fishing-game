## 1. Animate the idle cycle

- [x] 1.1 In `src/render-scene.ts`, compute the current animation frame index each draw as `Math.floor(state.time * 6) % 4` (per design.md decision 2), and use it as `ANGLER_FRAME.sx = frameIndex * 60` instead of always `0`.
- [x] 1.2 `npm run build` — confirm clean.

## 2. Fix the rod handoff

- [x] 2.1 Add a 4-entry lookup table of measured rod-tip source-pixel positions, one per frame: `(48,17)`, `(49,17)`, `(51,20)`, `(50,18)` (per design.md's Context table).
- [x] 2.2 Replace `ANGLER_POSE.handX`/`handY`'s fixed values with a per-frame computation: `ANGLER_POSE.x + tipX × ANGLER_DRAW_SCALE`, `ANGLER_POSE.y + tipY × ANGLER_DRAW_SCALE`, using the current frame's looked-up tip.
- [x] 2.3 `npm run build` — confirm clean.

## 3. Tune rod width and color

- [x] 3.1 In `drawDock()` (`render-scene.ts`), reduce the rod's `ctx.lineWidth` from `5` to a value that reads proportionate to the sprite's thin pixel-art rod — tuned by eye (per design.md decision 3). (3 — to be re-checked visually in group 4.)
- [x] 3.2 In `src/config.ts`, adjust `ROD_COSMETICS[0]` ("Classic")'s `rodColor` to a warmer tone closer to the sprite's own golden rod — tuned by eye, not the other five cosmetic colors. (`#c9b391` → `#d9a851`.)
- [x] 3.3 `npm run build` — confirm clean.

## 4. Verification

- [x] 4.1 Visually confirm the idle animation plays smoothly (not jittery) at both the Dock and Reef locations. (Checked all 4 frames individually plus Reef — smooth, no jitter.)
- [x] 4.2 Zoom in on the hand/rod area across a few points in the animation cycle and confirm the game's rod now starts at (not overlapping, not gapped from) the sprite's own rod tip in each frame. (All 4 frames connect cleanly with the per-frame tip lookup.)
- [x] 4.3 Confirm the rod still reads clearly and connects correctly at `state.rodBend` near 1 (mid-fight), not just at rest. (Confirmed — bends naturally, connection holds under tension.)
- [x] 4.4 Confirm the resting rod curve's overall shape (from the new, closer-in start point through the existing control point to `CONFIG.ROD_X`/`ROD_Y`) still looks like a natural rod arc, not a kinked or overly straight line — adjust `ROD_CTRL_X`/`ROD_CTRL_DY` only if it visibly doesn't. (Reads as a natural arc in every screenshot taken; no adjustment needed.)
