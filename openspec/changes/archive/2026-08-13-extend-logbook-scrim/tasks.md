## 1. Extend the logbook background

- [x] 1.1 Import `worldBounds` into `render.ts` from `render-scene.ts`.
- [x] 1.2 Add `drawLogbookScrim()` in `render.ts` (gated on `state.logOpen`, uses `worldBounds()`).
- [x] 1.3 Remove the fixed-width `ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH)` from `drawLogbook()`.
- [x] 1.4 Call `drawLogbookScrim()` in `render()` — NOT alongside `drawTitleScrim()`/`drawShopScrim()` as originally planned (see design.md: that let the title screen's buttons draw on top of the logbook's background and poke through). Instead called right before `drawLogbook()`'s own content, after everything else has drawn, splitting the final clipped block there.

## 2. Verify

- [x] 2.1 `tsc --noEmit` clean, build succeeds.
- [x] 2.2 Resized wider than 16:9, opened the logbook with `L` over the title screen (the exact case that exposed the ordering bug): first attempt showed the title screen's PLAY/THE DOCK buttons bleeding through the logbook's background; after the ordering fix, confirmed via exact `getImageData` sampling across the full canvas width — pure opaque `4,9,15` (`#04090f`) at every point outside the panel content, no bleed-through, no seam at the old boundary.
- [x] 2.3 Nothing else changed (tabs, panel content, other screens) — only the background fill and its position in the draw order.
