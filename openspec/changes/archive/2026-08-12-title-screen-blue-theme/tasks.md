## 1. Recolor the big buttons and drop PLAY's pulse

- [x] 1.1 In `src/render-panels.ts`'s `drawBigButton()`, change the base fill to `#2a7a9e`, the face fill to `#4db8e8`, the border stroke to `#1d5870`, and the label text color to `#ffffff` (per design.md decision 1). Leave the highlight band and the four-layer draw order unchanged.
- [x] 1.2 In `drawTitle()`, remove the `ctx.save()/globalAlpha = pulse/ctx.restore()` wrapper around the PLAY button — call `drawBigButton(playButtonRect(), "▶ PLAY")` directly, same as the location toggle.
- [x] 1.3 `npm run build` — confirm clean.

## 2. Move the icon row under the location toggle

- [x] 2.1 Add an `ICON_ROW_GAP = 24` constant and a row-layout helper (or inline math) computing the row's top y as `titleStackBottom() + 24`, centered on `cx`, total width `3 × ICON_SIZE + 2 × ICON_ROW_GAP`.
- [x] 2.2 Rewrite `howToPlayButtonRect()`, `settingsButtonRect()`, `titleShopRect()` as the row's three slots, left to right in that order, all at the row's shared `y`.
- [x] 2.3 Remove the now-unused `ICON_GAP` flanking constant and any leftover flanking-specific comments.
- [x] 2.4 `npm run build` — confirm clean.

## 3. More margin in the info-text block

- [x] 3.1 In `drawTitle()`, change the info-text block's anchor from `titleStackBottom()` to the icon row's own bottom y, with a `48px` leading gap (up from the old `40px`).
- [x] 3.2 Increase the gap between each of the three text lines from `~24-26px` to `30px` (i.e. the combo line at `+30` from the first line, the best-catch line at `+60`).
- [x] 3.3 `npm run build` — confirm clean.

## 4. Verification

- [x] 4.1 Visually confirm in a browser: PLAY and the location toggle are visually identical (color, shape, no pulse on either) at both the Dock and Reef locations.
- [x] 4.2 Visually confirm the blue buttons read clearly against both the Dock and Reef scrim tints, with no contrast/legibility issue.
- [x] 4.3 Visually confirm the icon row sits under the location toggle in ❓ → ⚙ → 🎒 order, with the coin readout still legible under the shop icon.
- [x] 4.4 Visually confirm the info-text block reads with visibly more breathing room than before, and the whole stack (title through the best-catch line) still fits within `CONFIG.VH` with room to spare.
- [x] 4.5 Dispatch a precise click at each of the four control rects (How to Play, Settings, Location, Tackle Shop) and confirm each still fires correctly at its new position.
