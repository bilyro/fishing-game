## Why

Same seam issue already fixed for the background, title, shop, and logbook screens: `drawHelp()` and `drawSettings()` (`render-panels.ts`) both paint their background only across the fixed `[0, CONFIG.VW]` area, leaving a visible brightness seam on any window wider than 16:9.

## What Changes

- Both screens' backgrounds extend to the full visible world width, using the same `worldBounds()` helper as every other screen fixed so far.
- **Both need the logbook's "paint after everything else" ordering fix, not the simpler one title/shop got.** The distinction that matters (worked out after mis-categorizing this on the first pass): title/shop's scrims are the base layer for their own mutually-exclusive *phase* — nothing else ever draws on top of them before their own foreground, so an early scrim call is safe. Help and Settings are both *modal overlays* on top of whatever the current phase already drew — Help can open during live gameplay (`H` has no phase restriction, so it can sit over HUD/dock/fish/reel panel), and Settings, while only ever open during the title screen, still needs to cover `drawTitle()`'s own foreground (buttons/text), which draws at its normal spot regardless of whether settings is open over it. Both get the logbook's pattern: scrim stays unclipped, but its call moves to right before its own content, after all normal phase content has already drawn.
- Help and Settings can never be open at the same time (each closes the other), so both scrims sit together at that same "after everything else" point, followed by a shared clip for their actual content — unchanged from today's order.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual fix, no behavior change; see `skip_specs: true`)

## Impact

- `src/render-panels.ts`: `drawHelp()`/`drawSettings()` — background fills move into new `drawHelpScrim()`/`drawSettingsScrim()`, both using `worldBounds()`.
- `src/render.ts`: `render()` — both new scrim functions called together at the same late position `drawLogbookScrim()` already established (after all normal phase content, before a clip covering their own content), not grouped with the early `drawTitleScrim()`/`drawShopScrim()` calls.
