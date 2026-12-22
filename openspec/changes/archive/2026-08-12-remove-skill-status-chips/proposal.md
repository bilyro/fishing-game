## Why

The in-round HUD's skill-status chips (`drawSkillChips()`, `src/render-hud.ts`) render at a fixed `x:30, y:278` in the left column — the same region the dock's wooden posts occupy (the dock is drawn at `x:0-300`, posts around `y:258-348`). With all four skills owned (the attached screenshot), the chip stack runs right through the pier structure, reading as visual clutter layered on top of the scene rather than a clean HUD element. The request is simply to stop showing this panel.

## What Changes

- Remove the skill-status chip display from the in-round HUD entirely — `drawSkillChips()`'s call site in `drawHUD()` is removed (or the function itself deleted if nothing else needs it).
- Owned skills still work exactly the same (Chum Slick still auto-chums, Trophy Sense still weights catches heavier, Iron Grip still saves a snapping line, Power Haul still speeds up a clean run) — this only removes the on-screen status readout, not the mechanics.
- The shop screen's skill cards (where skills are bought, showing name/blurb/level) are untouched — this is only about the small in-round status chips.
- `state.skillFlash` (the "just fired" highlight timer, set in `update.ts` whenever a skill triggers) is left in place even though nothing will read it anymore — it's cheap, harmless, and removing its *setters* would expand this into an update.ts change for no visible benefit; only the *display* that reads it is being removed.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — no capability spec exists for the skill-chip HUD today; pure UI removal, tracked via `skip_specs: true`)

## Impact

- `src/render-hud.ts`: remove `drawSkillChips()`'s call in `drawHUD()`, and the function itself (plus `skillStatus()` and the `CHIP` rect constants, which exist only to support it) if nothing else references them.
- No changes to `update.ts`, `state.ts`, `types.ts`, `config.ts`, or the shop screen.
