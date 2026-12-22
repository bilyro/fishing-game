## Why

The logbook overlay's own on-screen hint (`render.ts:75`) reads **"L or tap to close"** — but tapping never actually closes it. `boot.ts`'s `pointerdown` handler, when `state.logOpen` is true, only handles taps on a tab (switches tab) or, on the Achievements tab, a rod-cosmetic chip (selects it) — every other tap falls through to a bare `return;` that does nothing. This is a pre-existing bug (predates tonight's mobile-porting work), but it's exactly the kind of thing that's invisible on desktop (everyone just presses `L`) and becomes a real dead-end on a touch device with no keyboard, confirmed live on the iOS Simulator this session.

## What Changes

- Tapping anywhere inside the open logbook overlay that isn't a tab or (on Achievements) a cosmetic chip now closes it — making the existing "L or tap to close" hint actually true, not adding new UI copy or promising new behavior.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — bugfix matching already-shipped hint text, not a new requirement; see `skip_specs: true`)

## Impact

- `src/boot.ts`: one line changed in the `pointerdown` handler's `state.logOpen` branch.
