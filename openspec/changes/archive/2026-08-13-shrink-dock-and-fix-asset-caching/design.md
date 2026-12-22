## Context

See `proposal.md` - Why. Three image-loading sites exist in this project, all following the same shape: `new Image(); img.src = "assets/<fixed-path>"`, cached by the browser under that URL, with no versioning: `ANGLER_SPRITE`/`DOCK_SPRITE` (`assets.ts`), and each fish sprite (`creature-sprites.ts`, one `Image()` per `SPECIES` entry). All three have already been edited at least once since this project started shipping image assets, and the dock alone has already caused real confusion from this exact caching gap.

## Goals / Non-Goals

**Goals:**
- Pick a new dock size that's smaller than 480×146 (reported as too big) without returning to 300×132 (reported as too small) — a middle ground, same 3.29:1 content aspect ratio already established as correct.
- Guarantee that editing an asset file on disk is reflected on the very next page load, for all three loading sites, without relying on the user (or Claude, in a future session) remembering to hard-refresh or clear cache.

**Non-Goals:**
- Not building a real build-time content-hash/versioning pipeline (e.g. webpack/esbuild asset hashing) — this project's build is a single `esbuild` bundle step with no asset-processing stage; adding one is disproportionate to the actual problem.
- Not touching the dock's anchor/position math again — verified correct in `fix-dock-sprite-anchor-and-size`; this proposal's dock-related change is pure sizing.

## Decisions

- **New dock target size: 380×116** (same 3.29:1 aspect ratio as the cropped source content) — roughly halfway between the too-small 300×132 and the too-big 480×146, closer to the original procedural dock's footprint than to the oversized one. Treat as a starting point, same as every prior size choice this session — easy to nudge again after seeing it live.
- **Cache-bust every image URL with a single shared, load-time-constant query suffix** (`?v=<value>`, the same value reused for every asset so it's one thing to reason about) rather than a per-file manually-maintained version number. A manually-bumped constant (one per file, incremented by hand whenever that specific file changes) was considered and rejected: it reintroduces exactly the same failure mode this proposal exists to close — a human (or a future session) has to remember to bump it, and forgetting silently reintroduces stale-asset confusion.
  - Alternative considered: real build-time content hashing. More correct (cache stays valid across sessions when a file *hasn't* changed, unlike a load-time constant), but requires a hashing/manifest step this project's build doesn't have — disproportionate for ~35 small PNGs on a project without a production deployment target yet.
- **Accepted trade-off of the load-time-constant approach**: every page load re-fetches every image fresh — no cross-session HTTP caching benefit, even once assets stop changing. For a project in active art-iteration mode, with a modest total asset footprint (one angler frame, one dock image, ~33 small fish PNGs), guaranteed correctness during development outweighs the repeat-load performance cost right now. Revisit with a real versioning scheme if/when this ships somewhere repeat-load performance matters.

## Risks / Trade-offs

- [Risk] Always-fresh-fetch means no offline/cache benefit on repeat visits, forever, unless someone later replaces this with real versioning → Mitigation: explicitly noted above as an accepted, revisitable trade-off, not an oversight.
- [Risk] 380×116 is another guess, not a measurement — could still read as slightly off in either direction → Mitigation: same as every dock-sizing decision this session, verify visually and treat as tunable, not final.
