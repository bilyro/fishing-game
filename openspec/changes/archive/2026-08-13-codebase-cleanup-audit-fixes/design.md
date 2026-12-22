## drawGameOver()'s scrim — where exactly it needs to sit

`drawGameOver()` only renders during `state.phase === "over"`. What else can be on screen at the same time?
- `drawHUD()`/`drawBanner()`: **yes** — `drawHUD()`'s guard only excludes `"ready"`/`"shop"`, so it (and banner) still render during `"over"`.
- `drawTitle()`/`drawShop()`: no — mutually exclusive phases.
- `drawUnlockToast()`: **yes, and it matters for ordering** — it has no phase guard at all (only checks its own queue), so an achievement unlocked right as a round ends can show over the game-over card. Today it draws *after* `drawGameOver()`, fully on top, undimmed.

So `drawGameOverScrim()` needs to run after `drawHUD()`/`drawBanner()`/`drawTitle()` (to cover them) but *before* `drawGameOver()`'s own card and before `drawShop()`/`drawUnlockToast()` — not lumped in with the "run once, very late" position `drawHelpScrim()`/`drawSettingsScrim()`/`drawLogbookScrim()` use, since that would put the scrim *after* the toast and dim it (a real behavior change from today). Splitting `render()`'s clip block right after `drawTitle()` instead:

```ts
ctx.save(); ctx.rect(0,0,CONFIG.VW,CONFIG.VH); ctx.clip();
drawLineAndHook(); drawEffects(); drawCastMeter(); drawSteerPad(); drawReelUI();
drawHUD(); drawBanner(); drawTitle();
ctx.restore();

drawGameOverScrim();   // unclipped; covers HUD/banner (title can't coexist, harmless either way)

ctx.save(); ctx.rect(0,0,CONFIG.VW,CONFIG.VH); ctx.clip();
drawGameOver(); drawShop(); drawUnlockToast();
ctx.restore();

drawHelpScrim(); drawSettingsScrim();
...
```
This preserves the exact current stacking (toast still draws on top of the game-over card, undimmed) while letting the scrim itself reach the pillarboxed edge.

## drawPaused()'s scrim — needs to cover *everything*

`state.phase` can flip to `"paused"` from almost any other phase (`boot.ts`'s `visibilitychange` handler), and nothing that draws the live world (fish, dock, HUD) is phase-gated against it — so `drawPaused()`'s scrim has the same "must cover whatever's already on screen" requirement as Help, and needs to run *after* everything, including the logbook (if it happens to be open when the tab loses focus — `logOpen` isn't cleared by the pause transition). It's already the last thing drawn today, so this is the simplest of the two:

```ts
drawLogbookScrim();
ctx.save(); ctx.rect(0,0,CONFIG.VW,CONFIG.VH); ctx.clip();
drawLogbook();
ctx.restore();

drawPausedScrim();   // unclipped; after literally everything

ctx.save(); ctx.rect(0,0,CONFIG.VW,CONFIG.VH); ctx.clip();
drawPaused();
ctx.restore();

drawRotatePrompt();
```

Both new scrim functions follow the exact shape every other one already does:
```ts
function drawGameOverScrim(): void {
  if (state.phase !== "over") return;
  const wb = worldBounds();
  ctx.fillStyle = "rgba(3, 10, 20, 0.76)";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}
function drawPausedScrim(): void {
  if (state.phase !== "paused") return;
  const wb = worldBounds();
  ctx.fillStyle = "rgba(3, 10, 20, 0.7)";
  ctx.fillRect(wb.left, 0, wb.width, CONFIG.VH);
}
```
`drawGameOver()`/`drawPaused()` drop their own inline `fillRect` — replaced, not duplicated.

## `withEntityClip()` helper

```ts
function withEntityClip(fn: () => void): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CONFIG.VW, CONFIG.VH);
  ctx.clip();
  fn();
  ctx.restore();
}
```
Replaces all 6 `ctx.save()/rect/clip() ... ctx.restore()` blocks in `render()` (the original 4 the audit found, plus the 2 new ones this change adds for game-over/paused) with `withEntityClip(() => { ... })`.

## Color-parsing dedup

```ts
// sinkColour() — before: 3 lines of parseInt(hex.slice(...)); after:
function sinkColour(hex: string, t: number): string {
  const [r, g, b] = parseColor(hex);
  return "rgb(" + Math.round(lerp(r, 12, t)) + "," + Math.round(lerp(g, 46, t)) + "," + Math.round(lerp(b, 74, t)) + ")";
}
// mixHexAlpha() — same swap, both hexA/hexB extractions replaced with parseColor() calls.
```

## Font-fit-to-width dedup

```ts
// New shared helper (render-hud.ts, or a small shared module both already import from — util.ts):
function fitFontSize(str: string, maxW: number, startSize: number, minSize: number, weight: number): number {
  let size = startSize;
  font(size, weight);
  if (ctx.measureText(str).width <= maxW) return size;
  return Math.max(minSize, size * maxW / ctx.measureText(str).width);
}
```
`settingsBlurbSize()` becomes a one-line call. `chalFit()` calls it for the size, then keeps its own ellipsis-truncation loop for the case even the floored size doesn't fit (settings blurbs never needed that fallback — different enough content lengths that it's never hit today, so not adding it there).

## Doc/comment fixes

`render.ts`'s top comment: `"every full-screen overlay lives here too"` → reworded to something like `"several full-screen overlays without their own dedicated screen file live here too (the logbook, unlock toast, game-over, paused, the rotate prompt) — title/shop/help/settings have their own home in render-panels.ts instead"`.

`chalTextSize()` → `chalFit()` in the two stale comments (`render-hud.ts:299`, `render-panels.ts:822`).
