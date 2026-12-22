## Context

`plantLakebed()` (`render-scene.ts`) is called once, at boot, right alongside `placeStars()`/`placeClouds()`/`placeCaustics()`/`placeWaveBands()`/`placeRain()` — the "rolled once from the seeded RNG" family. It draws from one fixed pool (`plants = ["seaweedGreen", "seaweedWarm", "grass"]`, `rocks = ["rockA", "rockB"]`) and writes the result straight into `state.scenery`, the single array `drawScenery()` iterates every frame. Nothing else reads or writes `state.scenery` (confirmed — only `render-scene.ts` touches it).

The location toggle (`boot.ts`, the title-screen tap handler) just reassigns `state.location = nextLocation()` and returns; it does nothing else location-dependent today except let `drawSky()`/`drawWater()` branch on `state.location === "reef"` for the existing tint. There is currently no hook where "location just changed" triggers any other work.

See `proposal.md` for why this is changing and the asset-sourcing/processing pipeline this reuses.

## Goals / Non-Goals

**Goals:**
- Dock, Reef, and Deep Channel each read as visually distinct lakebed terrain: Dock keeps its current rocks/seaweed/grass; Reef gets coral formations; Deep Channel gets large jagged abyssal rock/cliff formations.
- Switching location on the title screen shows the correct terrain immediately, with no flash of the wrong location's scenery on the first frame.
- Same "given SEED always grows the same lake" determinism `plantLakebed()` already has — each location's layout is fixed, not re-rolled every time you toggle to it.

**Non-Goals:**
- No change to which fish species spawn where — that's already handled independently by `pickSpecies()`/`SPECIES[].location` (`spawn.ts`/`config.ts`) and isn't touched.
- No new sky/water tint work for the Deep Channel. The Reef's existing `REEF_TINT` stays as-is; a Channel tint is a reasonable future follow-up but is a separate, smaller change and not required to make the terrain itself look distinct.
- No per-tile animation beyond what plants already have (the sway `drawScenery()` already applies to anything with `plant: true`) — the new abyssal rocks are `plant: false`, same as today's rocks, and coral is `plant: true` so it sways gently like seaweed.

## Decisions

**Build all three locations' layouts once at boot, cache them, and swap the active reference on location change — not a re-roll per toggle.** `plantLakebed()` changes from "build one array, assign to `state.scenery`" to "build three arrays (dock/reef/channel), keep them in a module-level cache, and point `state.scenery` at whichever one matches the current `state.location`." A new exported helper, `selectSceneryForLocation(loc)`, just does the cache lookup and reassigns `state.scenery` — called once from `plantLakebed()` itself (for the boot-time default) and again from `boot.ts`'s location-toggle handler right after `state.location = nextLocation()`. This keeps the toggle handler a one-line addition and keeps determinism: each location's own RNG draws happen exactly once, in a fixed order (dock, then reef, then channel) at boot, so a given SEED always produces the same three lakebeds, matching the existing guarantee for the single lakebed today.

