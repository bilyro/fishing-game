## Context

See proposal.md for motivation and the resolution/format guidance. Current state:

- `drawCreature()`/`drawShadow()` (`render-creatures.ts`) share one transform stack — `ctx.translate` to position (plus crab-dance offset), heading rotation + vertical flip (or a flat scale+jelly-spin for bottom-dwellers), spook flinch scale, then a `switch (s.shape)` that draws one of a handful of procedural silhouettes (`swimPath()` with a per-shape `PROFILE` function, or bespoke shape code for crab/boot/can/jelly). Golden-catch glow is a separate call before the switch, unaffected by which shape is drawn.
- `assets.ts` (`image-based-angler-sprite`) established the pattern for this project's *first* image: a plain `new Image(); img.src = "..."`, checked each frame via `.complete && .naturalWidth > 0`, with **no** `onerror` handling — a load failure there just meant "not ready yet" forever, which was an acceptable trade-off for one asset that's expected to exist.
- That "not ready forever" behavior is wrong for this change: a missing `assets/fish/<id>.png` isn't a bug to wait out, it's the normal, expected state for any species whose art hasn't been supplied yet — most of them, for a long time. The loader needs to distinguish "still loading" from "confirmed absent" so `drawCreature()` can commit to procedural rendering immediately and permanently for that species, not silently draw nothing while hoping.
- `SPECIES` (`config.ts`) already has a unique `id` per entry — the natural, zero-maintenance key for a filename convention.

## Goals / Non-Goals

**Goals:**
- Zero code changes required to add one species' art later — drop `assets/fish/<id>.png` in, it's picked up automatically next load.
- No species ever regresses to *not rendering* — every species draws either its image (if confirmed present) or its exact current procedural look (if not), never nothing.
- Reuse the existing transform stack as-is for image-based fish — only the shape-drawing step itself changes, so flinch, dance, spin, glow, and depth-alpha all keep working unmodified.

**Non-Goals:**
- Not building multi-frame sprite-sheet animation per species (the fisherman's 4-frame idle strip) — this MVP is one static image per species, kept alive with a whole-image bob instead of a swim-wave. Multi-frame support is a natural later extension of the same file-convention idea, not built now.
- Not changing `SPECIES` data or adding a manifest file listing which species have art — presence is discovered by attempting the load, not declared.
- Not touching non-fish creature rendering elsewhere (HUD icons, logbook thumbnails) — scoped to `drawCreature()`/`drawShadow()` only.

## Decisions

**1. Filename-by-id convention, attempted for every species at boot, no manifest.** `assets/fish/<species.id>.png` for all ~34 species — most will 404 initially, which is cheap (a same-origin local file lookup) and self-resolves as the user adds more art over time. Rejected a manifest/opt-in list: it would need editing every time a new sprite is added, working against the "just drop a file in" goal.

**2. Explicit `onload`/`onerror`, not just `.complete` polling.** Each sprite gets a definitive state — `"loading" | "ready" | "absent"` — set once by its own load/error event, not inferred from `.complete` alone (which is also `true` after a failed load, indistinguishable from "not attempted yet" without also checking `naturalWidth`, and doesn't rule out a load that's still in flight vs. one that will never succeed). `drawCreature()` only takes the image branch when a species is `"ready"`; `"loading"` and `"absent"` both fall through to procedural, so a fish never flickers between the two or waits indefinitely.

**3. A whole-image idle bob replaces the swim-wave for image-based fish, reusing existing per-instance phase fields.** `f.bodyPhase` already drives the current wave; for an image, apply it instead as a small `ctx.translate`/`ctx.rotate` wobble around the image draw call (same idea as the angler's idle sway) — enough to read as "alive" without needing per-species animation frames the user hasn't supplied.
  - *Alternative considered*: no motion at all for image-based fish, just a static placement. Rejected — every other creature in the water is constantly moving; a single frozen fish among moving ones would read as broken, not as intentionally different.

**4. Silhouette mode derives from the image's own alpha, not a separate asset.** While a fish is hidden (`CONFIG.HIDE_FISH`), `drawShadow()` needs a solid-color silhouette. For an image-based fish: draw the sprite to an offscreen canvas once (cached per species, not every frame), then fill it solid using `globalCompositeOperation = "source-in"` — the same technique already used elsewhere in this codebase's spirit of deriving one visual from another rather than requiring a second asset.

## Risks / Trade-offs

- **34 initial 404s at boot** (before any art exists) is slightly wasteful but not meaningfully costly for a small local/static game — no server cost, no user-visible delay, and it shrinks over time as real sprites are added. Not worth a manifest file's maintenance cost to avoid.
- **A whole-image bob is visibly less fluid than the current per-vertex swim wave** — this is an accepted, explicit trade-off (decision 3) for not requiring the user to hand-animate 34 species; if a specific species' bob reads as too stiff once its real image is in, that's a tuning pass on that one sprite, not a system redesign.
- **Silhouette caching (decision 4) must invalidate correctly if a sprite reloads or changes** — low risk in practice (images don't change at runtime in this project), but confirm the cache is keyed per-species and never shared across species during apply.
