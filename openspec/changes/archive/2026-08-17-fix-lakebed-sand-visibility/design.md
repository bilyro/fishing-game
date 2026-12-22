## Context

`plantLakebed()` (`render-scene.ts`) currently has 4 placement loops, each pushing `SceneryItem`s with a `depth` value; `out.sort((a,b) => a.depth - b.depth)` then determines draw order (lower depth = drawn earlier = visually behind). Current depths: background plants `0`, rocks `1`, foreground plants `2`, sand `-1` (added in `pixel-art-lakebed-sand`, always drawn first/behind everything). See proposal.md for why `-1` was the mistake.

The prior change's own verification (a debug hook reading `state.scenery`'s sand coordinates, then a manually brightness/contrast/saturation-boosted screenshot crop) proved sand was being *drawn*, but never checked whether it was visible under normal, unmodified viewing conditions — which is what actually matters and is what the user's follow-up screenshot shows failing.

## Goals / Non-Goals

**Goals:**
- Sand patches are reliably visible in ordinary, unmodified gameplay screenshots, not just detectable via enhanced/zoomed inspection.
- Sand still reads as "distant lakebed decoration" (depth-tinted, not a bright foreground object) — visible, not garish.

**Non-Goals:**
- No change to the sand sprites themselves or to `drawScenery()`.
- Not attempting to guarantee zero occlusion by rocks/plants — some overlap is normal and already how rocks/plants coexist today; the goal is "shows up often and clearly enough to read as a feature," not "never covered by anything."

## Decisions

**Depth `1`, same tier as rocks, not a new lowest tier.** Placed in the same loop-depth as rocks (pushed after the existing rock loop, so stable sort draws sand after — i.e. on top of — rocks placed at the same depth, interleaving naturally with whatever's already there). This directly matches the original scoping answer ("mixed in with the rocks/seaweed"), and reuses a depth value that's already proven to read well rather than inventing a new one.

**Alternative considered:** keep depth `-1` but reduce sink/increase alpha enough to "win" through partial-alpha rocks/plants on top. Rejected — rocks/plants aren't drawn with enough of their own transparency for a brighter background layer to meaningfully show through; the occlusion problem is structural (z-order), not just contrast, so a tuning-only fix without the depth change would still under-deliver.

**Tuning**: raise alpha range and lower the sink range from what shipped (`alpha: 0.4–0.6, sink: 0.4–0.6`) to values closer to rocks' own (`alpha: 0.45–0.68, sink: 0.34–0.55`) — sand shouldn't be dramatically more prominent than rocks, just no longer tuned to disappear. Exact numbers are a implementation-time judgment call (screenshot, adjust, re-screenshot), not fixed in advance here.

**Count**: increase from 6; exact number decided during implementation by what actually reads well in a normal screenshot, not picked in the abstract.

## Verification Approach (important — this is what failed last time)

The prior change's "verify" step technically confirmed rendering but not real-world visibility, which is why this shipped broken. This time:
1. Verify using **plain, unmodified screenshots** (no brightness/contrast/saturation enhancement) as the primary check — enhancement is allowed only as a *secondary* confirmation once a patch is already visible in the raw screenshot, never as the only way to see it.
2. Check at more than one time-of-day (day and dusk/night at minimum) — sand's contrast against the lakebed changes with the sky/water tint, and the user's report happened to be at dusk.
3. Use the same `state.scenery` coordinate readout technique as last time to know exactly where to zoom, but the pass/fail bar is "visible in the raw screenshot crop," not "visible after enhancement."
4. This is exactly the kind of check that benefits from a second, independent look — per the user's request, implementation and verification should be done as separate agent passes, not one agent grading its own work.

## Risks / Trade-offs

- [Risk] Moving sand to depth `1` could make it visually compete with rocks for the same "slot," reading as clutter if too many instances land in the same spot. → Mitigation: no placement-collision logic is being added (out of scope, adds complexity for a cosmetic concern) — if it reads as cluttered during implementation, reduce count rather than add collision avoidance.
