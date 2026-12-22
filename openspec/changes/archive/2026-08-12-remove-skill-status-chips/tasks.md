## 1. Remove the display

- [x] 1.1 Removed the `drawSkillChips();` call from `drawHUD()`.
- [x] 1.2 Deleted `drawSkillChips()`, `skillStatus()`, and the `CHIP`/`chipRect()` constants. Also removed the now-unused imports they alone required (`drawGearIcon`, `SKILLS`, `skillLevel`, `haulBonus`, the `Skill` type). Updated `chalChipRect()`'s comment, which referenced the now-removed chip stack below it.
- [x] 1.3 `state.skillFlash` (state.ts) and its setters (update.ts) left untouched, as planned.

## 2. Verification

- [x] 2.1 `npm run build` — `tsc --noEmit` and esbuild both clean.
- [x] 2.2 Verified with all four skills owned (the exact case from the screenshot): no skill chips render anywhere, dock posts are clean, challenge chips render correctly on their own with no leftover gap.
- [x] 2.3 Verified the shop's skill cards (Chum Slick/Trophy Sense/Iron Grip/Power Haul, all showing MAXED) render correctly, fully unaffected.
