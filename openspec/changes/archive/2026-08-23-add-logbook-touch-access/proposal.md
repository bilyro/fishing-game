## Why

The logbook (`state.logOpen`, `drawLog()`) can only be opened via the `L` keyboard shortcut (`boot.ts:155`) — there is no click/tap equivalent anywhere, on the title screen or during gameplay. Every other panel (help, settings) has both a keyboard shortcut AND a tappable button. This is a real, reported gap: it makes the logbook completely unreachable on a touch-only device (mobile web, or either native wrapped app), which is the exact audience this project is actively porting to (see `plan-ios-android-port`).

## What Changes

- Add a fourth icon button (📖) to the title screen's existing icon row (alongside the ❓ help and ⚙ settings icons), opening the logbook the same way `L` always has.
- Add a small tappable logbook icon visible during live gameplay (any phase other than `ready`/`shop`, which already have their own controls), matching the fact that the `L` keyboard shortcut already works in every phase, not just the title screen.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — UI/input-affordance fix, no gameplay behavior or spec-level requirement changes; see `skip_specs: true`)

## Impact

- `src/render-panels.ts`: title-screen icon row grows from 3 to 4 icons (row-width/centering math updates accordingly).
- `src/render-hud.ts`: a new small icon button drawn during live gameplay.
- `src/boot.ts`: two new tap-hit-test branches in the `pointerdown` handler, following this codebase's existing "one rect shared by drawing and hit-testing" + "swap and return" patterns.
