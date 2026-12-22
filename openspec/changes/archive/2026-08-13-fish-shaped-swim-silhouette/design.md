## Context

See `proposal.md` - Why. `drawShadow()` (`render-creatures.ts`) currently draws one shared plain ellipse (`ctx.ellipse(0, 0, L * 0.34, H * 0.7, ...)`, with its own small idle-wobble rotation) for every species — the `generic-swim-silhouette` change that introduced it. `drawCreature()`'s full-color reveal already has a proven tapered-body-with-tail treatment for its `fish`/`marlin`/`shark`/`angler` group, built from `swimPath()` (a traveling sine-wave silhouette outline) driven by a per-shape `PROFILE` function, plus a curved tail and (for shark/marlin) a dorsal fin — all filled with the species' own colors. That's too ornate and too species-specific to reuse directly for a generic silhouette (curved tail geometry tuned for a colored reveal, a dorsal fin that's deliberately a shark/marlin-only tell, per-species color fills).

A simpler version of this same idea already existed, briefly, in `drawShadow()` itself — before `generic-swim-silhouette` deleted it, the old `case "fish": case "marlin": case "shark": case "angler":` branch drew a plain 4-point tail wedge plus `swimPath(L, H, body, amp, prof)`, with `prof` selected per shape and a dorsal fin added only for shark/marlin. That's the right level of detail for a silhouette — just not, as it stood, species-neutral.

## Goals / Non-Goals

**Goals:**
- Replace the plain ellipse with a tapered fish-body-plus-tail shape, using `swimPath()` and a single fixed profile (`PROFILE.fish`) for every species — never a per-species profile, never the shark/marlin dorsal fin.
- Keep it exactly as flat/simple as the shadow color itself already is — one fill color, no per-species color, no clown stripes or other per-species decoration.

**Non-Goals:**
- Not giving crab/jelly/ray/squid/puffer/boot/can a shape-appropriate silhouette — every species, including these, gets the *same* fish-tapered shape. That's intentional, not an oversight: the entire point (per `generic-swim-silhouette`) is that shape carries no species information, and a crab swimming past as a vague fish-tail-shaped shadow is no more revealing than it was as a vague ellipse.
- Not reintroducing per-species profiles, fins, or color — that's exactly the shape-tell `generic-swim-silhouette` removed.
- Not touching `effectiveL()`/sizing, `drawCreature()`'s reveal, or the crab-dance suppression — all unchanged.

## Decisions

- **Reuse `swimPath()` + `PROFILE.fish` verbatim**, not a new bespoke profile function. `PROFILE.fish` ("widest just behind the head, tapering to a narrow peduncle") is already the plainest, most generic-looking of the four profiles — it's what most non-bespoke species already use in the full-color reveal — so it's the natural neutral default, and reusing it outright means zero new tuning surface.
- **Reuse the old (deleted) tail-wedge geometry**, not `drawCreature()`'s curved tail: a simple 4-point closed path (`moveTo`/three `lineTo`s), matching the level of detail the rest of the shadow rendering already has (one flat fill, no curve tuning). Recompute `tailY = Math.sin(body) * amp` (`amp = H * 0.28`) the same way, so the tail's motion stays phase-locked with the body's own traveling wave instead of moving independently.
- **No dorsal fin.** It existed only to make shark/marlin read as unmistakably themselves even as a silhouette — precisely the kind of shape-tell this whole silhouette effort exists to remove.
- **Drop the ellipse's separate idle-wobble rotation** (`ctx.rotate(Math.sin(body * 0.4) * 0.14)`). It existed because a static ellipse had no other motion to read as "alive." `swimPath()`'s own traveling wave already provides that motion — `drawCreature()` doesn't add any extra wobble on top of it either — so keeping the old wobble here would just be two motions layered on top of each other, softening rather than "wobble+swim" being additive at the shared shape's already-`flat`-neutral orientation.

## Risks / Trade-offs

- [Risk] A fish-tapered silhouette fits the majority of the roster's real shape better than the minority (crab, jelly, ray, squid, puffer, boot, can) — a keen player might eventually notice "the vague fish-shadow sometimes turns out to be a crab," which reads as slightly incongruous → Mitigation: it's no more informative than the plain ellipse was for those species (neither shape matches a crab), and matching the majority's real silhouette better is exactly the ask (it should look like a fish, not a blob) — the minority's incongruity is an accepted, unavoidable side effect of "one shape for everyone."
