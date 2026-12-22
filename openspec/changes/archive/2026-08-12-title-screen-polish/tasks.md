## 1. Roster icon idle sway

- [x] 1.1 In `src/render-panels.ts`'s `drawRoster()`, add a small per-icon sway offset (amplitude ~2-3px, phased by `i`) applied only to the `x`/`y` passed into `drawCreature()` — the three `text(...)` calls below each icon keep using the original, un-swayed `x`/`y`.
- [x] 1.2 Verify the sway amplitude is small enough relative to the tightest roster spacing (the Reef location's larger species count, most columns) that icons never visually overlap a neighbor.

## 2. Toggle-pill breathing room

- [x] 2.1 Add a `TITLE_TOGGLE_GROUP_GAP = 20` constant alongside the existing `TITLE_TOGGLE_GAP = 8` in `src/render-panels.ts`.
- [x] 2.2 Use `TITLE_TOGGLE_GROUP_GAP` only for the gap between `settingsButtonRect()` and `dailyToggleRect()`; leave the other two gaps (`dailyToggleRect()`↔`tournamentToggleRect()`, `tournamentToggleRect()`↔`locationToggleRect()`) at the original `TITLE_TOGGLE_GAP`.
- [x] 2.3 Verify `settingsButtonRect()`'s new `y` still clears the canvas top (y=0) with reasonable margin after the stack shifts up.

## 3. Hill parallax sway

- [x] 3.1 In `src/render-scene.ts`'s `drawSky()`, wrap the hill-drawing block in `ctx.save()`/`ctx.translate(sin(state.time * rate) * amp, 0)`/`ctx.restore()` — amplitude ~6-8px, a slow sub-Hz rate, distinct from (and slower than) the clouds' own drift speed so the two layers read as independent depth.
- [x] 3.2 Confirm the hill's fixed left/right endpoints (x=0, x=1280) never visibly separate from the canvas edge at the sway's peak amplitude.

## 4. Caustic shimmer boost while idle

- [x] 4.1 In `src/render-scene.ts`'s `drawCaustics()`, multiply the existing `baseAlpha` by ~1.4x when `state.phase === "ready"`, leaving it at its normal value in every other phase.

## 5. Verification

- [x] 5.1 `npm run build` — `tsc --noEmit` and esbuild both clean.
- [x] 5.2 Visually confirm in a browser: the roster icons visibly sway without any overlap into their own text labels or neighboring icons/text, at both the Dock and Reef roster sizes.
- [x] 5.3 Visually confirm the toggle-pill stack now reads as two groups (Settings, then the three session-mode pills) with a visible gap between them, and that Settings' pill is still fully on-screen.
- [x] 5.4 Visually confirm the hills sway slowly and independently of the clouds, with no visible edge/seam at either extreme of the sway.
- [x] 5.5 Compare the caustic shimmer's brightness on the title screen ("ready" phase) against an in-round view (e.g. "waiting" phase) and confirm the title screen reads noticeably brighter/livelier.
- [x] 5.6 Confirm none of these changes affect click-handling for the toggle pills or the TACKLE SHOP button — dispatch a precise click at each and confirm it still works, since task 2 moves their y-coordinates.
