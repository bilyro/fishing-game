## Sizing the gap to score

SCORE/BEST/COMBO are all right-aligned at `x:CONFIG.VW-32` (`1248`), so their left edge grows leftward as the text gets wider — the big score number (46px font) is the widest line and could plausibly reach ~180px wide for a large multi-digit round score. Reserving a conservative `1060` as score's leftmost extent (with headroom past that estimate) and putting a `24`px gap before the chip's right edge gives:

```
chip right edge = 1060 - 24 = 1036
chip left edge  = 1036 - CHAL_CHIP.w (176) = 860
```

`CHAL_CHIP.x = 860`.

## Vertical position

`CHAL_CHIP.y = 48` — level with the "SCORE" label's own baseline, so the two chips (38px tall, 6px gap) occupy roughly `y:48`–`130`, sitting alongside the score block's `y:32`–`180` span rather than the combo text specifically. Chips are always confined below `y:114` in the old layout because of the reel panel — that constraint no longer applies here since the reel panel already moved off the right side entirely in the previous change (now at `x:330`–`570`).

## Checked for collisions

- **Top-center text** ("M mute · H how to play · L logbook" and the conditions line, both centered on `CONFIG.VW/2`): comfortably narrower than the ~380px gap between it and `x:860`.
- **Reel panel**: now at `x:330`–`570` (previous change) — nowhere near `x:860`–`1036`.
- **SCORE/BEST/COMBO**: see the gap sizing above.

## Out of scope

Chip size, stacking order, styling, and the reel panel's position are unchanged.