**Per-location sprite pools and counts, not a shared pool with per-location filtering:**
- **Dock** (unchanged): `plants = ["seaweedGreen", "seaweedWarm", "grass"]`, `rocks = ["rockA", "rockB"]`, same counts/scale ranges as today (26 background + 16 foreground plants, 7 rocks).
- **Reef**: `plants = ["seaweedWarm", "coralA", "coralB"]` (drop `grass` and plain `seaweedGreen` — a coral reef doesn't read as a grassy lake floor), `rocks = ["rockA", "rockB"]` kept as-is for scattered reef rubble between coral clusters. Same counts as Dock — the Reef isn't sparser, just differently dressed.
- **Deep Channel**: `plants = []` (no plant life this deep — matches the existing "Abyssal" tier's dark, empty framing), `rocks = ["abyssalRockA", "abyssalRockB"]`. Fewer, larger formations than the other two locations: 4 rocks (not 7) at a wider scale range (`rand(1.6, 3.2)` vs. today's `rand(0.9, 2.1)`) so they read as mountain/canyon-scale features looming out of the dark rather than lake-bed pebbles. The background/foreground plant bands are simply skipped for this location (loop count 0), not replaced with anything else.

**Two new sprite pairs, reusing the exact asset pipeline this project always uses** (see `pixel-art-rocks-and-seaweed`, `pixel-art-mountains`, `pixel-art-clouds` for precedent): a `.jpeg`/similar raw source is generated externally from a prompt below, dropped into `assets/scenery/`, then run through the flood-fill background-removal + bbox-crop pipeline (`fix_transparency.py`/`fix_scenery.py`, rebuilt in the job's scratch venv same as every prior asset session) to produce the final transparent PNG. Two variants per new type (coral A/B, abyssal-rock A/B) for the same reason the original rocks got two variants — placed multiple times, so a single sprite would look obviously repeated.

**No change to `SceneryItem`'s shape.** `key`, `plant`, `scale`, `alpha`, `sink`, `phase`, `bend`, `flip`, `depth` are all generic enough to describe coral and abyssal rocks too — only the *pool* of keys and the *counts/ranges* fed into `plantLakebed()` vary per location, not the data shape itself or `drawScenery()`'s rendering logic.

## Suggested generation prompts

```
Pixel art asset, a coral reef formation, side-on view, for a 2D lakebed
scenery sprite in a casual fishing game. Flat-shaded retro pixel art
style, clean hard-edged pixels, no anti-aliasing blur, no outline glow.
A cluster of branching/fan coral in warm reef tones (coral pink, orange,
soft purple) with a few small highlight bands for depth/shading. Fully
transparent background — coral silhouette only, nothing else in frame
(no water, no fish, no sand, no text). Roughly square canvas, coral
occupying most of the frame with a small margin, base sitting flat on
an implied floor line at the bottom edge (matches how the game's
existing lakebed rocks are anchored — see rock-a.png/rock-b.png for
style reference).
```

```
Pixel art asset, a jagged underwater rock/cliff formation — mountain-
scale, meant to loom in a deep, dark abyssal trench. Side-on view, flat-
shaded retro pixel art style, clean hard-edged pixels, no anti-aliasing
blur, no outline glow. Dark, cool-toned rock (charcoal/deep slate blue
family, matching the game's night/abyssal palette — see the mountain
backdrop sprite and the existing rock-a.png/rock-b.png for tone
reference), a few flat shading bands for depth, irregular jagged
silhouette (not a rounded boulder — this should read as a small cliff
or spire, taller and sharper than the existing lakebed rocks). Fully
transparent background — rock silhouette only, nothing else in frame.
Roughly square-to-tall canvas, base sitting flat on an implied floor
line at the bottom edge.
```

Four source images needed in total, not two — `pixel-art-rocks-and-seaweed`'s own precedent generated Rock A and Rock B as two fully independent images (same prompt template, different silhouette), not one image split or mirrored into two. Same approach here: run the coral prompt above twice (independently, for a visibly different silhouette each time) for coralA/coralB, and the abyssal-rock prompt twice for abyssalRockA/abyssalRockB.

## Risks / Trade-offs

- [Risk] A generated coral or rock image comes back with a faked checkerboard "transparent" background instead of real alpha — this has bitten the fish sprites and the dock before. → Mitigation: same verification step already standard in this project — decode the actual alpha channel programmatically, don't eyeball it.
- [Risk] Caching three scenery arrays at boot instead of one triples `plantLakebed()`'s one-time RNG draw count and memory footprint (a few dozen extra small objects) — negligible, but worth naming since it's a real, if tiny, change from "one array" to "three arrays, two of them idle at any given time."
- [Risk] If the Deep Channel's rock scale range is pushed too far, formations could clip into the HUD or read as oversized relative to fish/angler. → Mitigation: verify visually in-browser at the actual chosen `rand(1.6, 3.2)` range before finalizing; tune down if it looks wrong rather than committing to the number in this doc.
