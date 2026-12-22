## Why

Every other overlay state in this game — title screen, shop, game over — dims the *entire* visible window with a full-width scrim before drawing its own panel on top (`drawTitleScrim()`, `drawShopScrim()`, `drawGameOverScrim()`, all using `worldBounds()` so the dim reaches into the pillarboxed edges on any window wider than 16:9). The reeling minigame (the CATCH/STRAIN fight against a hooked fish) never got this treatment — it has no scrim at all. On a window much wider than 16:9, this reads as inconsistent: the fixed-position fight panel sits in the middle-left of the screen while the rest of the window stays at full, undimmed brightness all the way to the edges, instead of the same focused "fullscreen takeover" look every other overlay already has. The user flagged this with a screenshot from a wide browser window.

## What Changes

- Add `drawReelScrim()` (mirrors `drawTitleScrim()`/`drawShopScrim()`/`drawGameOverScrim()`): full-width dimming fill for the `"reeling"` phase, using `worldBounds()` so it reaches the true edges of the window, not just the base 1280×720 virtual box.
- Call it unclipped in `render()`, in the same style/position as the other scrims (before the `withEntityClip()` block that draws `drawReelUI()`), so it isn't confined to the entity-clip rectangle.
- The reel panel itself (meters, fish info) keeps its current fixed size/position within the base 1280×720 virtual space — matching how `drawTitle()`'s own buttons stay fixed while only `drawTitleScrim()` extends full-width. Only the dimming backdrop changes, not the panel's layout.

## Capabilities

### New Capabilities
(none — this is a rendering-consistency fix using an existing, established pattern; see `skip_specs: true`)

### Modified Capabilities
(none — no capability-spec-level behavior changes; see `skip_specs: true` in `.openspec.yaml`)

## Impact

- `src/render-hud.ts` (or `render-panels.ts`, wherever fits the existing scrim functions best): new `drawReelScrim()`.
- `src/render.ts`: one new unclipped call to `drawReelScrim()` in `render()`, alongside the other scrim calls.
- No changes to reeling gameplay logic (`update.ts`), input handling, or the reel panel's own layout/meters.
