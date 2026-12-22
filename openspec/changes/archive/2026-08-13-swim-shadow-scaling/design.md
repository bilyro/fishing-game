## Context

See `proposal.md` - Why. Two render paths both need to produce a silhouette whose size honestly reflects the species: the procedural `switch (s.shape)` silhouette in `drawShadow()` (`render-creatures.ts`), used for every species without a sprite, and the image-mask path `drawShadowSprite()` → `creatureSilhouetteMask()` (`creature-sprites.ts`), used for the 33 species with `assets/fish/<id>.png` art. Both are handed the same `L = s.length * (0.82 + 0.36 * sizeT)`, but `L` only controls the *bounding box* passed to `drawImage`/the procedural drawing calls — it does not guarantee the *visible filled area* scales the same way across species, since each sprite's actual silhouette fills a different fraction of its own square canvas (a flat ray or reef shark leaves much more of its L×L box empty than a round pufferfish does).

A prior change in this project (`fish-sprite-fallback-system`) already ran into two rendering bugs that were invisible or misleading in an ordinary screenshot — a checkerboard pattern that looked like real transparency, and a `source-atop` compositing bug that only showed up as a subtle box tint. Both were only caught by pixel-level measurement, not visual inspection. This design applies the same discipline here.

## Goals / Non-Goals

**Goals:**
- Verify, with pixel measurements (not visual spot-checks), that every species' rendered shadow silhouette has a bounding extent that scales monotonically with `config.ts`'s `length` value, across both render paths.
- Fix any species where it doesn't, with the smallest change that restores the relationship (per-species `L` adjustment, not a rewrite of the sizing formula shared by every species).

**Non-Goals:**
- Not changing the biting/reeling full-color reveal logic — already correct (see proposal.md).
- Not redesigning the `L` formula itself, or introducing a different sizing model (e.g. per-species scale multipliers) unless the audit shows the shared formula is structurally insufficient — expected to be a targeted fix, not a redesign.
- Not touching species `length` balance for gameplay (catch difficulty, scoring) — only for how fair the shadow-size read is, if that turns out to be the actual gap.

## Decisions

- **Measure the actual rendered alpha/paint extent per species, not just `L`.** For each species, draw its shadow (both `drawShadow()`'s procedural branch and, where applicable, `drawShadowSprite()`) to an offscreen canvas at a fixed `L`, then compute the bounding box of non-background pixels via `getImageData`. Compare the ratio of that bounding box's area (or diagonal) across species against the ratio of their `length` values. This catches the "technically correct `L`, but visually doesn't read as bigger" failure mode that a formula read alone can't.
  - Alternative considered: trust `L` alone (no rendering/measurement) since the formula is already shared and provably correct in isolation. Rejected — it was exactly this kind of "the code path looks right" reasoning that missed the fake-checkerboard and `source-atop` bugs in the prior change; both were only caught by rendering and measuring actual pixels.
- **Fix at the `L`-derivation or per-species level, not the shared formula**, if a gap is found. The `0.82 + 0.36 * sizeT` formula is shared by every species and both draw paths; a species-specific fill-fraction mismatch is a property of that species' art/shape, not of the formula, so the fix belongs there (e.g. a per-species size-compensation factor already exists as a natural extension point via `sizeOverride`, or the sprite's source art can be re-cropped tighter to its silhouette).

## Risks / Trade-offs

- [Risk] A genuine fix might require re-cropping/re-exporting one or more of the 33 sprite PNGs (if a species' silhouette fills far too little of its canvas to ever read as appropriately large) → Mitigation: prefer a code-level compensation (adjust that species' effective `L` multiplier) over re-touching image assets, since the assets are user-supplied and were already put through a delicate background-removal pipeline in the prior change; only re-crop if a multiplier can't reasonably compensate.
- [Risk] "Monotonic scaling" is a fuzzy target — species aren't meant to be pixel-perfect proportional to `length` (art style, silhouette shape, and readability at small sizes all matter too) → Mitigation: the audit checks for *directionally correct and reasonably proportioned* sizing (no species reading as same-or-smaller than a meaningfully shorter one), not exact linear scaling.
