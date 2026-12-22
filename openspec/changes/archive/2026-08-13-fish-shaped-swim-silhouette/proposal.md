## Why

`generic-swim-silhouette` (archived) replaced every species' distinct shadow shape with one shared silhouette while swimming, so shape stopped being a species tell. The shape it landed on — a plain ellipse, reused from the boot/can "vague dark lump" treatment — reads as a blob or a circle, not as a fish. That change's own design.md flagged this as a real possibility ("can revisit later if the reused ellipse reads as too static in practice") and sketched the fix: a heading-oriented tapered body with a tail. This change makes that fix.

## What Changes

- Replace the plain ellipse in `drawShadow()` with a simple tapered fish body + tail, built from the same `swimPath()` traveling-sine-wave technique the full-color reveal already uses for `fish`/`marlin`/`shark`/`angler` species — but with exactly one neutral profile (`PROFILE.fish`, the plain "standard fish" shape) for every species, never the marlin/shark/angler-specific profiles, and no dorsal fin. The point is still one universal, unremarkable shape — just one that reads as "a fish," not "a blob."
- Sizing stays exactly as-is (`effectiveL()`, untouched) — this only changes what's drawn at that size, same as `generic-swim-silhouette` did.
- Every other existing effect stays: depth-fade alpha, Phantom tint, golden glow, spook flinch-scale, heading orientation. Crab-dance stays suppressed (unchanged from `generic-swim-silhouette`).

## Capabilities

### New Capabilities
(none — refines how the existing creature-rendering capability draws the hidden/swimming state; see `skip_specs: true`)

### Modified Capabilities
(none — no capability-spec-level behavior changes tracked in this project)

## Impact

- `src/render-creatures.ts`: `drawShadow()` — its ellipse `ctx.fill()` call is replaced with a tail shape + `swimPath(L, H, body, amp, PROFILE.fish)`, both already-existing helpers (`swimPath`, `PROFILE`) currently used only by `drawCreature()`.
- No changes to `drawCreature()`'s full-color reveal, `effectiveL()`/`visualScale`, or any other species-specific rendering.
