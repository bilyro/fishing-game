## 1. State

- [x] 1.1 In `src/types.ts`, add `shopPriority: "gear" | "location";`
      to `GameState`.
- [x] 1.2 In `src/state.ts`, add `shopPriority: "location"` to the
      initial `GameState` object, next to `baitId`.
- [x] 1.3 **Relocated from design.md's plan**: added `recommendedShopCard()`
      to `src/shop-layout.ts` instead of `src/state.ts` —
      `state.ts` importing `REEF_INDEX`/`CHANNEL_INDEX`/`GO_INDEX` from
      `shop-layout.ts` would create a load-order cycle, since
      `shop-layout.ts` already imports `state` from `./state` (exactly
      the class of cycle `shop-layout.ts`'s own module comment exists
      to avoid). Uses `state.upgrades[u.id] || 0` directly instead of
      importing `lvl` from `./gear` for the same reason. Imports
      `MAX_LEVEL` from `./config` (added to the existing import line).

## 2. Shop open behavior

- [x] 2.1 In `src/update.ts`'s `openShop()`, change
      `state.shopSel = 0;` to `state.shopSel = recommendedShopCard();`.
      Imported `recommendedShopCard` from `./shop-layout` (not
      `./state` as design.md assumed, per the relocation above) —
      `update.ts` already imports other card-index helpers from
      `shop-layout.ts`, so this added no new dependency edge.

## 3. Shop UI

- [x] 3.1 In `src/render-panels.ts`'s `drawShop()`, add a compact
      click-to-cycle toggle in the header area (near the wallet
      readout) showing the current `state.shopPriority`
      ("GEAR"/"LOCATION" or similar short label) — same "one rect for
      drawing and hit-testing" pattern as other controls in this file.
      Verify placement/sizing in-browser (task 5.2) rather than
      assuming pixel coordinates fit.
- [x] 3.2 In `src/render-panels.ts`'s `drawShop()`, draw a distinct
      secondary highlight (not the same visual as the keyboard-select
      glow) on whichever card `recommendedShopCard()` currently points
      at, so "recommended" and "currently selected" both read clearly
      even when they're different cards.

## 4. Toggle wiring

- [x] 4.1 In `src/boot.ts`, add a click handler for the new toggle
      rect that cycles `state.shopPriority` between `"gear"` and
      `"location"` and returns, same shape as other shop-screen click
      handlers already in this file.

## 5. Verification

- [x] 5.1 `npm run build` passes clean (tsc + esbuild).
- [x] 5.2 In-browser: open the shop with neither location bought,
      confirm the toggle defaults to "location" priority, the Reef
      card shows the recommended-highlight, and the cursor opens
      landed on the Reef card. Confirmed the toggle control itself
      fits the header with no overlap.
      **Found and fixed a real collision during this check**: the
      original design (a "★ RECOMMENDED" label floating above the
      recommended card) collided with the "GEAR — always on" section
      label whenever a row-0 gear card was the recommendation (visible,
      overlapping text — reproduced by setting both locations unlocked
      so the fallback lands on Barbed Hook). Fixed by moving the label
      out of the per-card floating position entirely: the dashed ring
      stays on the card, but the text naming the recommended item now
      lives in a fixed header spot next to the priority toggle, which
      has no row-dependent collision risk. Re-verified clean after the
      fix.
- [x] 5.3 In-browser: buy Reef, reopen the shop, confirm the
      recommendation shifts to the Channel card.
- [x] 5.4 In-browser: buy Channel too, reopen the shop, confirm the
      recommendation falls back to the first not-yet-maxed gear item.
- [x] 5.5 In-browser: switch the toggle to "gear" priority before
      either location is bought, confirm the recommendation and
      default cursor point at gear instead, and confirm a location
      card is still directly purchasable by clicking it (the nudge
      never blocks an actual purchase).
- [x] 5.6 In-browser: confirm buying gear while priority is set to
      "location" still works normally (no restriction) — click a gear
      card and buy it even though a location is "recommended."
