## Context

Current state (post `remove-moon-sprites`): `assets.ts` still exports `MOON_SPRITES = { full: new Image(), crescent: new Image() }` pointed at two `.png` paths that no longer exist on disk, plus `moonSpriteReady()`. `render-scene.ts` still has `activeMoonPhase()` (picks phase from `Math.floor(state.time / CONFIG.DAY_SECONDS) % 2`) and a `drawSky()` block that looks up `MOON_SPRITES[activeMoonPhase()]` and draws it with a `nightAlpha` fade mirroring the sun sprite's `sunAlpha`. None of this currently renders anything (files missing, gated by `moonSpriteReady()`), which is exactly the intentional fallback state `remove-moon-sprites` left things in.

The user has now supplied one new source image, `assets/sky/moon-crescent.jpeg` — viewed directly, it's a full round moon disc with crater shading, not a crescent; the filename is a leftover/mistake, not a description of its content. The user explicitly wants only one moon sprite this time, not phases.

## Goals / Non-Goals

**Goals:**
- One real pixel-art moon sprite renders at night, same fade/fixed-size treatment the sun sprite already established (`process-sun-sprite`'s decisions, reused unchanged again).
- Remove the now-unnecessary two-phase machinery rather than leaving it half-used (a `MOON_SPRITES` map with one real entry and one dead entry, or a still-present `activeMoonPhase()` nothing calls meaningfully, would be exactly the kind of orphaned complexity this project's duplication/dead-code audits have flagged before).

**Non-Goals:**
- No phase variety, no second sprite, no alternation logic — this is deliberately the simpler design.
- No change to the sun's rendering, movement, or timing.
- No change to star-sparkle code or assets.

## Decisions

**Collapse back to the sun sprite's exact original shape**: a single `MOON_SPRITE` constant in `assets.ts` (same declaration/load pattern as `SUN_SPRITE`), and a `drawSky()` block that's a direct, unconditional mirror of the sun block — `nightAlpha = clamp((0.5 - dn) * 2, 0, 1)`, drawn at `MOON_SPRITE_SIZE` (kept at 170, same envelope as the sun) when `nightAlpha > 0 && moonSpriteReady(MOON_SPRITE)`. `activeMoonPhase()` and the `MOON_SPRITES` map are deleted outright, not deprecated/left unused — this project's convention (confirmed by its own dead-code audits) is to delete code with no live caller rather than leave it as unreferenced scaffolding "in case it's needed later."

**Rename the processed output to `moon.png`, not `moon-crescent.png` or `moon-full.png`.** The raw source's filename doesn't describe its content (it's a full disc, not a crescent), and with only one moon there's no phase to name it after — a plain `moon.png` avoids baking a wrong or now-meaningless label into the asset path, matching `sun.png`'s own plain naming.

**Same processing pipeline as every prior sky asset** (flood-fill background removal, NEAREST resize for crisp pixel edges, verify real alpha programmatically) — no new decisions needed here, this file's checkerboard-vs-content separation should be similar to the previous moon images already processed successfully in this project.

## Risks / Trade-offs

- [Risk] None of substance — this is a subtractive simplification of already-working, already-verified code (the fade/sizing logic is proven, only the phase-selection layer is being removed) plus one more sprite through an already-proven pipeline. → Mitigation: standard build + live in-browser verification is sufficient, no new mechanism to stress-test.
