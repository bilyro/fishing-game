## 1. Shared layout constants

- [x] 1.1 In `src/render-panels.ts`, add shared constants for the title-screen toggle column: width 260, height 24, gap 8 (e.g. `TITLE_TOGGLE_W`, `TITLE_TOGGLE_H`, `TITLE_TOGGLE_GAP`), plus the shared column x (currently `cx - 130` in `locationToggleRect()`) and the bottom anchor y (148, i.e. 24px above the y=172 heading).

## 2. Rect functions

- [x] 2.1 Rewrite `locationToggleRect()` to use the shared constants, keeping its bottom edge at y=148 (unchanged from today).
- [x] 2.2 Rewrite `tournamentToggleRect()` to sit directly above it using the shared gap, instead of deriving from `locationToggleRect()`'s own (soon-to-change) height inline — keep the existing "derive from the pill below it" pattern, just with the new shared height/gap.
- [x] 2.3 Rewrite `dailyToggleRect()` to sit directly above `tournamentToggleRect()`, same width/height as the other three — remove the "leftover gap" sizing logic entirely (the width/height no longer depend on `settingsButtonRect()`'s position).
- [x] 2.4 Rewrite `settingsButtonRect()` to sit directly above `dailyToggleRect()`, same width/height as the other three, right edge aligned with the shared column (not the `CONFIG.VW - 46` right-margin alignment it uses today).
- [x] 2.5 Update or replace each function's comment block — several currently described the old "empty pocket" reasoning (especially `dailyToggleRect()`'s and `settingsButtonRect()`'s); rewritten to describe the new stacked-column layout.

## 3. Drawing code

- [x] 3.1 In `drawTitle()`, all four controls now draw through one shared `drawTogglePill()` helper (background fill, border, `h/2` corner radius, font) instead of four separate, drifting draw blocks.
- [x] 3.2 Condensed Daily Catch's label to one line: "📅 DAILY CATCH · ON · 8/12" / "📅 DAILY CATCH · OFF", replacing its old two-line layout.
- [x] 3.3 Standardized all four labels to 14px (down from a mix of 11/14/15/16px) as part of the shared `drawTogglePill()` helper — verify legibility in task 4.2 below.

## 4. Verification

- [x] 4.1 `npm run build` — `tsc --noEmit` and esbuild both clean.
- [x] 4.2 Visually confirmed in browser: all four pills render at identical width/height/style, stacked with no overlap, no clipping at the canvas top or into the heading. Checked both dock (25 species, 7 cols) and reef (31 species, 8 cols) roster sizes — cluster geometry is independent of roster size, as expected, and nothing else shifted.
- [x] 4.3 Dispatched precise pointer events at each of the four rects' centers (computed from `view.scale`/`view.offX`/`view.offY`, not eyeballed): location → `"reef"`, tournament → `true`, daily → `true`, settings → `settingsOpen: true` (confirmed via screenshot of the opened overlay). All four still do exactly what they did before.
- [x] 4.4 Confirmed via a real page reload: `location`/`tournamentMode`/`dailyMode` all reset to their session-only defaults as before; `settings` retains its shape. No change to `state.ts`/`storage.ts` was made — persistence behavior is untouched.
