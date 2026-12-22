## Context

See proposal.md for the research and the blocking dependency (the user must supply the actual PNG file(s) from itch.io's `Fishing Game Pack.zip` before implementation can finish). Current state:

- This project has never loaded an image. Every visual is either a canvas path fill/stroke or a hand-coded primitive shape — `SCENERY`/`ANGLER` (`scenery.ts`) are `Path2D` source strings, not files; `drawGearIcon()` etc. are pure canvas calls. There is no preload step, no `Image()` usage, no asset-path convention anywhere in `src/`.
- `drawAngler()` (`render-scene.ts`) currently: clips to a `clipX×clipY` box, fills `ANGLER.body`/`ANGLER.head` solid, re-clips to each for the jacket/cap color bands, draws a blink dot, and wraps the whole thing in a `ctx.translate`/`ctx.rotate` for idle sway + fight-lean, pivoting near the feet.
- `ANGLER_POSE` (`render-scene.ts`) fixes where the figure sits (`x`, computed `y`, `scale`) and where the rod visually leaves the hand (`handX`, `handY`) — all tuned by eye, independent of the underlying shape's own coordinates.
- The chosen sprite pack's exact file layout (single-frame images vs. multi-frame strips, native pixel dimensions, which file is "idle with line") is unknown until the user hands over the actual files — every exact number below is provisional, decided during apply once the real asset can be inspected, the same "verify by looking, don't guess coordinates blind" approach every visual change this session has used.

## Goals / Non-Goals

**Goals:**
- Get a real image loading and drawing on canvas for the first time in this project, safely — a missing or slow-loading file should never blank-screen or hang the game.
- Reuse the existing idle-sway/fight-lean animation math unchanged — it transforms the canvas context, not the shape being drawn, so it applies to an image exactly the way it applies to a path fill.
- Keep the change scoped to swapping *how* the angler is drawn (path fill → image), not *what* varies about it — one static idle sprite, not the pack's full cast/reel/catch animation set.

**Non-Goals:**
- Not building a general sprite-sheet/animation-frame system for future use — just enough to draw one chosen frame from one chosen file. If a later change wants the pack's cast/reel/catch states wired to game phases, that's its own proposal.
- Not adding a broader asset-loading framework (a manifest, a loading screen, retry logic) — one image, loaded once, checked for readiness each frame before drawing.
- Not preserving the blink dot or the jacket/cap recolor bands — those were vector-clipping tricks with no raster equivalent at this scope; the sprite's own art carries that detail instead.

## Decisions

**1. Non-blocking load, not a hard boot gate.** Fire off `new Image(); img.src = "<path>"` once at module load, and have `drawAngler()` check `img.complete && img.naturalWidth > 0` before drawing anything — if the image isn't ready yet, it simply draws nothing that frame (the dock/rod/line already render independently and don't depend on the angler). This is safer than blocking `requestAnimationFrame(frame)` on a load promise: a same-origin static asset loads in a handful of milliseconds in practice, so the difference is invisible, but a hard gate risks a genuinely broken boot (network hiccup, typo'd path) turning into a permanently blank game instead of a game that's simply missing one small figure for a frame or two.
  - *Alternative considered*: `await` the image before starting the render loop (matching the proposal's looser "gate game start" phrasing). Rejected in design for the robustness reason above — refining the proposal's intent, not contradicting it.

**2. `ctx.imageSmoothingEnabled = false`, set once, globally, at canvas setup.** This flag only affects `drawImage`/`putImageData` scaling — nothing else in this codebase uses either, so it's safe to set once in `boot.ts` alongside the existing canvas setup rather than toggling it on/off around just the angler draw call. Without it, the browser's default bilinear scaling would blur the pixel art's crisp edges at this game's render size.

**3. `ANGLER`/`AnglerArt` (the Path2D source data and its type) are deleted, not kept alongside the new image path.** Nothing else in the codebase references them once `drawAngler()` no longer fills them — dead code, same "don't leave unused code" discipline `simplify-title-screen` used for the deleted roster helpers.

**4. Exact positioning (`x`/`y`/`scale` equivalents, the hand/rod connection point) is re-tuned by eye once the real sprite file is available**, replacing `ANGLER_POSE`'s current values — a raster sprite's native pixel dimensions and internal composition (how much padding, where the arm actually is) can't be known from a search-result description, only from the file itself.

## Risks / Trade-offs

- **The user hasn't supplied the actual file(s) yet — apply is blocked on that**, not on anything technical. The loading infrastructure and `drawAngler()` rewrite can be built and verified with a placeholder/known test image if needed, but final positioning needs the real sprite.
- **Pixel art at a small render size can look muddy rather than crisp** if scaled to a non-integer multiple of its native size. Mitigation: once the real sprite's native dimensions are known, prefer scaling to a whole-number multiple where the on-screen size allows, and verify visually rather than assuming any particular scale factor reads well.
- **A 404 or slow load silently drawing nothing** is a deliberate trade-off (decision 1) — acceptable because the dock/rod/line still render and read fine without the figure for a frame, unlike a hard gate that could hang the whole game.
