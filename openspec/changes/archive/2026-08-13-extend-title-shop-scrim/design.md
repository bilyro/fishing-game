## Why this needs to move outside the entity clip

`drawTitle()`/`drawShop()` currently run inside `render()`'s `[0, CONFIG.VW]` entity clip. Their scrim fills are the only part of either function that needs to reach past that boundary — everything else they draw (buttons, text, panels) is already centered well inside `[0, CONFIG.VW]` and doesn't need to move. Rather than pull the whole functions out of the clip (which would also need checking against every other overlay that can render during "ready"/"shop", like Help/Settings), only the scrim fill is extracted into its own small function, called from the unclipped section of `render()` alongside `drawSky()`/`drawWater()` — the rest of `drawTitle()`/`drawShop()` stays exactly where it is today, inside the clip.

## `worldBounds()` export

Already exists in `render-scene.ts` (from `extend-backdrop-scene-into-bars`), module-private. Just needs `export` added — no logic change.

## New scrim functions (`render-panels.ts`)

```ts
export function drawTitleScrim(): void {
  if (state.phase !== "ready") return;
  const enterE = clamp(state.titleEnterT / TITLE_ENTER_DURATION, 0, 1);
  const enter = enterE * enterE * (3 - 2 * enterE);
  const wb = worldBounds();
  ctx.save();
  ctx.globalAlpha = enter;
  ctx.fillStyle = state.location === "reef" ? "rgba(4, 16, 13, 0.72)" : "rgba(3, 10, 20, 0.72)";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
  ctx.restore();
}

export function drawShopScrim(): void {
  if (state.phase !== "shop") return;
  const wb = worldBounds();
  ctx.fillStyle = "rgba(3, 10, 20, 0.86)";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}
```

`drawTitleScrim()` replicates `drawTitle()`'s existing `enterE`/`enter` smoothstep fade (reading the same `state.titleEnterT`/`TITLE_ENTER_DURATION`) so the scrim still fades in together with the rest of the title screen — it deliberately skips the buttons' vertical drop-in translate, since a full-bleed color fill has no edges for a few-pixel vertical shift to reveal during the brief (sub-second) entrance. `drawShopScrim()` has no animation, matching `drawShop()` today.

`drawTitle()`/`drawShop()` then drop their own `ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH)` scrim lines — replaced by the calls above, not duplicated.

## Call site (`render.ts`)

```ts
drawSky();
drawWater();
drawTitleScrim();
drawShopScrim();
// ...clip...
```
Both are cheap no-ops outside their own phase, so calling both unconditionally every frame is fine (matches `drawDock()`'s always-called pattern already established here).

## Out of scope

No change to button/panel/text positions, sizes, or the shop's card layout — purely the scrim's width.
