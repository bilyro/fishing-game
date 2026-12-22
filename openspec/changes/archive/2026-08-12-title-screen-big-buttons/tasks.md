## 1. Remove the card and old pill-stack constants

- [x] 1.1 In `src/render-panels.ts`, delete `titleCardMetrics()`, `TITLE_CARD_TOP`, `TITLE_CARD_PAD`, `TITLE_CARD_W`, `TITLE_TOGGLE_W`, `TITLE_TOGGLE_H`, `TITLE_TOGGLE_GAP`, `TITLE_TOGGLE_GROUP_GAP`, and the `drawTogglePill()` closure inside `drawTitle()`.
- [x] 1.2 In `drawTitle()`, remove the card fill/stroke draw block.

## 2. Big 3D buttons — PLAY and the location toggle

- [x] 2.1 In `src/render-panels.ts`, add `BIG_BTN_W`, `BIG_BTN_H`, `BIG_BTN_GAP`, `BIG_BTN_TOP`, `BIG_BTN_SHADOW_H` constants (360, 72, 20, 220, 10 per design.md).
- [x] 2.2 Add `playButtonRect()` (drawing-only — no boot.ts hit-test needed, see design.md decision 5) at `BIG_BTN_TOP`, and `locationToggleRect()` stacked directly below it at `BIG_BTN_GAP`, both centered on `cx = CONFIG.VW / 2`.
- [x] 2.3 Add a `drawBigButton(rect, label)` helper implementing the four-layer flat-shaded 3D draw from design.md decision 3: darker base rect, shorter gold face rect, translucent highlight band on the upper face, border + bold dark-brown label text.
- [x] 2.4 In `drawTitle()`, draw the PLAY button with the pulsing alpha the old CTA text used, and the location toggle button with its existing "◀ THE DOCK/REEF ▶" label — both via `drawBigButton()`.
- [x] 2.5 `npm run build` — confirm clean.

## 3. Small icon buttons — How to Play, Settings, Tackle Shop

- [x] 3.1 Add `ICON_SIZE`, `ICON_RADIUS` constants (64, 16) and a `drawIconButton(rect, glyph)` helper reusing `drawHowToPanel()`'s existing badge colors (`rgba(120,200,255,0.16)` fill, `rgba(143,212,255,0.5)` border, `#8fd4ff` glyph).
- [x] 3.2 Rewrite `howToPlayButtonRect()` and `settingsButtonRect()` as small icon rects on the left margin, vertically centered against `playButtonRect()` and `locationToggleRect()` respectively (per design.md decision 4).
- [x] 3.3 Rewrite `titleShopRect()` as a small icon rect on the right margin, vertically centered against `playButtonRect()`.
- [x] 3.4 In `drawTitle()`, draw the three icon buttons via `drawIconButton()` (❓, ⚙, and a shop/bag glyph), and add the `★ ` + `state.coins` readout just below the Tackle Shop icon.
- [x] 3.5 `npm run build` — confirm clean.

## 4. Wire up boot.ts and finish drawTitle()

- [x] 4.1 In `src/boot.ts`, update the imports for `howToPlayButtonRect`/`settingsButtonRect`/`locationToggleRect`/`titleShopRect` — no change needed: function names are unchanged, so boot.ts's existing imports and click-handling logic already work against the new rect shapes.
- [x] 4.2 In `drawTitle()`, keep the combo line and best-catch stats line positioned below the button stack (relative to the new, shorter stack's bottom).
- [x] 4.3 `npm run build` — confirm clean.

## 5. Verification

- [x] 5.1 Visually confirm in a browser: two big gold 3D buttons (PLAY, location toggle) read as chunky/pressable with a visible shadow lip and highlight band, at both the Dock and Reef locations.
- [x] 5.2 Visually confirm the three small icon buttons (❓, ⚙, shop) sit on the margins, are clearly distinct in color/shape from the big buttons, and the coin readout under the shop icon is legible.
- [x] 5.3 Dispatch a precise click at each of the four control rects (How to Play, Settings, Location, Tackle Shop) and confirm each still fires correctly at its new position.
- [x] 5.4 Dispatch a click on the PLAY button's drawn area (with no other overlay open) and confirm it starts a round via the existing generic fallthrough — not a new dedicated hit-test.
- [x] 5.5 Confirm none of the five rects (2 big buttons + 3 icons) overlap each other at either location's label text (e.g. "◀ THE REEF ▶" is not meaningfully longer/shorter than "◀ THE DOCK ▶" in a way that matters here since the label is centered within a fixed-width button, unlike the old auto-sized pill).
