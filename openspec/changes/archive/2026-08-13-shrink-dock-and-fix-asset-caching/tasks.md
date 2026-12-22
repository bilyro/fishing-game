## 1. Shrink the dock

- [x] 1.1 Reduced the dock's `ctx.drawImage()` width/height to 380×116, position formula unchanged.
- [x] 1.2 `npm run build` — confirm clean.

## 2. Cache-bust image asset URLs

- [x] 2.1 Added `export const ASSET_VERSION = Date.now();` to `assets.ts`, appended `?v=" + ASSET_VERSION` to `ANGLER_SPRITE.src` and `DOCK_SPRITE.src`.
- [x] 2.2 `ASSET_VERSION` exported from `assets.ts` — no import-cycle risk, `assets.ts` itself has no imports.
- [x] 2.3 `creature-sprites.ts` imports `ASSET_VERSION` from `assets.ts` and appends it to each fish sprite's `img.src`.
- [x] 2.4 `npm run build` — confirm clean.

## 3. Verification

- [x] 3.1 Confirm each image request now includes the `?v=` suffix. (Confirmed via `performance.getEntriesByType("resource")` — angler, dock, and all 33 fish sprites all requested with the identical `?v=<timestamp>` suffix.)
- [x] 3.2 Visual check: the dock reads as a middle ground between the two prior sizes. (Confirmed — clearly smaller than the 480×146 version, still comfortably bigger than the tiny original.)
- [x] 3.3 Confirm the fisherman's feet still land exactly on the deck surface with no gap. (Confirmed via zoomed screenshot — flush, no gap. This time genuinely verifiable without cache doubt, since the URL itself changed.)
- [x] 3.4 Confirm fish sprites still load and render correctly. (Confirmed — all 33 fish sprite requests succeeded, none failed.)
- [x] 3.5 Remove any temporary debug hook. (None was added this session — verification used `performance.getEntriesByType` and screenshots only.)
- [x] 3.6 Stop any local verification server started for this change.
