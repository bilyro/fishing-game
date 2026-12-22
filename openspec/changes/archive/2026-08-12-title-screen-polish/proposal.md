## Why

The title screen is Dockside's only "intro" — there's no separate splash/cutscene, just `drawTitle()` (src/render-panels.ts) drawn over the live game scene. Researched how other games handle this (title-screen UX writing, procedural/no-asset animation technique, and the arcade "attract mode" pattern) before proposing anything, per the request. Two relevant, sourced findings:

- Nielsen Norman Group's onboarding research finds players who read tutorials show **no benefit** in success rate or time over players who skip them, and recommends avoiding forced walkthroughs — which validates Dockside's existing always-visible HOW TO PLAY panel (not a gated tutorial) rather than suggesting more instructional text.
- A devlog case study (Bubblegum Zombie Hunter) fixed a "cluttered" title screen specifically by adding breathing room between elements — directly relevant since Dockside's title screen has accumulated four look-alike toggle pills (⚙ SETTINGS, 📅 DAILY CATCH, TOURNAMENT MODE, location) stacked in one uniform column over several earlier sessions.
- "Attract mode" (idle ambient motion while a game sits unplayed) is a well-established arcade pattern, and procedural parallax (layered elements drifting at different rates, generated from code rather than art) is the standard demoscene/no-asset technique for a lively-feeling screen — both compatible with this project's zero-external-asset constitution and, since they're idle/ambient, neither ever gates the first tap.

## What Changes

Four small, independent, purely cosmetic additions to the title screen — none add instructional text (explicitly avoided, per the NN/g finding above), none delay or gate "press SPACE or tap to start":

1. **Idle sway on the roster icons** — each creature icon in the "WHAT MIGHT BE DOWN THERE" grid (`drawRoster()`) gets a small (2-3px) sine-driven position wobble on top of its existing body/fin animation, so the roster reads as a living tank rather than a static grid. The point/tier/weight text under each icon stays at its fixed position (unaffected) — only the icon itself moves, so this can't reintroduce a text-overlap class of bug.
2. **Breathing room in the toggle-pill stack** — widen the gap specifically between ⚙ SETTINGS (an app-level preference) and the three session-mode pills below it (Daily Catch, Tournament, Location) from the current uniform 8px to a larger gap, visually grouping "your preferences" apart from "this session's choices" instead of one undifferentiated column of four identical-looking pills.
3. **Subtle parallax sway on the background hill silhouette** — the hill shape in `drawSky()` is currently a single static path (zero drift), while the clouds above it already drift continuously. Adding a small, slow, bounded horizontal sway to the hills (a sine oscillation, not a scrolling/wrapping motion, so no tiling work is needed) creates a believable depth cue between the two layers. Runs continuously (always-on, same as clouds/stars/caustics already are), not title-only.
4. **Caustic shimmer reads a bit brighter while idle on the title screen** — a modest alpha boost to the existing lakebed caustic-shimmer effect specifically while `state.phase === "ready"`, so the lake looks a touch more alive while the player is looking at the title screen (an "attract" cue), settling back to its normal intensity once a round starts.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — no capability spec exists for the title screen; purely cosmetic/ambient polish, tracked via `skip_specs: true`)

## Impact

- `src/render-panels.ts`: `drawRoster()` (idle sway), the toggle-pill rect functions' gap constant (breathing room) — see design.md for the exact functions and numbers.
- `src/render-scene.ts`: `drawSky()`'s hill-drawing block (parallax sway), `drawCaustics()` (title-idle brightness boost).
- No changes to `state.ts`, `types.ts`, `storage.ts`, or any gameplay logic — every change here is rendering-only and reversible by reverting these two files.
