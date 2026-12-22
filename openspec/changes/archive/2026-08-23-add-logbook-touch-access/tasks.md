## 1. Title screen icon

- [x] 1.1 Widen `iconRowLeft()`'s row-width math (`render-panels.ts`) from 3 to 4 icons.
- [x] 1.2 Add `logbookButtonRect()` (4th slot, chained off `titleShopRect()` the same way the existing three chain off each other) and draw it via the existing `drawIconButton()` with a 📖 glyph.
- [x] 1.3 Wire it in `boot.ts`'s `pointerdown` handler, inside the `state.phase === "ready"` block, same "swap and return" shape as the ❓/⚙ checks: sets `state.logOpen = true; state.logTab = "creatures";` (matching the existing `KeyL` handler's behavior) and returns.

## 2. Gameplay icon

- [x] 2.1 Draw a small tappable logbook icon in `drawHUD()` (`render-hud.ts`), positioned to not collide with the score/clock/challenge-chip/reel-panel clearances already documented in that file — add the same style of clearance comment.
- [x] 2.2 Wire its hit-test in `boot.ts`'s `pointerdown` handler, gated to live-gameplay phases, inserted before the generic `padHit`/`input.pressed` fallthrough at the end of the handler. Implemented as `state.phase !== "ready"` rather than the literal `state.phase !== "ready" && state.phase !== "shop"` from the plan — the "shop" branch above always returns, so TypeScript's control-flow narrowing had already eliminated "shop" from `state.phase`'s type by this point, and the redundant comparison is a compile error (TS2367). Behavior is identical.

## 3. Verification

- [x] 3.1 `npm run build` compiles clean.
- [x] 3.2 Confirm both new rects follow the "one rect shared by drawing and hit-testing" pattern (no duplicated coordinate math between the draw call and the hit-test).
