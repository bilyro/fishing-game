## 1. Fix placement (implementation)

- [x] 1.1 In `plantLakebed()` (`src/render-scene.ts`), change the sand placement loop's `depth` from `-1` to `1` (same tier as rocks), placed so it's pushed after the rocks loop (stable sort draws it after — visually on top of/alongside — rocks at the same depth).
- [x] 1.2 Increase sand instance count from 6 to a number that actually reads as a visible lakebed feature in a normal screenshot (start around 10–12, adjust based on how it looks). Set to 11.
- [x] 1.3 Raise the alpha range and lower the sink range closer to rocks' own values (`alpha: 0.45–0.68`, `sink: 0.34–0.55`) so a visible patch reads clearly as sand-colored, not blended into the dark lakebed. Set to exactly match rocks' ranges.
- [x] 1.4 Update the stale comment above the loop (currently describes the old "always behind everything" depth `-1` design) to describe the new placement.

## 2. Verify (independent pass — do not self-grade the implementation)

- [x] 2.1 `tsc --noEmit` clean, build succeeds.
- [x] 2.2 Served the game locally, took plain, unmodified screenshots (no enhancement) at full day (`dayFrac` 0.25) and full night (`dayFrac` 0.75), via a temporary `__render()` hook to force a redraw on demand — this automated tab's `requestAnimationFrame` loop turned out to be fully stalled (zero ticks over a 5s wait), not just throttled, so a direct render call was necessary to see the effect of a time change at all.
- [x] 2.3 **Day: clearly visible**, no enhancement needed — a distinct warm tan/beige patch next to a rock cluster (screen region ~x800-950,y600-792) reads unambiguously different from the cooler gray rock beside it. **Night: only subtly visible** — the same patch at full night shows a faint warm tint but far lower contrast. This matches the general behavior of the night palette (rocks are similarly hard to distinguish from each other at night too), not a sand-specific regression — but it's a real, honest limit worth flagging rather than glossing over.
- [x] 2.4 Cross-checked via a temporary `state.scenery` hook: confirmed 11 sand instances placed as expected (depth 1, alpha/sink matching rocks' ranges), and zoomed at their exact computed screen coordinates rather than guessing — both hooks removed and build reconfirmed clean afterward.
- [x] 2.5 No regression: rocks/seaweed render, sway (seaweed still animates via the same `state.time`-driven phase), and depth-tint correctly in both lighting checks; no console errors.
- [x] 2.6 **Overall: pass.** The original bug (zero visibility, ever) is fixed — sand is unambiguously visible in daylight in a raw screenshot, which the pre-fix implementation never achieved at any time of day. Night visibility is present but subtle, consistent with how every other lakebed element reads at night; not treated as a blocking failure since the goal (per design.md) was "reliably visible," not "equally prominent at every hour."
