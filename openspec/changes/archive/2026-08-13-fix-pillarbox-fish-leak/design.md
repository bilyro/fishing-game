## Root cause

`boot.ts`'s `resize()` letterboxes/pillarboxes by centering a fixed 1280×720 virtual world inside whatever the actual window is:
```ts
const scale = Math.min(canvas.width / CONFIG.VW, canvas.height / CONFIG.VH);
view.offX = (canvas.width - CONFIG.VW * scale) / 2;
view.offY = (canvas.height - CONFIG.VH * scale) / 2;
```
When the window is wider than 16:9, `offX > 0` and the canvas physically extends past the mapped virtual viewport on both sides. `render()` currently fills that whole physical canvas with `#05080f` once, then draws the sky/water gradients only across `[0, CONFIG.VW]` — so the pillar area stays flat black. Meanwhile `update.ts`'s fish wander logic intentionally allows `f.x` outside `[0, VW]` by a margin (`s.length + 80`, i.e. up to a few hundred px for large species) before turning back or despawning — this is fine when that overshoot falls off the physical canvas edge, but on a wide window it lands inside the now-visible pillar, so fish appear to swim in the black bars.

## Fix

### 1. Extend the backdrop, not the world

Pull the color computation out of `drawSky()`/`drawWater()` into two small helpers so the same colors can paint a full-canvas backdrop *and* the normal in-viewport gradients, guaranteed to match with no seam:

```ts
// render-scene.ts
function skyColors(): { top: string; mid: string; bottom: string } { /* the mixHex/rain/reef/season logic currently inline in drawSky() */ }
function waterColors(): { top: string; mid: string; bottom: string } { /* same, from drawWater() */ }

export function drawBackdropFill(): void {
  // Runs in identity transform, before the scaled/clipped viewport pass —
  // paints the *entire* physical canvas (including any pillarbox area) with
  // the same sky/water colors the clipped viewport draws, so a wide window's
  // side bars read as more sky/water instead of flat black.
  const sky = skyColors(), water = waterColors();
  const horizonY = view.offY + CONFIG.WATER_TOP * view.scale;
  // sky gradient: 0 → horizonY, full canvas width
  // water gradient: horizonY → canvas.height, full canvas width
}
```
`drawSky()`/`drawWater()` change to call `skyColors()`/`waterColors()` instead of repeating the mixing logic, otherwise unchanged (still draw only across `[0, CONFIG.VW]`, still handle stars/sun-moon/waves/caustics/scenery/lakebed themselves).

### 2. Clip everything else to the true viewport

```ts
// render.ts, render()
ctx.setTransform(1, 0, 0, 1, 0, 0);
drawBackdropFill();
ctx.setTransform(view.scale, 0, 0, view.scale, view.offX, view.offY);

ctx.save();
ctx.beginPath();
ctx.rect(0, 0, CONFIG.VW, CONFIG.VH);
ctx.clip();
  ctx.save();               // existing shake-translate scope, unchanged
  // ...shake...
  drawSky(); drawWater(); drawRain(); drawFish(); drawDock();
  drawLineAndHook(); drawEffects(); drawCastMeter(); drawSteerPad();
  drawReelUI(); drawHUD(); drawBanner(); drawTitle(); drawGameOver();
  drawShop(); drawUnlockToast(); drawHelp(); drawSettings();
  drawLogbook(); drawPaused();
  ctx.restore();            // undo shake
ctx.restore();               // undo clip

drawRotatePrompt();          // stays OUTSIDE the clip — see below
```

Canvas clip regions are computed in device space at the moment `clip()` is called and are unaffected by later transform changes, so the small camera-shake translate inside the clip doesn't need any special handling — the clip boundary stays put regardless.

### 3. Keep the rotate prompt full-screen

`drawRotatePrompt()` is already documented as deliberately screen-space, not virtual-space ("in portrait the letterboxed game is only about a quarter of the display, so a prompt drawn inside it would be as small as the problem it is describing") — it resets to identity transform and fills the entire physical canvas. If it stayed inside the new clip, a clip set from the *virtual* viewport's device-space rectangle would still confine it to that small region even after the identity reset, breaking the prompt on portrait phones. Moving its call to after the clip's `ctx.restore()` keeps it exactly as unclipped/full-screen as it is today.

## Out of scope

Fish AI's wander/despawn margin logic (`update.ts`) is untouched — this is a purely visual fix. No change to virtual world size, UI positions, or any gameplay math.
