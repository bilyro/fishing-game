## Current layout (unchanged row positions)

```
y+66   TIME'S UP (title)
y+130  Final score           row 1 ─┐ "round result"
y+184  Catches landed        row 2 ─┘
y+232  Best catch            row 3 ─┐
y+262  Heaviest ever         row 4  │ "records"
y+288  All-time best         row 5 ─┘
y+336  Coins banked          row 6 ── "reward"
y+388  ★ NEW RECORD ★ (conditional)
y+h-22 Press SPACE... (footer)
```

No row's `y` changes. This is styling layered on top of the existing positions, not a reflow.

## Concrete treatment

1. **Card background** — replace the flat `rgba(8, 22, 40, 0.95)` fill with a vertical `createLinearGradient(x, y, x, y+h)`: `#0d2135` (top) → `#04101c` (bottom). Border stroke unchanged.

2. **Dividers** — two full-width hairlines inside the card's padding (`x+44` to `x+w-44`), `rgba(190,233,255,0.14)`, 1px:
   - Between "Catches landed" (row 2) and "Best catch" (row 3), at roughly `y+206`.
   - Between "All-time best" (row 5) and "Coins banked" (row 6), at roughly `y+312`.
   These sit in the existing gaps between rows — no row moves to make room.

3. **Title/score glow** — before drawing "TIME'S UP" and the final-score number, set `ctx.shadowColor = "rgba(124,232,255,0.35)"` (title) / `"rgba(255,223,107,0.45)"` (score) and `ctx.shadowBlur = 18`, then draw text as today, then `ctx.shadowBlur = 0` immediately after so nothing else in the card picks up the shadow.

4. **Coins banked chip** — a `roundRect` behind the "Coins banked" row (spanning the card's inner width, ~34px tall, centered on the row's baseline), filled `rgba(255,223,107,0.08)`, stroked `rgba(255,223,107,0.25)` 1px, drawn before the row's text.

5. **Leading icons** — prepend `"🐟 "` to the "Best catch" label string and `"🪙 "` to the "Coins banked" label string (same `text()` call, no layout change since these are left-aligned labels with room to spare before the card's right-aligned values).

## Out of scope

Anything that would move a row, add/remove a stat, or change the card's size/position — the player asked for visual polish only, not a restructure.
