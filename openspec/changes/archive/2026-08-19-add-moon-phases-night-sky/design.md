## Context

`drawSky()` (`render-scene.ts:613-650`) draws one circle that plays both sun and moon: `bodyX`/`bodyY` sweep it across the sky once per half-cycle, `bodyR` breathes 34-46px with `dn` (the day/night 0-1 blend from `dayNight()`, `state.ts`), and the fill color mixes pale blue-white ("#e2ecff") to warm sun-orange ("#ffd696") as `dn` rises. `process-sun-sprite` then added `SUN_SPRITE`, drawn over that circle only during the day half (`sunAlpha = clamp((dn - 0.5) * 2, 0, 1)`, gated so it only turns on once `dn > 0.5`), at a fixed 170px on-screen size (not scaled with `bodyR`, to avoid pixel-art resampling shimmer). Its own design doc explicitly named "a matching moon sprite" as a non-goal / flagged follow-up — this change is that follow-up.

The day/night cycle itself is driven by `state.time` (seconds since boot, never reset) via `dayFrac() = (state.time / CONFIG.DAY_SECONDS) % 1` (`state.ts`), `CONFIG.DAY_SECONDS = 240`. A full cycle is 4 minutes, so a single play session can pass through several nights, not just zero or one — which is what makes two alternating phases actually visible in practice rather than a one-time novelty.

`drawStars()` (`render-scene.ts:451-462`) is the other remaining purely-procedural night element: `STARS` (placed once at boot by `placeStars()`) is an array of `{x, y, r, phase}`, `r` in `[STAR_MIN_R, STAR_MAX_R] = [0.6, 1.7]` — every star is a plain white filled circle 1.2-3.4px across on screen, faded by the same day/night `alpha` and a per-star sine twinkle. At that size, a generated pixel-art image would lose all its detail once scaled down — this is why the star-sparkle work below is an accent layered on a few larger instances, not a wholesale sprite replacement of the dot field.

## Goals / Non-Goals

**Goals:**
- Real pixel-art moon sprites replace the flat circle fill during the night half, the same way the sun sprite already replaced it for the day half.
- Two phases (full moon, crescent) alternate night to night, giving the sky some variety across a longer session instead of showing the exact same moon every time.
- Match the sun sprite's established visual language (flat-shaded pixel art, bold outline, `process-sun-sprite`'s NEAREST-resize/fixed-size/crossfade decisions) so the two bodies read as part of the same sky.

- A star-sparkle accent reads clearly despite the field's tiny native size, by only applying it — at a larger fixed size — to a handful of instances, rather than trying to sprite-ify all 46 dots.

**Non-Goals:**
- No new state, no save-data changes, no player-facing control over which phase shows — this is ambient dressing, same category as clouds/stars/season, not a player-facing feature or setting.
- No change to the sun's rendering, the body's movement/arc/size envelope, or `DAY_SECONDS` timing.
- No real lunar-calendar accuracy (waxing/waning sequence, etc.) — two phases alternating is enough variety for the goal; a fuller phase cycle is a possible future follow-up, not required here.
- No wholesale replacement of the plain-dot star field, and no change to star count, placement, or twinkle timing.

## Decisions

