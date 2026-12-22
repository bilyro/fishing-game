## Why title/shop's pattern doesn't apply here (corrected mid-design)

The first draft of this change assumed Settings could use the simple early-scrim pattern (like `drawTitleScrim()`/`drawShopScrim()`) since it's phase-gated to `"ready"` only. That's the wrong test. What actually matters is whether anything else draws *after* the scrim's insertion point that the scrim needs to cover. Title/Shop scrims are the base layer for their own mutually-exclusive phase — nothing else draws before their own foreground for that phase, so calling them early is safe. Settings is different: it's a modal *on top of* the title screen, and `drawTitle()` unconditionally draws its buttons/text whenever `state.phase === "ready"`, regardless of whether `state.settingsOpen` is also true. If `drawSettingsScrim()` ran early (before `drawTitle()`'s position in the sequence), `drawTitle()`'s buttons would draw over it and poke through — the exact bug caught (and fixed) for the logbook. Help has the same problem, compounded by being able to open over live gameplay content too (HUD, dock, fish, reel panel — `H` has no phase restriction).

## New scrim functions (`render-panels.ts`)

```ts
export function drawHelpScrim(): void {
  if (!state.helpOpen) return;
  const wb = worldBounds();
  ctx.fillStyle = "#04090f";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}

export function drawSettingsScrim(): void {
  if (!state.settingsOpen) return;
  const wb = worldBounds();
  ctx.fillStyle = "rgba(3, 10, 20, 0.76)";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}
```
`drawHelp()`/`drawSettings()` drop their own `ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH)` lines — replaced by these, not duplicated. Neither has an entrance animation to replicate (unlike the title screen).

## Call site (`render.ts`)

Help and Settings can never both be open — `boot.ts`'s `KeyC` handler requires `!helpOpen` to open Settings, and its `KeyH` handler requires `!settingsOpen` to open Help — so both scrims sit together at the same point `drawLogbookScrim()` already established: after all normal phase content (HUD, dock, title, game-over, shop, unlock toast) has drawn, right before a clip that covers their own (unchanged) content:

```ts
ctx.save(); ctx.rect(0,0,CONFIG.VW,CONFIG.VH); ctx.clip();
drawLineAndHook(); drawEffects(); drawCastMeter(); drawSteerPad(); drawReelUI();
drawHUD(); drawBanner(); drawTitle(); drawGameOver(); drawShop(); drawUnlockToast();
ctx.restore();

drawHelpScrim();
drawSettingsScrim();

ctx.save(); ctx.rect(0,0,CONFIG.VW,CONFIG.VH); ctx.clip();
drawHelp();
drawSettings();
ctx.restore();

drawLogbookScrim();

ctx.save(); ctx.rect(0,0,CONFIG.VW,CONFIG.VH); ctx.clip();
drawLogbook();
drawPaused();
ctx.restore();
```

## Out of scope

`drawGameOver()` has the same fixed-width fill, but — like title/shop — it's the base layer for its own mutually-exclusive phase (`"over"`), so it would get the simple early pattern if it's ever done, not this one. Not touched here.
