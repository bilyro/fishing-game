## 1. Remove sand

- [x] 1.1 Remove the sand-patch placement loop from `plantLakebed()` (`src/render-scene.ts`), including its now-stale comment.
- [x] 1.2 Remove `sandA`/`sandB` from `SCENERY` (`src/scenery.ts`).
- [x] 1.3 Remove `sandA`/`sandB` from `SCENERY_SPRITES` and their `.src` assignments (`src/assets.ts`) — stop loading the sand images.
- [x] 1.4 Confirmed no other code references `sandA`/`sandB`/sand-specific logic anywhere else (grep clean).

## 2. Fix the floor color

- [x] 2.1 Changed the lakebed fill's two hex endpoints in `drawWater()` (`src/render-scene.ts`) from the sand-toned `#3a2f1c`/`#100c06` to `#2b3038`/`#12151b` — a plain dark neutral slate/stone tone, not sand-colored and not the original flat navy/near-black.
- [x] 2.2 Updated the comment above the fill to explain the new plain-neutral color choice and why it's neither of the two prior colors.

## 3. Verify

- [x] 3.1 `tsc --noEmit` clean, build succeeds.
- [x] 3.2 Plain, unmodified screenshot confirmed: no tan/sand patches anywhere on the lakebed, and the floor reads as a plain dark slate tone — not flat black, not sand-toned.
- [x] 3.3 Rocks and seaweed still render and depth-tint correctly.
- [x] 3.4 No console errors.
- [x] 3.5 Verified directly (screenshot + zoomed crop) rather than delegated — evidence above.