**Which phase shows is a pure function of `state.time`, not stored state.** `Math.floor(state.time / CONFIG.DAY_SECONDS)` is the current cycle number, incrementing once per full day/night loop; `cycleNumber % 2` picks full vs. crescent for that cycle's night, alternating deterministically every other night. This matches the codebase's existing pattern for every other ambient cycle — `dayFrac()`, `currentSeason()`, `isStorm()` are all derived from `state.time`/independent timers, never written to `GameState` — and avoids introducing an `rng()` call inside a per-frame draw function (today, all randomness happens once at placement time in boot-time `place*()` functions, never inside `draw*()`). A seeded-random phase-per-night was considered and rejected: it would need its own persisted-or-derived seed to stay stable within a single night (can't just call `rng()` per frame, that would flicker between phases every frame), and alternation already delivers the actual goal (visible variety across a session) with no new state at all.

**Crossfade via the existing `dn` value, mirrored from the sun.** `nightAlpha = clamp((0.5 - dn) * 2, 0, 1)` — the exact mirror of `sunAlpha`'s `clamp((dn - 0.5) * 2, 0, 1)` — so the moon sprite fades in across the same dusk/dawn transition band the sun sprite and the sky-color mix already use, keeping the swap from popping. Drawn at the same `bodyX`/`bodyY`/fixed-size treatment as the sun sprite (own fixed on-screen size, not scaled with `bodyR`, for the same anti-shimmer reason `process-sun-sprite` established).

**Same processing pipeline and resize approach as every prior sky asset**: raw source generated externally from a prompt below, background-removed via the flood-fill pipeline, resized with NEAREST (not LANCZOS/BILINEAR) to preserve hard pixel edges — `process-sun-sprite`'s explicit reasoning applies unchanged: a smoothing resample on deliberately blocky pixel art blurs the grid into a hazy gradient.

**Two separate full generations, not one image split into phases** — same precedent as every other 2-variant sprite set in this project (rocks A/B, clouds A/B, coral A/B, abyssal rocks A/B): each phase is generated independently from its own prompt, not derived by editing a single source image.

**One star-sparkle sprite, applied to a fixed subset of the existing `STARS` array, varied by per-instance rotation rather than a second sprite variant.** Unlike the rock/coral/moon sprites — which have an implied "up" (anchored at a base, or matching the sun's fixed orientation) and so need genuinely different art to read as varied — a star sparkle floats with no anchor, so a single sprite rotated by a random angle per instance (`ctx.rotate`) already looks varied, the same cheap-variety mechanism `plantLakebed()`'s `flip` boolean already uses for rocks. `placeStars()` marks roughly the top ~15% by `r` (or a fixed count, e.g. 5-6 of the 46) as `sparkle: true` and gives each a random `rot` in `[0, 2π)`; `drawStars()` draws the plain dot for every star as today, then layers the sparkle sprite on top (own fixed on-screen size, ~14-20px, NOT scaled by that star's own tiny `r`) for the marked ones, same twinkle-driven alpha as the dot underneath so it still fades in/out and pulses in sync rather than as a separate independent element.

## Suggested generation prompts

```
Pixel art asset, a full moon, for a 2D night sky in a casual fishing
game. Flat-shaded retro pixel art style, clean hard-edged pixels, no
anti-aliasing blur, no outline glow — bold black outline, same visual
language as this game's existing pixel-art sun sprite (a flat orange
disc with a scalloped ray outline). Pale cool palette: silvery
blue-white disc (#e2ecff / #cfe0f5 family), a few soft grey-blue crater
shading patches for depth, no rays or spikes (unlike the sun). Fully
transparent background — moon silhouette only, nothing else in frame
(no stars, no clouds, no text). Roughly square canvas, the moon
centered and filling most of the frame with a small margin.
```

```
Pixel art asset, a crescent moon, for a 2D night sky in a casual
fishing game. Flat-shaded retro pixel art style, clean hard-edged
pixels, no anti-aliasing blur, no outline glow — bold black outline,
same visual language as this game's existing pixel-art sun sprite (a
flat orange disc with a scalloped ray outline) and as the full-moon
sprite in this same set. Pale cool palette: silvery blue-white crescent
(#e2ecff / #cfe0f5 family), a couple of soft grey-blue crater shading
patches for depth, no rays or spikes. Fully transparent background —
crescent silhouette only, nothing else in frame (no stars, no clouds,
no text). Roughly square canvas, the crescent centered and filling most
of the frame with a small margin, oriented so its points face upward
(a "smile" orientation), not sideways.
```

Two source images needed for the moon — one per phase, each an independent generation (not one image split or rotated into the other).

```
Pixel art asset, a bright four-point star sparkle / diffraction spike,
for a 2D night sky in a casual fishing game. Flat-shaded retro pixel
art style, clean hard-edged pixels, no anti-aliasing blur. A bright
white/pale-blue four-pointed star shape with a small bright core and
thin tapering spikes radiating outward (like a camera diffraction spike
on a bright star), a subtle soft glow halo around the core. Fully
transparent background — sparkle silhouette only, nothing else in
frame (no other stars, no sky, no text). Roughly square canvas, the
sparkle centered and filling most of the frame with a small margin.
```

One source image needed for the sparkle (single sprite, varied by per-instance rotation as decided above, not a second generated variant).

## Risks / Trade-offs

- [Risk] A crescent shape is much less circular than the full moon or the sun, so its bounding-box crop will look visually smaller/off-center at the same fixed on-screen size if not corrected. → Mitigation: size the crescent's crop so its own visual weight (not just its bounding box) roughly matches the full moon's — a screenshot-and-adjust judgment call during implementation, same as prior sprite sizing work.
- [Risk] AI-generated background isn't real alpha (checkerboard fake-transparency) — has bitten every prior sprite in this project at least once. → Mitigation: same standard verification already established — decode the actual alpha channel programmatically, not just a visual check.
- [Risk] Picking phase by cycle-number parity is fully deterministic and will look identical across every replay/session at the same elapsed time — a player who always plays short sessions will only ever see one phase. → Mitigation: acceptable per proposal scope (ambient variety across a session, not a tracked/guaranteed-seen feature); a persisted "last phase shown" or session-seeded pick would be a reasonable follow-up if this turns out to matter in practice.
- [Risk] A fixed fourteen-to-twenty-px sparkle sprite on a handful of stars could look oversized/out of place next to 1-3px dots if not tuned carefully. → Mitigation: screenshot-and-adjust the size and sparkle count during implementation, same judgment-call approach as every other sprite-sizing decision in this project.
