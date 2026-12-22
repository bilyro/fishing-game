## 1. Fix the root cause

- [x] 1.1 In `src/boot.ts`'s `frame()`, clamp `dt` to non-negative: `Math.max(0, Math.min((now - last) / 1000, 0.05))`. Done as specified.
- [x] 1.2 In `src/state.ts`'s `currentSeason()`, make the season-index math safe against a negative `frac` (proper non-negative modulo), as a backstop independent of the `dt` fix. Added `const safeFrac = ((frac % 1) + 1) % 1;` and derived `idx`/`t` from `safeFrac` instead of `frac`.

## 2. Harden the render loop

- [x] 2.1 In `src/boot.ts`'s `frame()`, wrap the `update(dt); render();` pair in a try/catch that `console.error`s the caught exception (with stack) and still falls through to `requestAnimationFrame(frame)`, so no single bad frame can permanently freeze the game. Done; `requestAnimationFrame(frame)` sits after the try/catch, unconditionally reached either way.

## 3. Verify

- [x] 3.1 Reproduced via headless Playwright (Chromium) hitting a fresh `index.html` load through a local `python3 -m http.server`: 0 pageerrors after the fix (was reliably reproducing a `currentSeason`-stack `TypeError` earlier this session before this fix). Also directly verified the try/catch backstop itself by temporarily throwing on frame 5 inside `frame()`'s try block (reverted before finishing) — 0 pageerrors escaped, `console.error` logged the full stack, and screenshots taken before/after the throw show the scenery fish still animating, confirming the render loop kept running past the caught exception. A scoped `git stash` of just `src/boot.ts`/`src/state.ts` was attempted for a literal pre/post diff but reverted them to stale HEAD versions incompatible with the rest of the (already heavily modified, uncommitted) working tree, so that specific approach was abandoned in favor of the above.
- [x] 3.2 Loaded the title screen fresh (screenshot) — sky/water gradient, angler, dock, UI all render normally, no visual regression from the `currentSeason`/`safeFrac` change.
- [x] 3.3 `npm run build` (`tsc --noEmit && esbuild`) — clean, no errors, `js/game.js` 263.0kb.
