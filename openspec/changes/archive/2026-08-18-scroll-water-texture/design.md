## Context

`drawWater()`'s texture layer was deliberately made expensive-fill-free by
`fix-water-texture-lag`: the tiled texture is pre-stamped once into
`waterTexTiled` (rebuilt only on resize), then composited into `waterFull`
via a single plain `drawImage` on a throttled rebuild (every
`WATER_REBUILD_INTERVAL` = 0.2s, currently only for day/night color
changes) — never a per-frame pattern fill. Any scroll approach has to keep
that shape: no per-frame work, no reintroducing a full-canvas pattern fill.

## Goals / Non-Goals

**Goals:**
- The texture visibly drifts over time.
- Zero added per-frame cost — the scroll must ride the existing throttled
  rebuild, not add a new hot-path operation.
- No visible seam or gap at the scroll wrap point.

**Non-Goals:**
- No change to scroll direction/speed tuning beyond a reasonable first pass
  (simple constant-speed horizontal drift) — not attempting to simulate
  current/wind direction tied to weather state.

## Decisions

- **Pad `waterTexTiled` by one extra tile-width and draw it at a negative,
  wrapping x-offset**, rather than re-tiling the whole buffer every rebuild
  or drawing multiple wrap-around blits. `ensureWaterTexTiled()` already
  tiles the full water-area width; widening that by one `WATER_TEXTURE`
  tile-width and always drawing from an offset in `[0, tileWidth)` means the
  padded buffer fully covers the visible area at any offset — one
  `drawImage` call, same as today, no wraparound logic needed. The
  expensive per-tile stamping loop still only reruns on resize, exactly as
  before; only the *offset used when blitting the cached buffer* is
  time-dependent.
- **Offset computed at rebuild time, not per-frame** — `state.time *
  WATER_SCROLL_SPEED`, wrapped into `[0, tileWidth)`. Consistent with the
  existing color-driven rebuild throttle; at a slow scroll speed the
  0.2s-stepped motion is smooth enough to read as drifting rather than
  jumping.
- **Horizontal-only drift**, no vertical component — simplest change that
  reads clearly as "water moving," matches the request, and avoids needing
  to pad the tile buffer's height too.

## Risks / Trade-offs

- [Risk] A visible seam if the padding math is off by even one pixel →
  Mitigation: pad by exactly one full tile width and keep the offset
  strictly within `[0, tileWidth)`, so the padded buffer's right edge
  always extends at least one full tile past whatever's visible.
