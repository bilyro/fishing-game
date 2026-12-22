## Context

See `proposal.md` - Why. `drawShadow()` (`render-creatures.ts`) currently branches on `creatureSpriteReady(s.id)` (all 33 species today) to draw a solid-color mask derived from that species' own sprite alpha (`drawShadowSprite()` → `creatureSilhouetteMask()`, `creature-sprites.ts`), or, for a spriteless species, a `switch (s.shape)` block that draws one of six distinct hand-built outlines (fish/marlin/shark/angler share one tapered-body outline; puffer, squid, ray, crab, jelly are each bespoke; boot/can fall through to a generic ellipse). Sizing (`L = effectiveL(s, sizeT)`) was just audited and fixed in `swim-shadow-scaling` and is out of scope here — this only changes what gets drawn *at* that size.

One related wrinkle the proposal doesn't call out: `crabDanceOffset()` (self-gated on `f.species.shape === "crab"`) already fires during the hidden/swimming phase, giving crabs a small sideways shuffle no other species has. That's a motion-based species tell, not a shape-based one, but it defeats the same goal — a player who learns "the shadow that shuffles is a crab" has the same unfair information as one who learns "the ray-shaped shadow is a ray."

## Goals / Non-Goals

**Goals:**
- One shared silhouette shape/draw call for every species in `drawShadow()`, replacing both the sprite-mask path and the `switch (s.shape)` block.
- No visual cue in the hidden/swimming state should let a player infer species — this covers motion (crab-dance) as well as shape.
- Preserve every non-identifying effect exactly as-is: `effectiveL()` sizing, depth-fade alpha, Phantom tint, golden glow, spook flinch-scale.
- Remove the sprite-mask machinery this makes dead code.

**Non-Goals:**
- Not touching `effectiveL()`/`visualScale` or redoing the size audit — already correct, sizing is orthogonal to shape.
- Not changing `drawCreature()`'s full-color reveal — still each species' real shape/sprite, unchanged.
- Not changing the "interested"/"spooked" mood ring indicators in `drawFish()` — already species-agnostic (just a pulsing ring + `!`/`?`), no change needed.

## Decisions

- **Generic shape: reuse the existing `default` (boot/can) ellipse treatment** — `ctx.ellipse(0, 0, L * 0.34, H * 0.7, ...)` with its existing subtle idle wobble (`ctx.rotate(Math.sin(body * 0.4) * 0.14)`) — for every species, rather than inventing a new bespoke "generic fish blob" shape. It's already tuned, already reads as a plausible vague creature-in-water shape, and is the smallest change that satisfies the goal.
  - Alternative considered: a purpose-built oriented shape (heading-facing oval with a small tail-notch, using `swimPath()`-style undulation on a single neutral profile instead of a per-species one). More "alive"-feeling, but it's new bespoke art/motion tuning for a shape whose entire point is to be *unremarkable* — not worth the extra surface area. Can revisit later if the reused ellipse reads as too static in practice.
- **Orient to heading for every species**, retiring the `flat` (crab/boot/can/jelly get no heading rotation) distinction *for this function only*. `flat` existed to accommodate specific shapes without a strong forward-facing read; the shared ellipse doesn't need that special case, and orienting it to `f.angle`/`f.dir` like every other species keeps "something is swimming this way" readable. `drawCreature()`'s own `flat` handling is untouched — it still governs the real reveal shapes, where it's still meaningful.
- **Suppress `crabDanceOffset()` in `drawShadow()`** — pass `0` instead of calling it, so the hidden-phase silhouette never shuffles regardless of species. `drawCreature()` keeps calling it normally; a revealed/caught crab still dances exactly as before. This directly closes the motion-tell gap noted in Context.
- **Delete `drawShadowSprite()` and `creatureSilhouetteMask()`** (`creature-sprites.ts`) rather than leaving them unused — nothing will call them once every species goes through the shared ellipse, and per this project's conventions, dead code doesn't stay around "just in case." `creatureSpriteReady()`/`creatureSpriteImage()` stay — `drawCreature()` still needs them for the reveal.

## Risks / Trade-offs

- [Risk] Some of the game's existing visual variety — a manta-shaped shadow gliding by, a shark fin silhouette — was itself a nice touch even before catching anything → Mitigation: this is the change the user explicitly asked for (shape shouldn't be a tell); size, golden/phantom tint, and the reveal moment's payoff are all preserved or arguably improved (the reveal is a bigger surprise now).
- [Risk] Suppressing crab-dance in the hidden phase is scope the proposal didn't explicitly name → Mitigation: it's a direct instance of the same problem the proposal describes (a species-identifying cue while hidden), documented here so it isn't a surprise; flag it to the user if they'd rather keep it.
