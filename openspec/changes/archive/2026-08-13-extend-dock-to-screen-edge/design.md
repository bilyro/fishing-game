## What moves vs. what stays fixed

The dock/angler are one visual unit, but the rod's actual cast-origin (`CONFIG.ROD_X`/`CONFIG.ROD_Y`) is a separate, gameplay-load-bearing constant used well beyond rendering — `update.ts`'s hook casting physics, `state.ts`'s initial hook position, and `render-hud.ts`'s cast-distance readout all key off it directly. Moving it with the window shape would mean the reachable water range no longer lines up with fish spawn zones (`s.range[0] * CONFIG.VW`, which stay fixed to the 1280-wide world regardless of window shape) — a much bigger, riskier change than what was asked for, and out of scope here.

So the split is:
- **Moves**: the dock sprite's draw position, `ANGLER_POSE.x` (where the angler stands on it).
- **Stays fixed**: `CONFIG.ROD_X`/`ROD_Y`, `ROD_CTRL_X` (the rod-tip/curve's other anchor), and everything in `update.ts`/`state.ts` that reads them.

The rod is already drawn as a curve from the angler's hand to the fixed tip (`drawDock()`'s `ctx.quadraticCurveTo(ROD_CTRL_X, CONFIG.ROD_Y - ROD_CTRL_DY, tip.x, tip.y)`), so a hand position further left just makes that curve longer/shallower — it doesn't break, it just reads as a fisherman standing a bit further back on a longer dock. Verify visually that this still looks reasonable at realistic pillarbox widths (task 4 below).

## Dock/angler position

```ts
// render-scene.ts
function drawAngler(): void {
  ...
  const p = ANGLER_POSE;   // p.x set fresh each frame — see drawDock() below
  ...
}

export function drawDock(): void {
  ANGLER_POSE.x = worldBounds().left + 110;   // was a fixed 110
  drawAngler();
  if (dockSpriteReady()) {
    ctx.drawImage(DOCK_SPRITE, worldBounds().left, CONFIG.WATER_TOP - 34, 300, 91);  // was a fixed 0
  }
  ... // rod curve unchanged — still ends at the fixed tip
}
```
(`worldBounds()` already exists from `extend-backdrop-scene-into-bars`; calling it twice per frame here is cheap, same as it already is in `drawSky()`/`drawWater()`.)

## Escaping the entity clip without breaking draw order

`fix-pillarbox-fish-leak` wraps `drawRain()` through `drawPaused()` in one clip to `(0,0,CONFIG.VW,CONFIG.VH)`, specifically so wandering fish can't leak into the pillarbox. The dock now needs to draw left of that clip's boundary — but it still needs to render *after* fish (so fish don't visually cover the dock) and *before* the line/hook/HUD (so those still draw on top of it), exactly as today's order already has it (`drawFish(); drawDock(); drawLineAndHook(); ...`).

Split the single clipped block into two, with the now-unclipped `drawDock()` sandwiched between them — same total draw order, just the clip toggles off for one call:

```ts
ctx.save();
ctx.rect(0, 0, CONFIG.VW, CONFIG.VH); ctx.clip();
drawRain();
drawFish();
ctx.restore();          // clip lifted

drawDock();              // unclipped — may draw left of virtual x=0

ctx.save();
ctx.rect(0, 0, CONFIG.VW, CONFIG.VH); ctx.clip();
drawLineAndHook();
drawEffects();
drawCastMeter();
drawSteerPad();
drawReelUI();
drawHUD();
drawBanner();
drawTitle();
drawGameOver();
drawShop();
drawUnlockToast();
drawHelp();
drawSettings();
drawLogbook();
drawPaused();
ctx.restore();
```
`drawLineAndHook()` itself needs no change or clip exemption — its coordinates all key off the fixed `CONFIG.ROD_X`/hook position, never off `ANGLER_POSE`, so it never draws outside `[0,VW]` regardless of where the dock/angler are.

## Out of scope

No change to `CONFIG.ROD_X`/`ROD_Y`, fish spawn math, cast-power/distance HUD, or the dock's size — only its (and the angler's) x position.
