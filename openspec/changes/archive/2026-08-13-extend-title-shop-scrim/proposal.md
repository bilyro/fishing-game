## Why

`extend-backdrop-scene-into-bars` made the sky/water background extend seamlessly across any pillarboxed edge, but the title screen's darkening scrim (drawn over the background so the menu text is readable) and the shop screen's own scrim only ever painted the original fixed `[0, CONFIG.VW]` area. On a window wider than 16:9, this leaves a visible brightness seam at the edge of that area — the background outside it stays at full brightness while everything inside is dimmed, instead of one consistent dark screen. This was flagged as a known residual when the backdrop fix shipped; the player has now confirmed it's the specific thing that doesn't look good.

## What Changes

- Both scrims (title screen's `rgba(3,10,20,0.72)`/`rgba(4,16,13,0.72)` reef variant, shop screen's `rgba(3,10,20,0.86)`) extend to cover the full visible world width — using the same `worldBounds()` helper the background extension already uses — instead of stopping at `CONFIG.VW`.
- The title screen's scrim keeps its existing entrance fade (it still eases in with the rest of the title screen); the shop screen's scrim is a plain flat fill, same as today, just wider.
- No change to any button/text/panel position, sizing, or the menu's overall "centered fixed-width card" layout — this is specifically the darkening-consistency fix the player confirmed, not a restructure of the menus themselves.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual fix, no behavior change; see `skip_specs: true`)

## Impact

- `src/render-scene.ts`: export `worldBounds()` (currently module-private) so `render-panels.ts` can use it too.
- `src/render-panels.ts`: `drawTitle()`/`drawShop()` — their scrim fills move into new small exported functions (`drawTitleScrim()`/`drawShopScrim()`) that run unclipped, using `worldBounds()`; the old fixed-width fills inside `drawTitle()`/`drawShop()` are removed.
- `src/render.ts`: `render()` — call the two new scrim functions alongside `drawSky()`/`drawWater()`, before the entity clip (same reasoning as `drawDock()`'s move in `extend-dock-to-screen-edge`).
