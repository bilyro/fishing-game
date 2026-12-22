## 1. Detection helper

- [x] 1.1 Add a coarse-pointer/touch detection export in `src/input.ts` (e.g. `isCoarsePointer`), computed once via `window.matchMedia("(pointer: coarse)").matches`.

## 2. Gate the hint text

- [x] 2.1 In `render-hud.ts`'s `drawHUD()`, wrap the `"M mute · H how to play · L logbook"` `text()` call so it's skipped when `isCoarsePointer` is true. Leave the conditions-text line below it (season/night/storm) unconditional, unchanged.

## 3. Verification

- [x] 3.1 `npm run build` compiles clean.
- [x] 3.2 Confirm no circular import was introduced (`input.ts` must not import anything from `render-hud.ts`).
