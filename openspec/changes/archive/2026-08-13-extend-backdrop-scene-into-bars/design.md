## Computing the visible world range

A small helper, called fresh each frame (cheap — a few divides) from inside `drawSky()`/`drawWater()`, both of which already have `view`/`canvas` in scope:

```ts
function worldBounds(): { left: number; right: number; width: number } {
  const left = -view.offX / view.scale;
  const right = left + canvas.width / view.scale;
  return { left, right, width: right - left };
}
```

On an exact-16:9 window, `offX === 0` and `canvas.width === CONFIG.VW * view.scale`, so this returns exactly `{left: 0, right: CONFIG.VW, width: CONFIG.VW}` — identical to today. On a wider window it extends symmetrically past both edges; on a taller one it's unchanged (the same `offX`-based math independently handles `offY`/vertical letterboxing inside the y-bounds each function already uses, unaffected by this change).

## Per-element changes

**Sky/water gradient fills** — trivial: `ctx.fillRect(0, 0, CONFIG.VW, ...)` → `ctx.fillRect(wb.left, 0, wb.width, ...)`. The gradients themselves are vertical-only (`createLinearGradient(0,0,0,Y)`), so no change needed there.

**Wave line (water surface) and lakebed silhouette** — both already compute height from a continuous function of `x` (`CONFIG.WATER_TOP + sin(...)`, `700 + Math.sin(x*0.01)*10`) that's valid for any `x`, not just `[0,VW]`. Only the loop bounds change: `for (x=0; x<=CONFIG.VW; x+=N)` → `for (x=wb.left; x<=wb.right; x+=N)`, plus the path's start/end points. No new math needed.

**Clouds / caustics** — already wrap via modulo for their drift animation (`(c.x + t*speed) % (CONFIG.VW+260) - 130`). Change the divisor from the fixed `CONFIG.VW` to the live `wb.width`, and shift the result by `wb.left` so the wrapped range covers `[wb.left-130, wb.right+130]` instead of `[-130, VW+130]`:
```ts
const x = wb.left + ((c.x + state.time * c.speed) % (wb.width + 260)) - 130;
```
`drawCaustics()`'s own lakebed-shaped clip path needs the same loop-bound change as the lakebed silhouette above, so caustics can render across the full extended floor.

**Stars** — the only element with no time-based repositioning, so widening the *draw-time* range does nothing; they have to actually exist out there. `placeStars()` (called once at boot, seeded) generates with a wider fixed margin instead of exactly `[0, CONFIG.VW]`:
```ts
const STAR_MARGIN = 480;                       // covers most real pillarbox widths
const spawnW = CONFIG.VW + STAR_MARGIN * 2;
const count = Math.round(STAR_COUNT * spawnW / CONFIG.VW);   // same density as before
for (let i = 0; i < count; i++) {
  STARS.push({ x: rand(-STAR_MARGIN, CONFIG.VW + STAR_MARGIN), ... });
}
```
This is a fixed margin, not tied to the actual current window (stars are placed once at boot, before any resize is known) — generous enough for realistic devices; on an extreme outlier window wider than that, stars simply thin out near the very outer edge, which is a soft, low-visibility degradation (stars are a sparse, low-alpha, night-only effect), not a hard seam.

**Hills silhouette** — the one real shape change. Today it's a hand-placed path with fixed waypoints (`quadraticCurveTo(170,110,340,186)`, etc.) that's only defined for `x` in `[0,1280]` — there's no way to "continue" a fixed set of waypoints past their own endpoints. Replace it with a sampled sine-based height function, same spirit as the wave line:
```ts
function hillY(x: number): number {
  return 178 + Math.sin(x * 0.0083) * 42 + Math.sin(x * 0.021 + 1.7) * 18;
}
```
tuned to roughly match the existing peak/valley range (~110–206) and undulation spacing (~180–380px between features), then sampled every ~25px from `wb.left - HILL_MARGIN` to `wb.right + HILL_MARGIN` and connected with `lineTo` (fine-enough sampling of a low-frequency sine already looks smooth without needing `quadraticCurveTo`). The general "rolling hills" silhouette look is preserved; the exact shape is no longer hand-authored. Verify visually after implementing and retune the constants if the amplitude/period looks off.

## Removing the previous change's `drawBackdropFill()`

`fix-pillarbox-fish-leak` added `drawBackdropFill()` (a separate flat-gradient-only pass over the full canvas, run before the clipped viewport pass) specifically because `drawSky()`/`drawWater()` only painted `[0,VW]`. Now that those two functions paint the full visible width directly, that separate pass is redundant — delete it, and have `render()` just call the real `drawSky()`/`drawWater()` unclipped (before the narrower entity-only clip is applied), instead of calling `drawBackdropFill()` first.

## What stays clipped to the real 1280×720 viewport

Everything currently inside the `render()` clip from the previous change: fish, dock/angler, line/hook, effects, HUD, all panels/overlays. Also NOT extended: light shafts (`drawWater()`'s 5 fixed god-rays — already don't reach the original edges, so no new seam from leaving them), sun/moon (single accent circle), and placed lakebed scenery (rocks/plants, curated content rather than ambient backdrop).
