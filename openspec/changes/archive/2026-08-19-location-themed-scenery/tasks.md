## 1. Source new sprites

- [x] 1.1 Generate coralA/coralB source images from the coral prompt in design.md (two independent generations, distinct silhouettes), drop into `assets/scenery/`.
- [x] 1.2 Generate abyssalRockA/abyssalRockB source images from the abyssal-rock prompt in design.md (two independent generations, distinct silhouettes), drop into `assets/scenery/`.
- [x] 1.3 Run all four through the flood-fill background-removal pipeline (`fix_transparency.py`/`fix_scenery.py`), verifying real alpha (not a faked checkerboard) programmatically, not just visually.
- [x] 1.4 Crop each to its content bounding box and resize/pad to the same working size convention the existing rock sprites use.

## 2. Wire sprites into the asset/scenery system

- [x] 2.1 `assets.ts`: add `coralA`, `coralB`, `abyssalRockA`, `abyssalRockB` to `SCENERY_SPRITES`, non-blocking-loaded the same way as the existing 5, cache-busted with `ASSET_VERSION`.
- [x] 2.2 `scenery.ts`: add the 4 new `SCENERY` entries pointing at those sprites.

## 3. Location-aware `plantLakebed()`

- [x] 3.1 `render-scene.ts`: rework `plantLakebed()` to build three arrays (dock/reef/channel) instead of one, using the per-location pools/counts/scale ranges decided in design.md (Dock unchanged; Reef swaps in coral, drops grass/green seaweed; Deep Channel uses only abyssal rocks, fewer and larger, no plants).
- [x] 3.2 Cache the three arrays and add `selectSceneryForLocation(loc)` to point `state.scenery` at the right one.
- [x] 3.3 Call `selectSceneryForLocation` once for the boot-time default location, and again from `boot.ts`'s location-toggle handler right after `state.location = nextLocation();`.

## 4. Verification

- [x] 4.1 `npm run build` clean.
- [x] 4.2 Live in-browser check: toggle through Dock -> Reef -> Deep Channel (unlocking them via debug hooks) and confirm each shows its own distinct terrain, with no leftover grass/plain rocks at the Reef or Channel. Found and fixed a real bug along the way: the Deep Channel's abyssal rocks were initially invisible — dark-blue-grey sprite + the existing sink-tint/alpha range (tuned for lighter dock/reef rocks) + the title screen's own dark overlay crushed them into the equally-dark channel water. Fixed with a per-location alpha/sink range (`LOCATION_ROCK_ALPHA_SINK`), much higher opacity and near-zero sink-tint for the channel only; dock/reef unchanged.
- [x] 4.3 Confirm toggling back to a previously-visited location shows the exact same cached layout as before (not a re-roll). Verified programmatically (serialized scenery arrays identical before/after a round-trip toggle).
- [x] 4.4 Visual sanity check that Deep Channel's larger rock scale doesn't clip into the HUD or dwarf the angler/fish. Confirmed visually — rocks sit low, well below the shop/menu panels, and read as background terrain, not foreground clutter.
- [x] 4.5 Remove any temp debug hooks added for verification; `grep -n "__state\|__render\|__debug\|__bench" src/*.ts` returns no matches.
