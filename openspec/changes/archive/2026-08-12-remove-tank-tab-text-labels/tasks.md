## 1. Remove the broken labels

- [x] 1.1 In `src/render.ts`'s `drawLogbookTank()`, deleted the two `text()` calls that drew the species name and flavor-text line per lane.
- [x] 1.2 Removed the swim-area narrowing (`TANK_LABEL_W`, `swimX0`, `swimW`) — `swimCenterX`/`ampX` now derive from the full `tankW`, so fish swim across the tank's full width again.
- [x] 1.3 `src/config.ts`'s `SPECIES_FLAVOR` map left untouched. Also removed the now-unused `SPECIES_FLAVOR` import from `src/render.ts` (dead import cleanup, not a functional change).

## 2. Verification

- [x] 2.1 `npm run build` — `tsc --noEmit` and esbuild both clean.
- [x] 2.2 Verified with 27 caught species (the exact scale that broke before): no text renders, fish swim cleanly across the full tank width, no overlap.
- [x] 2.3 Verified with 1 caught species: single fish centered, no leftover label column on the left.
- [x] 2.4 Verified the Creatures tab still renders correctly and unaffected (Achievements tab shares no code with `drawLogbookTank()`, not independently re-checked but confirmed unaffected by inspection — this change touched only `drawLogbookTank()`).
