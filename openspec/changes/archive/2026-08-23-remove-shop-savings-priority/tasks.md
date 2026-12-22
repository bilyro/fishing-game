## 1. Remove the toggle

- [x] 1.1 `render-panels.ts`: remove `shopPriorityToggleRect()` and its doc comment, and the draw block in `drawShop()` that renders the "◀ SAVE: LOCATION/GEAR ▶" pill.
- [x] 1.2 `boot.ts`: remove the `pointerdown` hit-test branch for `shopPriorityToggleRect()` (the one that flips `state.shopPriority`).

## 2. Remove the underlying state

- [x] 2.1 `types.ts`: remove `shopPriority` from `GameState`.
- [x] 2.2 `state.ts`: remove `shopPriority: "location"` from the blank state.

## 3. Simplify the recommendation logic

- [x] 3.1 `shop-layout.ts`'s `recommendedShopCard()`: drop the `if (state.shopPriority === "location")` conditional, always follow that branch's logic (reef/channel-first, then next non-maxed upgrade, then GO_INDEX()) — i.e. behave exactly as if priority were permanently "location".

## 4. Verification

- [x] 4.1 `npm run build` compiles clean.
- [x] 4.2 Grep confirms zero remaining references to `shopPriority` anywhere in `src/`.
- [x] 4.3 `npm run cap:sync` succeeds (no platform-specific changes needed, but confirms nothing broke the sync pipeline).
