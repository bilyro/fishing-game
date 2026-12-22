## Context

`drawLogbookCreatures()` (`src/render.ts:82-132`) splits the roster into two columns and lays out one row per species between `rowsTop = LOGBOOK_BODY_TOP + 54` and `rowsBottom = LOGBOOK_BODY_BOTTOM - 6`. Row spacing (`rowH`) is `min(46, (rowsBottom - rowsTop) / (maxRows - 1))` — compresses once a column needs more rows than the ideal 46px spacing allows. Icon size (`iconCap = rowH * 1.05`) scales with that spacing.

With the current 33-species roster (17/16 split), `maxRows = 17`, which compresses `rowH` to ~31px and places the **last row's center exactly at `rowsBottom`** — only 6px from the panel's true bottom edge. Icons are drawn via `drawCreature()`/`drawShadow()` with `sizeOverride = min(iconCap, sp.length * 0.5)`; for sprite-backed species, `drawCreatureSprite()` (`render-creatures.ts:94-103`) draws the sprite into an `L×L` box centered on the row's `(x, y)`, further offset by an idle bob of up to `±0.05L`. Worst case, a full-size icon (`L = iconCap = 1.05 * rowH`) reaches `L/2 + 0.05L = 0.55L ≈ 0.5775 * rowH` from its row's vertical center in either direction — far more than the 6px margin `rowsBottom` leaves. Confirmed visually: the last row's icon clips through the panel's rounded bottom corner.

## Goals / Non-Goals

**Goals:**
- Every row's icon (including its idle bob) stays fully inside the panel's bounds, for any roster size — a real guarantee, not an incidental fit.
- Preserve today's visual layout for the common case (nothing should look different at a glance with the current roster, other than the last row no longer clipping).

**Non-Goals:**
- Not touching the TANK tab (already `ctx.clip()`-guarded) or ACHIEVEMENTS tab.
- Not changing row content, sort order, or column split logic — layout math only.

## Decisions

1. **Derive `rowH` from a closed-form that reserves space for the icon's worst-case extent on both ends, instead of a fixed 6px/54px buffer.** Let `TOP` = the fixed point below the column header text (`LOGBOOK_BODY_TOP + 42`) and `BOTTOM` = `LOGBOOK_BODY_BOTTOM - 6` (kept as a small final visual buffer). Reserve fraction `K = 0.65` of `rowH` above/below each row's center for the icon (comfortably over the derived worst case of `0.5775 * rowH`, with headroom for species whose non-sprite silhouette/fin extent might run slightly larger than the sprite-path calculation covers — verify visually rather than trust the derivation alone, per this project's standing lesson). Then:
   - `rowH = min(46, (BOTTOM - TOP) / (maxRows - 1 + 2K))`
   - `rowsTop = TOP + K * rowH`
   - last row's center lands at `rowsTop + (maxRows-1)*rowH`, which by construction is `<= BOTTOM - K*rowH` — so its icon's worst-case bottom edge stays at or under `BOTTOM`.
2. **Keep `iconCap = rowH * 1.05` unchanged** — only the layout math that positions rows changes, not how large an icon is allowed to be relative to its row.
3. **Visually verify with the full roster "caught"** (not just silhouettes) before finalizing, since silhouettes and real sprites can have different worst-case extents — temporarily patch local save data (or a debug hook) to mark every species caught for a one-time visual check, then discard that state; never ship a debug hook.

## Risks / Trade-offs

- [Risk] `K = 0.65` is a derived-plus-safety-margin constant, not exhaustively proven for every existing species' silhouette/fin geometry (e.g. angler's lure, marlin's sail fin). → Mitigation: visually verify the full roster (33 species, both "caught" and "not yet caught" silhouette states) before finalizing, not just trust the math.
- [Risk] Compressing `rowH` slightly more than before (to reserve the new margins) shrinks icons a few px versus today. → Mitigation: minor and expected — the alternative is the current clipping bug; a few px smaller icons that stay on-panel is strictly better than icons that overflow it.
