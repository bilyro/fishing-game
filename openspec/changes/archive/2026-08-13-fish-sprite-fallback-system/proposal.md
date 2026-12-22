## Why

Follow-up to `image-based-angler-sprite`: the user wants to bring their own pixel-art pictures in for the fish too — eventually all ~34 species. Unlike the fisherman (one character, one required asset), this can't be an all-or-nothing swap: the user won't have 34 images ready at once, and every species' current procedural rendering (`drawCreature()`/`drawShadow()`, `render-creatures.ts`) is already a genuinely rich continuous swim animation — a per-species image should only replace it once that specific image actually exists, never regress a species to nothing while art is still pending.

## What Changes

- Add a per-species image convention: any species whose `id` has a matching PNG at `assets/fish/<id>.png` uses it; every species without one keeps its exact current procedural rendering, unchanged. No code edits needed to add a new species' art later — just drop the correctly-named file in.
- `drawCreature()` and `drawShadow()` (`render-creatures.ts`) each gain an image-drawing path, used only when that species' sprite has *definitively* finished loading successfully — not "still loading," which falls through to procedural exactly like a missing one does, so nothing ever silently fails to render.
- Image-based fish keep the full existing transform stack (position, heading rotation/flip, spook flinch-scale, crab-dance offset, jellyfish idle-spin, golden-catch glow, depth/hidden-mode alpha) — only the body-shape drawing itself swaps from procedural silhouette to `drawImage()`. A lightweight whole-image bob replaces the per-vertex swim wave a static image can't do.
- `drawShadow()`'s silhouette mode (used while a fish is still hidden/unidentified) derives a solid-color silhouette from the image's own alpha channel via canvas compositing, so hidden image-based fish still read correctly as "something's there" without revealing the art early.

## Capabilities

### New Capabilities
(none — this extends the existing creature-rendering capability, it doesn't add a new player-facing one; see `skip_specs: true`)

### Modified Capabilities
(none — no capability-spec-level behavior changes)

## Impact

- `src/render-creatures.ts`: `drawCreature()`/`drawShadow()` gain an image-path branch; a new small idle-bob replaces the swim-wave specifically for image-based fish.
- New `src/creature-sprites.ts` (or similar): a per-species sprite loader/registry, following the same non-blocking `Image()` pattern `assets.ts` established for the angler, but with explicit `onload`/`onerror` handling so a missing sprite is a permanent, correct "use procedural" decision rather than a perpetual "still loading."
- No changes to `state.ts`, `update.ts`, `config.ts`'s `SPECIES` data, or any gameplay logic — sprite presence is purely a rendering-time file lookup by species `id`, not new data.

## Resolution & format guidance (for the pictures themselves)

- **Format: PNG**, transparent background — required for compositing over the water.
- **Style: pixel art**, matching the fisherman, so the whole game stays visually consistent (this reuses the already-global `imageSmoothingEnabled = false`, no per-image toggle needed).
- **Size: roughly match each species' own `length` value** (in `config.ts`'s `SPECIES` array, virtual pixels) as a square canvas, since species range enormously — from ~30-50 (crabs, small bait fish) to ~250-350 (legendary sharks/marlins). As a rough guide:
  - Small (length ~30-55): 48-64px
  - Medium (length ~55-100): 96-128px
  - Large (length ~100-180): 160-224px
  - Extra-large/legendary (length ~180-350+): 256-384px
