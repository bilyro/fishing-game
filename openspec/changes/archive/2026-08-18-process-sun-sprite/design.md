## Context

See proposal.md - Why. `assets/sky/sun.jpeg` is a 1024×1024 generated pixel-art sun on a flat background. The existing sky sprite pipeline (`cloud-a`/`cloud-b`/`mountains`) is: source JPEG in `assets/sky/`, background-removed + cropped + resized into a working PNG in the same directory, loaded as an `Image` in `src/assets.ts`, drawn with `ctx.drawImage`. `drawSky()` currently draws the sun/moon body as a single `ctx.arc().fill()` circle (`bodyR` 34-46px radius) that sweeps across the sky and color-blends from pale moon to warm sun across the day/night cycle (`render-scene.ts:528-537`).

## Goals / Non-Goals

**Goals:**
- Get `sun.png` into the same pipeline as the other sky sprites (background-removed, cropped to content, sized for the existing `bodyR` envelope).
- Draw the sprite in place of the circle fill during the day half of the cycle only.
- Since this is deliberately pixel art (unlike the softer cloud/mountain sprites), preserve crisp pixel edges through the resize — no smoothing that would blur the pixel grid.

**Non-Goals:**
- A matching moon sprite — the night half keeps the current flat circle fill (flagged to the user as a possible follow-up).
- Changing the sun's movement/arc, size envelope, or day/night timing.

## Decisions

- **Resize with NEAREST, not LANCZOS/BILINEAR**: the source is pixel art with a deliberately blocky look; a smoothing resample would blur the pixel grid into a hazy gradient. Downscaling with nearest-neighbor keeps hard pixel edges (or, if the source's native pixel grid doesn't divide evenly into the target size, resize to the nearest multiple of the source's apparent pixel size first, then a final NEAREST pass).
- **Fixed sprite size, not scaled with `bodyR`**: `bodyR` varies continuously (34-46px) across the day for a subtle size change; redrawing a rescaled pixel-art image every frame at slightly different sizes would constantly shift which source pixels map to which screen pixels, creating shimmer. Render the sun sprite at one fixed size (sized for the midday `bodyR`) rather than interpolating its scale with `bodyR` — the existing moon-circle path keeps using `bodyR` as before since it's a solid-color fill, not affected by this.
- **Crossfade at the day/night boundary, not a hard cutover**: reuse the existing `dn` (day/night 0-1) value already computed in `drawSky()` to fade the sun sprite's alpha out (and the circle fill back in) across the same transition band the color-mix already uses, so swapping from sprite to circle isn't an abrupt pop.

## Risks / Trade-offs

- [Nearest-neighbor resize could look aliased at the exact target size if the source's pixel grid doesn't divide evenly] → Mitigation: measure the source's apparent pixel size before resizing and pick a target size that's an integer division of it; verify visually before finalizing.
- [Fixed-size sprite means the sun no longer subtly grows/shrinks like the moon circle does] → Mitigation: acceptable per proposal scope; the moon circle already carries that detail and is unchanged.
