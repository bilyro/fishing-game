## Why

Second of the environment-art passes (after rocks/seaweed). The water body is currently a single flat 3-stop gradient fill — everything that makes it feel alive today (the animated surface wave-line, light shafts, caustics, the lakebed silhouette, and now the pixel-art rocks/seaweed) sits *on top of* a plain color field with no texture of its own, which reads as flat next to the pixel-art scenery now living in it.

## What Changes

- Add one **tileable pixel-art water texture** — a repeating pattern (subtle current/ripple detail), drawn as a `ctx.createPattern(..., "repeat")` fill layered over the existing gradient using `"multiply"` blending, so the texture shows through *tinted by* the same day/night/storm/reef/season gradient that already exists — none of that dynamic color logic changes, it just now tints a textured surface instead of a flat one.
- Everything else about the water — the animated surface line, light shafts, caustics, lakebed silhouette, rock/seaweed scenery — is unchanged. This is specifically about giving the water body itself some texture instead of being a flat color field underneath all of that.
- Non-blocking load, same pattern as every other sprite: if the texture hasn't loaded yet (or fails), the water still renders exactly as it does today (flat gradient) — no broken/blank state possible.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual asset addition, no gameplay behavior change; see `skip_specs: true`)

## Impact

- `src/assets.ts`: one new non-blocking image load.
- `src/render-scene.ts`: `drawWater()` — one additional tiled-pattern fill with `multiply` blending, layered right after the existing gradient fill.
- `assets/scenery/`: one new tileable PNG.
