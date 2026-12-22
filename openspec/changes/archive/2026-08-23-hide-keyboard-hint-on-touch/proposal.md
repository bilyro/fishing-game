## Why

`render-hud.ts`'s `drawHUD()` draws a permanent top-center hint during every live-gameplay phase: `"M mute · H how to play · L logbook"` — three pure keyboard shortcuts. On a touch device (mobile web or either native wrapped app) there is no keyboard, so this text is unreadable/inactionable clutter — confirmed live on the iOS Simulator this session. Desktop players should keep it; touch players should not see it.

## What Changes

- The `"M mute · H how to play · L logbook"` hint line is hidden on touch devices, unchanged on desktop/mouse+keyboard.
- Nothing else in the HUD changes — the second line below it (season/night/storm conditions text) stays visible everywhere, and the logbook's own on-screen icon buttons (title screen + gameplay HUD, added earlier this session) already give touch players a working way to reach mute/help/logbook regardless — well, `mute`/`help` don't have touch buttons yet, only `logbook` does; this proposal does not add ones for mute/help, it only removes the now-partially-inapplicable keyboard hint on touch. `M` mute and `H` help remain keyboard-only for now — not in scope here.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — presentation-only change gated on input capability, no gameplay behavior change; see `skip_specs: true`)

## Impact

- A new small touch/coarse-pointer detection helper (likely `src/input.ts`, to avoid a circular import with `render-hud.ts`).
- `src/render-hud.ts`: the one hint-text `text()` call gated on that helper.
