## Why

The shop's "◀ SAVE: LOCATION ▶" / "◀ SAVE: GEAR ▶" toggle (`shopPriorityToggleRect()`, `render-panels.ts`) reads as being about game-save data ("SAVE") rather than what it actually is (a savings-*priority* toggle — "which are you currently saving your coins up for"). It's confusing on first read and the user has asked for it to be removed on all platforms.

## What Changes

- Remove the toggle button entirely (no UI element in its place — the shop's header row collapses back to just the Tackle Box column and the wallet, as it presumably looked before this toggle existed).
- Remove `state.shopPriority` and the player-facing choice it represented.
- **Not removed**: the underlying "recommended shop card" highlight feature (`recommendedShopCard()`, `shop-layout.ts`) that this toggle happened to steer — the user asked to remove the confusing SAVE toggle/choice, not the recommendation highlight itself, which they didn't mention. `recommendedShopCard()` is simplified to always follow the "location first, then gear" order (the toggle's default/initial state), rather than being removed outright. This is a judgment call, not something the user explicitly confirmed — flagged clearly so it's easy to correct if wrong.
- Single shared codebase — "all platforms" (web, iOS, Android) is automatically satisfied by one source change; there is no separate per-platform shop UI.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — UI simplification/removal, no new gameplay requirement; see `skip_specs: true`)

## Impact

- `src/types.ts`: `shopPriority` field removed from `GameState`.
- `src/state.ts`: initial `shopPriority: "location"` removed from the blank state.
- `src/shop-layout.ts`: `recommendedShopCard()` loses its `state.shopPriority` branch, always follows the location-first order.
- `src/render-panels.ts`: `shopPriorityToggleRect()` and its draw block in `drawShop()` removed.
- `src/boot.ts`: the toggle's `pointerdown` hit-test branch removed.
