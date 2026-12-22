## 1. Card background

- [x] 1.1 Replace the flat card fill in `drawGameOver()` with a vertical gradient (`#0d2135` → `#04101c`), same border stroke as today.

## 2. Section dividers

- [x] 2.1 Draw a 1px hairline between "Catches landed" and "Best catch".
- [x] 2.2 Draw a 1px hairline between "All-time best" and "Coins banked".

## 3. Headline glow

- [x] 3.1 Add a soft shadow/glow behind "TIME'S UP", cleared immediately after drawing it.
- [x] 3.2 Add a soft shadow/glow behind the final-score number, cleared immediately after drawing it.

## 4. Coins banked emphasis

- [x] 4.1 Draw a warm rounded chip background behind the "Coins banked" row, behind its text.

## 5. Icons

- [x] 5.1 Prepend a fish icon to the "Best catch" label.
- [x] 5.2 Prepend a coin icon to the "Coins banked" label.

## 6. Verify

- [x] 6.1 `tsc --noEmit` clean, build succeeds.
- [x] 6.2 Load the game, reach the game-over screen (both a skunked round and a round with a landed catch/new record), confirm: no row overlaps a divider or the chip, text stays readable over the gradient/chip, coin-fly animation still tracks correctly, "Press SPACE..." still advances to the shop. (Verified both cases via a temporary `window.__forceGameOver()` debug hook that jumped straight to the game-over phase with realistic/skunked data, since a real 90s round is impractical to sit through in an automated browser session. Hook and the temporarily-shortened `ROUND_SECONDS` test value were both removed/reverted after.)
