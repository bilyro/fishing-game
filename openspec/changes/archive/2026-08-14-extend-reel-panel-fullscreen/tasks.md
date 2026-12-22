## 1. Reel scrim

- [x] 1.1 Add `drawReelScrim()` next to the existing `drawTitleScrim()`/`drawShopScrim()`/`drawGameOverScrim()` functions — guarded by `state.phase !== "reeling"`, filling `worldBounds()` (not the fixed 1280×720 box) with a dark overlay matching the same style/alpha as the other scrims.
- [x] 1.2 Call `drawReelScrim()` unclipped in `render()`, alongside the other scrim calls and before the `withEntityClip()` block that draws `drawReelUI()`, so the reel panel still renders on top of the new scrim.

## 2. Verify

- [x] 2.1 Serve the game locally and open it in a window much wider than 16:9 (e.g. resize to ~2000×1000).
- [x] 2.2 Play through a cast → bite → hook → reel and confirm the full visible window (including the pillarboxed edges) dims consistently with the title/shop/game-over screens, with the reel panel unchanged in position/size.
- [x] 2.3 Confirm the scrim only appears during `"reeling"` and doesn't bleed into adjacent phases (casting, resolving, game over).
