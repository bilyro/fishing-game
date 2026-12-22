## Why

The player asked for the swim/catch visibility rule to be explicit and reliable: a fish should read as an unidentified silhouette while it's just swimming around, reveal in full color only once you're actually hooked into it (biting or reeling), and — critically — the silhouette's size should track the actual species size, so a big shark reads as a bigger shadow than a minnow long before you know what it is. Most of this already holds (`CONFIG.HIDE_FISH` always renders swimming fish via `drawShadow()`, which reveals via `drawCreature()` only once `state.phase` is `"biting"`/`"reeling"`, and both draw paths size themselves from the same `s.length * (0.82 + 0.36 * sizeT)` formula). This change locks that behavior in as an explicit, verified guarantee rather than an incidental side effect of the current code, and audits it specifically against the 33 new image-based sprites (`fish-sprite-fallback-system`) — a shadow derived from a sprite's alpha mask is a different code path than the procedural silhouette and hasn't been checked species-by-species for correct relative sizing.

## What Changes

- Confirm and document, as a guaranteed behavior rather than incidental code: swimming fish (not yet biting) always render as a size-scaled silhouette; hooked fish (biting or reeling) always render in full color. No new toggle — this is the one fixed rule.
- Audit shadow sizing across all 33 species with real sprite art (`assets/fish/*.png`) plus every procedural (spriteless) species: confirm the on-screen silhouette size actually reflects each species' configured `length` (30–300+ range in `config.ts`), for both the image-mask shadow path (`drawShadowSprite`) and the procedural silhouette path (`drawShadow`'s `switch (s.shape)`), and fix any species where it doesn't (e.g. a mask/bounding-box mismatch that makes a big fish's silhouette look no bigger than a small one's).
- No change to the biting/reeling full-color reveal — confirmed correct and intentional as-is.

## Capabilities

### New Capabilities
(none — this is a verification/consistency pass over the existing creature-rendering capability, not a new player-facing capability; see `skip_specs: true`)

### Modified Capabilities
(none — no capability-spec-level behavior changes; the intended behavior is unchanged, this makes sure the implementation actually matches it everywhere)

## Impact

- `src/render-creatures.ts`: `drawShadow()`/`drawShadowSprite()` — likely no logic change if the audit finds sizing already correct everywhere; any fix stays localized to how `L` is derived/applied for the affected species' shape or sprite.
- No changes expected to `state.ts`, `update.ts`, or `config.ts`'s `SPECIES` data unless the audit finds a specific species' `length` value itself needs adjusting for a fair size read.
