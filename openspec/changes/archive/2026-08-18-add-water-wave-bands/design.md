## Context

`drawCaustics()` (`render-scene.ts:593`) already establishes the pattern for
a cheap, per-frame-drawn ambient effect: a small fixed-count array of
instances rolled once at boot (`placeCaustics()`, alongside
`placeStars()`/`placeClouds()`/`placeRain()` in `boot.ts`), each with a few
randomized parameters, drawn every frame as plain strokes (not a full-canvas
fill, so no perf concern the way the old texture pattern-fill had — see
`fix-water-texture-lag` / `scroll-water-texture`). Wave bands reuse this
same shape, just positioned higher in the water column and shaped as
undulating horizontal bands instead of short drifting streaks.

## Goals / Non-Goals

**Goals:**
- Visible, gentle undulating + drifting motion in the upper/mid water
  column, cheap enough to run unconditionally every frame like caustics do.
- Subtle — a shimmer, not a distraction from gameplay (jig/float/fish are
  drawn in this same area).

**Non-Goals:**
- Not simulating real wave physics or reacting to weather/wind state (rain
  already has its own separate effect); a constant gentle drift is enough
  for a first pass.
- Not touching the lakebed caustics, texture scroll, or gradient — additive
  only.

## Decisions

- **Reuse the placeCaustics() shape**: a `WaveBand[]` array rolled once at
  boot via `placeWaveBands()`, each entry holding per-band randomization
  (`yBase`, amplitude, wavelength/frequency, phase, speed multiplier,
  alpha), same as `Caustic`'s `x`/`yOff`/`len`/`phase`/`speedMult`.
- **Drawn as stroked sine paths across the full water width**, same
  per-x-sample loop shape as the surface line that used to exist in
  `drawWater()` (`remove-water-surface-line`) — that construct is a good
  fit here, just: multiple bands instead of one line, each at its own y
  depth instead of pinned to `WATER_TOP`, lower alpha (a shimmer, not a
  hard edge), and drifting horizontally via a per-band time-scaled x
  offset in the sine argument (not just phase-jittering in place).
- **Clipped to the water rect** (`wb.left..wb.right`,
  `CONFIG.WATER_TOP..CONFIG.VH`) before stroking, since amplitude could
  otherwise push a band's peak above the water's top edge on some frames.
- **Drawn after the texture blit, before the light shafts** in `drawWater()`
  — light shafts and lakebed already layer on top of the water body, wave
  bands belong in that same "on top of the water fill" layer.
- **Small fixed count (a handful, tuned low, e.g. 3-4)** — this is a subtle
  ambient layer, not the visual focus; too many overlapping bands would
  read as noise rather than a shimmer.

## Risks / Trade-offs

- [Risk] Overlapping with the jig/float/fish sprites drawn in the same
  depth range could make them harder to read → Mitigation: keep alpha low
  (shimmer-level, similar magnitude to the existing light shafts' 0.06) and
  verify visually with the jig/float on screen during implementation, not
  just an empty water shot.
