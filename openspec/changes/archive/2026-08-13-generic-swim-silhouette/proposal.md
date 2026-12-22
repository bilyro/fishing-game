## Why

Right now, while a fish is swimming and hidden (`CONFIG.HIDE_FISH`), it still draws its own species-specific silhouette outline — a shark-shaped shadow, a ray-shaped shadow, a crab-shaped shadow, a jelly-shaped shadow, and (since `fish-sprite-fallback-system`) a shape derived directly from each sprite's own alpha channel. A player who learns to recognize these outlines gets a real species tell before ever hooking anything, undermining the game's own stated promise ("You cannot see them swimming — you find out what you hooked when you pull."). `swim-shadow-scaling` (archived) made sure the silhouette's *size* honestly reflects the species; this change makes sure its *shape* doesn't leak species identity at all — every species reads as the same generic silhouette while swimming, differing only in size (and the existing golden-glow/phantom/mood cues, none of which are species-specific either).

## What Changes

- Replace the per-species silhouette drawing in `drawShadow()` — both the procedural `switch (s.shape)` block and the sprite-alpha-mask path (`drawShadowSprite()`/`creatureSilhouetteMask()`) — with one shared, generic silhouette shape used for every species while hidden/swimming.
- The generic shape is sized exactly as today (`effectiveL()`, unchanged — same `L` used for both the shadow and the eventual full-color reveal, so nothing about the already-audited size scaling needs to be redone) and keeps every other existing per-frame effect that isn't species-shape-specific: depth-fade alpha, the Phantom's darker/bigger tint, golden glow, spook flinch-scale, and heading-based orientation.
- Remove the now-dead sprite-mask machinery this replaces (`drawShadowSprite()`, `creatureSilhouetteMask()` and its cache in `creature-sprites.ts`) — nothing will call it once every species goes through the one generic shape.
- No change to the full-color reveal: `drawCreature()` (shown once a fish is biting/reeling) still draws each species' real procedural shape or sprite art, completely unaffected — the mystery is only about what's swimming, never about what you've actually hooked.

## Capabilities

### New Capabilities
(none — this modifies how the existing creature-rendering capability draws the hidden/swimming state; no new player-facing capability; see `skip_specs: true`)

### Modified Capabilities
(none — no capability-spec-level behavior changes tracked in this project; the "you can't identify a fish before catching it" intent is unchanged, this closes a gap where the shadow shape itself was already giving it away)

## Impact

- `src/render-creatures.ts`: `drawShadow()` — its `switch (s.shape)` block and the `creatureSpriteReady(s.id)` branch both get replaced by a single generic-shape draw call; `drawShadowSprite()` removed.
- `src/creature-sprites.ts`: `creatureSilhouetteMask()` and its cache removed (no longer called by anything); `creatureSpriteReady()`/`creatureSpriteImage()` stay — still used by `drawCreature()`'s full-color reveal.
- No changes to `state.ts`, `update.ts`, `config.ts`'s `SPECIES` data, or `effectiveL()`/`visualScale` — sizing is unchanged, only the shape drawn at that size changes.
