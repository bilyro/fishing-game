## Why

A bot-driven playtest found that a player who spends greedily on gear
every shop visit can accidentally starve out the coins needed for the
next location (Reef/Channel) for many rounds — nothing in the shop
distinguishes "worth buying now" from "worth saving for." The user
wants a way for players to declare which they're saving toward, so
the shop can nudge them accordingly.

## What Changes

- A new shop-screen preference, `state.shopPriority: "gear" | "location"`
  (session-only, like the Tackle Box bait pick), toggled by a compact
  control in the shop's header area.
- The shop visually highlights the recommended next purchase based on
  that preference — the next not-yet-unlocked location's card when
  priority is `"location"` (falling back to gear once both are
  bought), or the first not-yet-maxed gear item when priority is
  `"gear"` — and defaults the keyboard-nav cursor there when the shop
  opens.
- **Pure guidance, not a restriction**: the player can still buy
  anything they can afford, in any order, regardless of which is
  "recommended." This is the explicitly chosen scope — no coin
  reservation or spending lock.
- Skills aren't part of this priority system — the choice is only
  between "gear" and "the next location," matching exactly what was
  asked; skills keep behaving as they do today (freely purchasable,
  never highlighted or defaulted-to by this feature).

## Capabilities

skip_specs: true (shop UI/preference addition, no new capability
surface — this project never tracks capability specs).

## Impact

- `src/types.ts`: `GameState` gains `shopPriority: "gear" | "location"`.
- `src/state.ts`: initial value (`"location"` — see design.md for why),
  plus a `recommendedShopCard()` helper computing which card index is
  currently recommended.
- `src/update.ts`: `openShop()` defaults `state.shopSel` to
  `recommendedShopCard()` instead of always `0`.
- `src/render-panels.ts`: new toggle control in the shop header;
  recommended-card highlight drawn on whichever gear/location card
  `recommendedShopCard()` currently points at.
- `src/boot.ts`: click handling for the new toggle.
