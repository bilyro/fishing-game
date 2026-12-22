## Shared bevel helper (`src/render-panels.ts`)

`drawBigButton()` currently hardcodes its blue palette inline. Split the layered-rect drawing (base/face/highlight-band/border) out into an exported, color-parameterized `drawBevelPanel()`, and have `drawBigButton()` call it plus draw its own centered label — this is the exact "chunky 3D button" look the title screen is known for, now reusable for the game-over card's gold panel without copy-pasting the four fillRect/roundRect calls.

```ts
export interface BevelColors {
  base: string; face: string; border: string;
  highlight?: string;   // default rgba(255,255,255,0.30)
  shadowH?: number;     // default 10 (BIG_BTN_SHADOW_H)
  radius?: number;      // default 20
}
export function drawBevelPanel(r: {x,y,w,h}, c: BevelColors): void { ... }
```

`drawBigButton(r, label)` becomes: `drawBevelPanel(r, { base: "#2a7a9e", face: "#4db8e8", border: "#1d5870" })` then its existing centered `text()` call — pixel-identical output to today, just refactored.

## Game-over card (`src/render.ts`)

### New row spacing (card grows from h=456 to h=520)

```
y+70   TIME'S UP
y+150  Final score        (+80 from title, was +64)
y+210  Catches landed     (+60, was +54)
y+240  divider
y+280  Best catch         (+40 from divider, was +26)
y+316  Heaviest ever      (+36, was +30)
y+348  All-time best      (+32, was +26)
y+380  divider
y+400..y+448  Coins banked gold panel (48px tall, was a 34px chip at y+318-352)
y+468  ★ NEW RECORD ★ (conditional, was y+388)
y+h-30 Press SPACE... (footer, was y+h-22)
```

`gameOverCardMetrics()`: `h = 520` (flat, replacing `456`); `y = (CONFIG.VH - h) / 2 - 8` unchanged formula. With `CONFIG.VH = 720`, card spans y=92 to y=612 — still 34px clear of the global phase-prompt pill at `CONFIG.VH - 74` (646), so it can't collide with "SPACE / tap to see the shop" underneath.

### Coins banked — gold bevel panel

Replace the current `rgba(255,223,107,0.08)` tinted `roundRect` with:
```ts
drawBevelPanel({ x: x+34, y: y+400, w: w-68, h: 48 },
  { base: "#b98a1c", face: "#ffdf6b", border: "#7a5510", radius: 14 });
```
then the row's two `text()` calls on top, recolored for contrast against the bright gold face: label and value both dark navy (`#12202f`) instead of the current `rgba(207,233,255,0.7)` label / `#ffdf6b` value — on a gold background, gold-on-gold value text would disappear.

## Out of scope

No stat added/removed/reordered; no change to `bestLandedCatch()`, the coin-fly animation's math (only its start/end `y` anchors move with the row), or the divider/gradient/glow treatment from the previous polish pass (kept, just re-positioned).
