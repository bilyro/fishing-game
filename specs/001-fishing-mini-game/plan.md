# Implementation Plan: Fishing Mini-Game

**Branch**: `001-fishing-mini-game` | **Date**: 2026-08-04 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-fishing-mini-game/spec.md`

## Summary

Deliver the full cast → bite → hook → reel → land loop inside a timed 90-second
round, as one self-contained `index.html` opened directly from disk. A single
Canvas 2D surface renders the whole scene; a small explicit state machine
(`ready → idle → casting → sinking → waiting → biting → reeling → resolving →
idle`, with `paused` and `over` at the round level) drives both simulation and
HUD text, so every FR maps to one named state or transition. All art is drawn
procedurally, all sound is synthesized with Web Audio oscillators created lazily
on first gesture, and the only persisted value is the best score in
`localStorage` behind a try/catch wrapper.

## Technical Context

**Language/Version**: HTML5 + CSS + vanilla JavaScript (ES2020, no transpilation, no modules — a single inline `<script>` so `file://` has no CORS problem)

**Primary Dependencies**: None. Canvas 2D, Web Audio API, `requestAnimationFrame`, `localStorage` — all platform built-ins.

**Storage**: `localStorage` key `fishing.bestScore` (integer as string), wrapped in try/catch; absence is non-fatal.

**Testing**: Manual in-browser verification per task, using the acceptance scenarios in the spec as the checklist. A `quickstart.md` records the exact click-by-click verification pass. No test runner — adding one would require a toolchain and violate Principle I.

**Target Platform**: Current Chrome, Safari, Firefox, Edge on desktop and mobile; `file://` and `http://` both supported.

**Project Type**: Single-file browser game (single project, no build).

**Performance Goals**: Sustained 60fps at 1280×720; simulation identical at 30–144fps via delta-time integration with a clamped `dt` (max 50ms) so tab-switch stalls do not teleport entities.

**Constraints**: Single file, offline, zero dependencies, total size under 200 KB, no console errors during a full round.

**Scale/Scope**: ~1 screen, ~6 entity types, ~10 game states, roughly 900–1200 lines of commented JavaScript in one file.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|-----------|------|--------|
| I. Zero-install, single artifact | One `index.html`, no build step, opens over `file://` | PASS — inline `<style>` and `<script>`, no external refs |
| II. No external dependencies | No libraries, CDNs, fonts, or binary assets | PASS — Canvas 2D drawing + Web Audio synthesis; system font stack |
| III. Playable in sixty seconds | One primary input, on-screen state prompt at all times | PASS — FR-015/FR-016 make this a hard requirement of the HUD |
| IV. Deterministic, inspectable state | Named state machine, pure render, seedable RNG, delta time | PASS — `rng()` helper wraps a seeded LCG; `render()` never mutates `state` |
| V. Readable over clever | One `CONFIG` block at top, small named functions | PASS — every tuning number lives in `CONFIG`, nothing magic inline |

Re-check after Phase 1 design: **PASS, no violations.** Complexity Tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-fishing-mini-game/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output — mechanic and API decisions
├── data-model.md        # Phase 1 output — entities and state machine
├── quickstart.md        # Phase 1 output — manual verification pass
└── tasks.md             # Phase 2 output (speckit.tasks — not created here)
```

### Source Code (repository root)

```text
index.html               # The entire game: markup, inline CSS, inline JS
README.md                # How to play, how to tune, how it is structured
```

**Structure Decision**: Single-file layout. There is no `src/` or `tests/` tree
because Principle I forbids anything that needs assembling — the artifact the
player runs is the artifact in the repository. Internal structure is enforced by
section banners inside the one script: `CONFIG`, `UTIL`, `AUDIO`, `STORAGE`,
`STATE`, `SPAWN`, `INPUT`, `UPDATE`, `RENDER`, `BOOT`.

## Phase 0 — Research

See [research.md](./research.md). Key decisions resolved there:

1. **Reel-in mechanic** — moving target zone with a player-driven tension marker
   (hold to raise, release to fall), chosen over button-mashing and QTE prompts
   because it produces continuous tension and scales difficulty by two independent
   knobs (zone width, zone speed) that map cleanly onto FR-014.
2. **Bite detection** — proximity plus a per-fish interest roll, so bites feel
   caused by the player's depth choice rather than by a timer (FR-003, FR-004).
3. **Audio** — `AudioContext` created on first gesture only, three synthesized
   cues (bite, land, snap); muting flips a flag rather than tearing down the graph.
4. **Canvas sizing** — CSS-sized canvas with `devicePixelRatio` backing store, a
   fixed 16:9 virtual coordinate space, and a letterboxed transform, so all layout
   math is resolution-independent (SC-007).
5. **Timing** — `requestAnimationFrame` delta with a 50ms clamp, plus
   `visibilitychange` pausing (FR-017), so an unattended tab cannot drain the round.

## Phase 1 — Design

See [data-model.md](./data-model.md) for the entity shapes and the full state
transition table, and [quickstart.md](./quickstart.md) for the manual verification
pass that maps each acceptance scenario to an observable behavior.

Design highlights:

- `state` is one plain object holding `phase`, `round`, `hook`, `fish[]`,
  `reel`, `banner`, and `best`. Everything else is derived at render time.
- `SPECIES` is a table of six entries (4 fish + 2 junk) with `weight`, `points`,
  `speed`, `depth band`, `zoneWidth`, and `zoneSpeed`. Adding a species is adding
  one row — no other code changes (Principle V, FR-013, FR-014).
- Transitions are centralized in `setPhase(next)`, the only function allowed to
  write `state.phase`, so state changes are greppable and loggable.
- Round end (FR-009) checks phase: at `timeLeft <= 0` the round flips to `over`
  immediately unless `phase === 'reeling'`, in which case an `endPending` flag
  defers the flip until the reel resolves.

## Complexity Tracking

> No constitution violations. Table intentionally empty.
