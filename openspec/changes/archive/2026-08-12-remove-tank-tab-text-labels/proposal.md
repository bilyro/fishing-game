## Why

The Tank tab in the logbook (ambient swimming view of caught species) shows a species name + one-line flavor-text label per lane, anchored at a fixed position per lane. The lane height (`laneH` in `drawLogbookTank()`, `src/render.ts`) shrinks to fit however many species have been caught: `laneH = min(50, (tankH - 2*margin) / list.length)`. Each two-line label needs roughly 35-40px of vertical room to not collide with its neighbors — fine at low catch counts (8 species → laneH=50px), but once enough species are caught (the attached screenshot shows ~26 entries → laneH≈19px), the labels overflow their own lane and stack illegibly on top of each other, exactly as shown. The fish icons themselves still swim correctly; only the text is broken.

## What Changes

- Remove the per-lane species name + flavor-text label from the Tank tab entirely. The tab returns to showing only the ambient swimming creatures (its original design intent, per this file's own header comment: "TANK: ... pure delight, no data, distinct from CREATURES' static table").
- No change to the Creatures tab, which already shows name/count/heaviest per species without this scaling problem (its row height compresses instead of overflowing).
- The `SPECIES_FLAVOR` content map in `src/config.ts` is left in place (it's just data, unused elsewhere causes no harm) — only the Tank tab's rendering of it is removed. A future feature could still use it elsewhere without rewriting the flavor text itself.
- No behavior change to what's swimming, how fast, or which species appear — purely removing the broken text overlay.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — no capability spec exists for the Tank tab's display today; this is a revert of a recently-added, broken display element, tracked via `skip_specs: true`)

## Impact

- `src/render.ts`: `drawLogbookTank()` — remove the two `text()` calls for name/flavor and the swim-area-narrowing logic (`TANK_LABEL_W`, `swimX0`/`swimW`/`swimCenterX`) that only exists to leave room for that text; fish can swim across the tank's full width again.
- No changes to `src/config.ts`'s `SPECIES_FLAVOR` map, `state.ts`, `types.ts`, or any other tab/feature.
