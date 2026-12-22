## Context

See proposal.md for the research and motivation. Current state:

- `ANGLER` (`scenery.ts`): `{ grid: 15, clipX: 9.2, clipY: 5.2, body: "<path>", head: "<path>" }` — a 15×15-unit authoring grid, with everything below `clipY` (the icon's own pier, not used) dropped. The bounding box (`9.2` wide, `5.2` tall) is already wider than tall, i.e. already authored as a leaning/crouching figure, not a standing one — the redesign keeps that same box, just makes the silhouette read more clearly as "a person leaning forward with a rod" instead of a generic rounded blob.
- `drawAngler()` (`render-scene.ts`) fills `body`+`head` solid, then re-clips to `body` for a horizontal jacket-color band and to `head` for a cap-color band, adds a blink dot, and applies idle sway + fight-lean via a single `ctx.rotate()` around the feet. None of this depends on the exact path shape beyond it being a closed, fillable region within the `clipX`×`clipY` box — safe to swap.
- `ANGLER_POSE` (`render-scene.ts`) separately fixes `handX`/`handY` (`193, 177`, in the outer virtual-canvas space, not the 15-unit grid) as where the game's own drawn rod visually starts — this is tuned by eye against the current figure's arm, not derived from its path data, so it can be re-tuned by eye against the new figure the same way.
- The NPS/AIGA "fishing pier" pictogram (rendered and visually inspected during research — see proposal.md) shows a figure leaning forward over a rail, one arm extended up and out to the rod, round head, torso occluding the legs below the rail. Its own SVG fuses the arm, rod, and dangling line into a single path and includes pier/water shapes this game already draws separately — reused as a *pose reference*, not as literal path data to import.

## Goals / Non-Goals

**Goals:**
- A clearly-readable forward-leaning figure: round head, leaning torso, one arm reaching toward the rod grip — replacing the current shape's generic rounded-blob read.
- Keep every other constant (`grid`, `clipX`, `clipY`, `ANGLER_POSE.x`/`scale`, the whole `drawAngler()` pipeline) unchanged, so this is a drop-in shape swap, not a re-architecture.

**Non-Goals:**
- Not adding a second/alternate character or a cosmetic-selection system for it (the user confirmed: redesign the one that exists).
- Not touching the rod itself, the line, the cast/fight animation, or the dock/pier art — only the two `ANGLER` path strings and (if needed) `handX`/`handY`.

## Decisions

**1. Hand-author new path data rather than importing the NPS pictogram's own path.** That file's arm+rod+dangling-line are one fused, continuous path (confirmed by rendering it during research), and it also includes pier and water-ripple shapes this game already draws itself via `drawDock()`/`drawWater()`. Surgically extracting "just the body, no rod" from a fused path risks a malformed/unclosed shape. A small hand-authored path matching the *pose* (round head, forward-leaning torso, one raised/reaching arm) is both safer and more consistent with how this codebase already treats its other procedural art (e.g. `drawGearIcon()`'s hand-drawn primitive shapes) — the existing `ANGLER` being a directly-imported SVG blob is the exception here, not the pattern to keep extending.
  - *Alternative considered*: keep importing real SVG path data, just from a different/better source. Rejected for the reason above — every candidate "person fishing" pictogram found during research fuses the rod/line into the body path the same way, since that's how this pictogram family is drawn.

**2. Exact path coordinates are decided during apply, not fixed here, via the same render-and-look loop this session has used for every other pixel-level decision.** Freehand-authoring cubic bezier coordinates for a good-looking silhouette without ever rendering them is unreliable — unlike a rectangle's `x`/`y`/`w`/`h`, a hand-drawn body shape either reads as a person or it doesn't, and that's only knowable by looking at it. The concrete plan: render the game at a large debug scale in the browser, screenshot the figure, and adjust the path's control points until the silhouette clearly reads as a leaning figure with head/torso/arm — the same iterate-and-verify approach already used for every other visual change this session, just applied to a path shape instead of a layout number.

**3. `ANGLER_POSE.handX`/`handY` get re-tuned by eye against the new arm, only if the current values no longer line up.** These were never derived from the old path's coordinates (they're independent constants in a different coordinate space), so there's no formula to update — just a visual check once the new shape is in place, exactly how the current values were originally set.

## Risks / Trade-offs

- **A hand-authored silhouette could read worse than the pictogram-quality reference it's inspired by**, since it's simpler by necessity (no fused rod detail, no rail structure). Mitigation: judge it at the game's actual on-screen scale (the figure renders quite small — `ANGLER_POSE.scale = 13` inside a already-small dock scene), not at a zoomed-in debug size alone; a shape that looks slightly plain up close can still read perfectly well as "a person fishing" at the size it's actually seen.
- **Changing the body path changes where the jacket-band `fillRect()` and the head-cap `fillRect()` land relative to the new silhouette**, since those are clipped to the path's own shape at fixed normalized offsets (`fillRect(0, 2.2, clipX, 2.4)` for the jacket, `fillRect(0, 0, clipX, 0.75)` for the cap). Mitigation: re-check both color bands still land on the torso/head respectively after the shape changes, adjusting their fixed offsets if the new proportions shift where "torso" and "head-top" actually are within the box.
