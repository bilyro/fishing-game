## Why

The "TIME'S UP" game-over card works but reads as a flat list of rows — a single flat card fill, uniform label/value styling for both headline stats (final score) and minor ones (heaviest ever), and no visual grouping to separate "how you did this round" from "the record book" from "what you earned". The player asked for a general visual polish pass, not a restructure: same stats, same order, same card position — just make it feel more finished and game-like.

## What Changes

- Card background: replace the flat fill with a subtle vertical gradient for depth (same treatment style as the catch-card export this project already used elsewhere, before that feature was removed).
- Add two thin divider lines to visually group the existing rows into three clusters without moving/reordering any of them: **round result** (Final score, Catches landed) / **records** (Best catch, Heaviest ever, All-time best) / **reward** (Coins banked).
- Give the "Coins banked" row a warm highlighted chip background — it's the payoff line, and currently looks identical in weight to every other row.
- Add a soft glow behind "TIME'S UP" and the final-score number so the headline elements have more presence than the small print.
- Small leading icons on "Best catch" and "Coins banked" for quick scanning (consistent with this project's existing use of plain unicode glyphs for in-canvas icons, e.g. ★ for coins elsewhere in the HUD).
- No changes to: which stats are shown, their order, the card's size/position, or the "Press SPACE..." advance behavior.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — visual restyle of an existing screen, no behavior change; see `skip_specs: true`)

## Impact

- `src/render.ts`: `drawGameOver()` only — background fill, dividers, coin-row background chip, title/score glow, two leading icons. `gameOverCardMetrics()` unchanged (same size/position).
