## 1. Fix

- [x] 1.1 In `boot.ts`'s `pointerdown` handler, `if (state.logOpen) { ... }` block: change the final bare `return;` to `state.logOpen = false; return;`.
- [x] 1.2 `npm run build` compiles clean.
- [x] 1.3 Confirm by reading the diff that the tab-switch and achievement-chip branches are unaffected (both still `return` before reaching the changed line).
