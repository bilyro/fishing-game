## Same pattern as extend-title-shop-scrim

`drawLogbook()` already lives in `render.ts` itself (unlike `drawTitle()`/`drawShop()`, which are in `render-panels.ts`), so this is simpler — no new cross-module export needed beyond importing `worldBounds` into `render.ts`.

```ts
// render.ts
function drawLogbookScrim(): void {
  if (!state.logOpen) return;
  const wb = worldBounds();
  ctx.fillStyle = "#04090f";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}

function drawLogbook(): void {
  if (!state.logOpen) return;
  // Background is drawn by drawLogbookScrim() now, unclipped and ahead of this.
  drawLogbookHeader();
  ...
}
```

**Revised after testing.** The initial plan was to call `drawLogbookScrim()` alongside `drawTitleScrim()`/`drawShopScrim()`, at the very top of `render()`. That broke visibly: the logbook can open over *any* other phase (`KeyL` toggles it regardless of `state.phase`), and its background is specifically meant to paint OVER whatever else the frame already drew — e.g. the title screen's PLAY/THE DOCK buttons. `drawTitleScrim()`/`drawShopScrim()` don't have this problem because they only ever need to sit UNDER their own screen's own foreground content, which is drawn later in the same function by design. Calling `drawLogbookScrim()` that early let it paint before `drawTitle()` ran, so the title buttons then drew on top of the logbook's background and visibly poked through it.

Fixed by keeping `drawLogbookScrim()` unclipped, but moving its call to right before `drawLogbook()`'s own (still-clipped) content — after everything else (`drawTitle()`, `drawShop()`, `drawHelp()`, `drawSettings()`, etc.) has already drawn. This means splitting `render()`'s final clipped block there:

```ts
ctx.save(); ctx.rect(0,0,CONFIG.VW,CONFIG.VH); ctx.clip();
drawLineAndHook(); ... drawHelp(); drawSettings();
ctx.restore();

drawLogbookScrim();   // unclipped, paints over everything drawn above

ctx.save(); ctx.rect(0,0,CONFIG.VW,CONFIG.VH); ctx.clip();
drawLogbook();        // content unchanged, still clipped
drawPaused();
ctx.restore();
```

This preserves the original "logbook covers everything drawn before it" paint order exactly, while still letting the background itself extend past the pillarboxed edge. No entrance animation to replicate (the logbook has none, unlike the title screen).

## Out of scope

`drawHelp()`, `drawSettings()`, `drawGameOver()` have the same fixed-width fill — not touched here, flagged in the proposal for a follow-up if wanted.
