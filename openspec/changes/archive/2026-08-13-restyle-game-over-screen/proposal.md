## Why

The previous game-over polish pass (gradient/dividers/glow/chip) kept the card's original tight row spacing and size, since that change was scoped to "same layout, just restyle." The player now wants a further pass: more breathing room between rows, a genuinely yellow "Coins banked" background (the current treatment is only an 8%-opacity tint, easy to miss), and a look closer to the title screen's own chunky, colorful, game-like button style rather than a plain stat sheet.

## What Changes

- Grow the game-over card (`gameOverCardMetrics()`) and re-space every row inside it with wider gaps, closer to the generous spacing the title screen already uses between its own elements (`iconRowBottom() + 48`, then 30px between lines).
- Redraw "Coins banked" as a solid, bold gold panel — reusing the title screen's chunky 3D button treatment (`drawBigButton()`'s layered base/face/highlight/border bevel) recolored gold, with dark text on top for contrast — instead of today's faint tinted chip.
- Everything else about the card (which stats show, their order, the "Press SPACE..." advance behavior) stays the same.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual restyle of an existing screen, no behavior change; see `skip_specs: true`)

## Impact

- `src/render-panels.ts`: `drawBigButton()` — generalize its color arguments (currently hardcoded blue) so `render.ts` can reuse the same bevel treatment in gold, without duplicating the layered-rect drawing code.
- `src/render.ts`: `drawGameOver()` and `gameOverCardMetrics()` — taller card, re-spaced rows, gold chunky "Coins banked" panel via the shared bevel helper.
