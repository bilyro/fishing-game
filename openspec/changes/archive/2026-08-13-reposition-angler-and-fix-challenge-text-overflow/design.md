## Context

See `proposal.md` - Why. `ANGLER_POSE = { x: 70, y: 0, ... }` (`render-scene.ts`) is the fisherman's fixed on-screen anchor; `ANGLER_POSE.y` is derived from `CONFIG.WATER_TOP` (unaffected by this change), but `x` is a bare constant. The rod itself always curves from the fisherman's hand (`ANGLER_POSE.handX/handY`, computed from `x` each frame) to a *fixed* rest point, `CONFIG.ROD_X/ROD_Y` (305, 188) — moving the fisherman changes where the curve starts, not where it ends. Separately, `CHAL_CHIP` (`render-hud.ts`) sits at a fixed `x: 30, y: 186, w: 176`, deliberately kept clear of the cast-preview arc and reel panel per its own comment — the fisherman's sprite (108×108 at `ANGLER_DRAW_SCALE`) already overlaps this chip's bounding box today at `x=70` (sprite spans 70–178, chip spans 30–206) without apparent visual problems in practice (semi-transparent chip, sprite's actual opaque pixels don't fill its full bounding box) — moving the fisherman right increases that overlap, not introduces a new kind of it.

## Goals / Non-Goals

**Goals:**
- Move the fisherman visibly right without cramping the rod's hand-to-tip curve (`CONFIG.ROD_X = 305` is the hard right boundary to stay clear of) or making the existing sprite/chip bounding-box overlap look worse than today's already-accepted version of it.
- Guarantee challenge-chip text never renders past the chip's border, for any string in the current or a reasonably longer future `CHALLENGES` pool.

**Non-Goals:**
- Not moving or resizing `CHAL_CHIP` itself, and not re-deriving the cast-preview-arc clearance reasoning behind its current `x: 30` — out of scope, and the geometry actually measured (see Decisions) shows the arc's true leftmost point is `CONFIG.ROD_X = 305`, well clear of the chip regardless.
- Not moving `CONFIG.ROD_X`/`CONFIG.ROD_Y` or `CAST_MIN_X` — the rod's rest position and cast-distance range are gameplay-tuned values, unrelated to where the character stands.

## Decisions

- **`ANGLER_POSE.x`: 70 → 110.** With the sprite's 108px draw width, this spans 110–218 — comfortably on the now-300-wide dock (82px of clear deck to its right), and leaves 87px of clearance before `CONFIG.ROD_X = 305` (down from today's 127px gap, but confirmed by directly reading `drawCastMeter()`'s aim-preview arc that its curve's control point x is the midpoint of `ROD_X` and the landing x — always ≥ `ROD_X` itself — so the arc's true leftmost point is exactly `ROD_X`, not further left; 87px of margin is ample). Treat as a starting point, same as every other position/size choice this session — easy to nudge again after seeing it live.
- **Ellipsis truncation over widening the chip.** Widening `CHAL_CHIP` was considered, since the measured clearance to the cast-preview arc (`CONFIG.ROD_X = 305`) leaves more room than the chip currently uses — but rejected for this change: it reopens layout reasoning (`CHAL_CHIP`'s comment references clearance from "the arc," "the steering pad," and "the reel panel" at once) that isn't fully re-verified here, where a same-size fix (truncate, don't resize) is strictly lower-risk and fully solves the reported bug (text must never cross the chip's border) on its own. Implementation: after `chalTextSize()` hits its floor and the text still doesn't fit `maxW`, trim characters from the end and append "…" until `ctx.measureText()` fits, same floored font size.
- **Fisherman/chip bounding-box overlap: accepted, not fixed.** Already present today at `x=70`; moving to `x=110` increases it somewhat. Not treated as a new bug to solve in this change — verify visually that it still reads fine (semi-transparent chip, sprite's own silhouette not filling its full box) rather than assuming it does.

## Risks / Trade-offs

- [Risk] `x=110` is a judgment call, not a measurement of what "more to the right" should mean exactly → Mitigation: same as every sizing/position change this session — verify visually, adjust again if it doesn't read as intended.
- [Risk] Increased sprite/chip bounding-box overlap could look worse than today once actually visible at the new position → Mitigation: explicitly called out above for visual verification during apply, not assumed safe.
