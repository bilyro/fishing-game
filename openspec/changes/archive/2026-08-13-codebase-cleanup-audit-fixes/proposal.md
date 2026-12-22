## Why

The player asked for a check on architecture quality, bugs, and duplicated code. A full audit of `src/` found the codebase in solid overall shape — no leftover debug scaffolding, no unused exports beyond one, no `as any` casts, no draw-order bugs in the render pipeline — but turned up a handful of concrete, worth-fixing issues: one dead data table, two full-screen overlays that never got the `worldBounds()` full-width treatment the other five already have, some duplicated boilerplate/logic, and one misleading doc comment.

## What Changes

- **Dead code**: delete `SPECIES_FLAVOR` (`config.ts`) — a 35-entry flavor-text map for a Tank-tab feature that was tried and explicitly removed later (per `drawLogbookTank()`'s own comment); zero remaining references anywhere.
- **Architecture gap**: `drawGameOver()` and `drawPaused()` still use the old fixed `ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH)` scrim, unlike title/shop/logbook/help/settings, which all already extend to the full visible width on non-16:9 windows. Both get the same treatment, each positioned according to what it actually needs to cover (worked out per-function, same care the help/settings/logbook fixes needed — see design.md).
- **Duplication**:
  - Extract `render()`'s 4 repeated `ctx.save(); ctx.beginPath(); ctx.rect(0, 0, CONFIG.VW, CONFIG.VH); ctx.clip();` blocks into a small `withEntityClip()` helper.
  - `sinkColour()`/`mixHexAlpha()` (`render-scene.ts`) re-implement hex-to-RGB parsing inline instead of calling the existing `parseColor()` helper — have them call it.
  - `chalFit()` (`render-hud.ts`) and `settingsBlurbSize()` (`render-panels.ts`) both independently implement "shrink font to fit width" — extract the shared part into one helper, keeping `chalFit()`'s extra ellipsis-truncation step on top.
- **Doc fix**: `render.ts`'s top-of-file comment claims "every full-screen overlay lives here too" — false; title/shop/help/settings live in `render-panels.ts`. Reworded to match reality.
- **Minor**: two comments still reference `chalTextSize()`, a function since renamed to `chalFit()` — updated.

## Explicitly not included (flagged, not acted on)

- **`drawCreature()` (`render-creatures.ts`, ~480 lines, one large `switch` over species shape)** is a god-function by size, but splitting it into per-shape functions touches every species' art in one pass — real regression risk for a readability-only win, not a bug. Left as a noted opportunity, not part of this change.
- **Where the logbook lives**: `render.ts`'s own doc comment implies overlays without a dedicated screen file belong there, yet title/shop/help/settings (equally "full-screen overlays") live in `render-panels.ts` instead. Resolved here by fixing the comment (see above) rather than moving ~350 lines of logbook code into `render-panels.ts` — the safer of the two fixes the audit suggested; the file-move remains an option if wanted later.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — cleanup/consistency, no player-visible behavior change other than the two extended scrims matching their siblings; see `skip_specs: true`)

## Impact

- `src/config.ts`: delete `SPECIES_FLAVOR`.
- `src/render.ts`: new `drawGameOverScrim()`/`drawPausedScrim()`, `withEntityClip()` helper, reworded top comment, render() call-order changes (additive splits, same reasoning as the earlier logbook/help/settings fixes).
- `src/render-scene.ts`: `sinkColour()`/`mixHexAlpha()` call `parseColor()` instead of duplicating it.
- `src/render-hud.ts` / `src/render-panels.ts`: shared font-fit-to-width helper; stale comment fixes.
