## Why

The water's top edge has a separate animated wavy stroke drawn over it (the
"Animated surface" block in `drawWater()`, `render-scene.ts`) — a bright,
fixed pale-blue line that doesn't adapt to time of day. At night it reads as
an out-of-place bright highlight against the dark sky/water gradient (see
user-supplied screenshot). The user asked to change or remove it; decided:
remove it entirely.

## What Changes

- Delete the "Animated surface" stroke block in `drawWater()`. The water's
  top edge is left as whatever the gradient/texture fill already produces —
  no replacement line.

## Capabilities

skip_specs: true (pure visual removal, no spec-level behavior change — this
project never tracks capability specs).

## Impact

- `src/render-scene.ts`: `drawWater()` loses the wavy stroke block; no other
  function reads or depends on it.
