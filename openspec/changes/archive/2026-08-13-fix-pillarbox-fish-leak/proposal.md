## Why

The game renders into a fixed 1280×720 virtual world, scaled and centered into whatever window size the player has (`boot.ts`'s `resize()`: `scale = min(canvas.width/VW, canvas.height/VH)`, centered via `offX`/`offY`). Any window shape other than exactly 16:9 — which is most real devices (phones ~19.5:9, many tablets 4:3, laptops often 16:10, wide/ultrawide monitors) — leaves empty pillar/letterbox bars on the sides or top/bottom. Those bars are currently painted flat black, but fish are allowed to swim slightly past the visible play area on purpose (`update.ts`'s `xMin`/`xMax` margin, so they can wander off and respawn naturally) — normally invisible because that overshoot falls off the edge of the canvas, but in a wide window the canvas itself extends into the pillar area, so the overshoot becomes visible: black bars with fish swimming in them.

## What Changes

- Clip all world/HUD rendering to the exact virtual viewport (0,0)–(1280,720), so nothing — fish, dock, HUD, anything — can ever be drawn outside the intended play area, regardless of window aspect ratio. This fully fixes the bug on any device shape.
- Extend the sky/water gradient to fill the entire canvas (including the pillar/letterbox area) instead of leaving it flat black, so on the many devices where bars are unavoidable, they read as more sky/water rather than empty dead space.
- The "turn your device" rotate prompt (already deliberately drawn in full screen-space, not the virtual viewport, for portrait phones) is explicitly excluded from the new clip so it keeps covering the whole physical screen as it does today.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual/rendering fix, no gameplay behavior change; fish AI's off-screen wander margin is untouched, only what's visually drawn changes; see `skip_specs: true`)

## Impact

- `src/render-scene.ts`: `drawSky()`/`drawWater()` — extract their color computation into small helpers (`skyColors()`/`waterColors()`) so a new `drawBackdropFill()` can reuse the exact same colors for the full-canvas extension without duplicating the day/night/weather/season/reef mixing logic.
- `src/render.ts`: `render()` — call `drawBackdropFill()` before the scaled transform, wrap the existing world/HUD draw calls in a clip to the virtual viewport, and move `drawRotatePrompt()` outside that clip's scope.
