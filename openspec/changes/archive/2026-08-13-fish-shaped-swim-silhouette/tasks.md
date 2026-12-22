## 1. Fish-shaped silhouette in `drawShadow()`

- [x] 1.1 In `drawShadow()` (`render-creatures.ts`), replace the ellipse draw with the tail wedge + `swimPath(L, H, body, amp, PROFILE.fish)` body. No dorsal fin, no per-shape profile selection, no idle-wobble rotation (per design.md's decisions).
- [x] 1.2 Confirm `swimPath` and `PROFILE` (already defined earlier in the file, currently only used by `drawCreature()`) are in scope for `drawShadow()` — same module, no new imports needed. (Confirmed — both are plain module-level functions/consts in `render-creatures.ts`, no import changes required.)
- [x] 1.3 Confirm every other per-frame effect is untouched: `effectiveL()` sizing, heading orientation, depth-fade alpha, Phantom tint, golden glow, spook flinch-scale, crab-dance suppression. (All untouched — same lines above the replaced block, in the same order.)
- [x] 1.4 `npm run build` — confirm clean. (Clean; bundle 226.3kb → 226.5kb, expected small increase from the tail-wedge path.)

## 2. Verification

- [x] 2.1 Visual check in the browser: every swimming species (fish-shaped and non-fish-shaped alike — trout, ray, crab, jelly, squid, puffer) now shows the same tapered fish-body-plus-tail silhouette, clearly reading as "a fish" rather than a blob, still identical in shape across species. (Confirmed with 10 species side by side — minnow, trout, puffer, marlin, tigershark, abyssal_leviathan, ray, crab, jelly, squid — every one shows the same tapered body + tail, only size differs.)
- [x] 2.2 Confirm the tail motion looks connected to the body (not disjointed) — `tailY`/`amp` phase-locked with `swimPath()`'s own wave. (Confirmed in the same screenshot — the tail sits flush against the body's tapered rear, no gap or misalignment.)
- [x] 2.3 Confirm size scaling is still correctly ordered across a spread of species. (Same screenshot — correctly-ordered progression, `effectiveL()` untouched.)
- [x] 2.4 Confirm no dorsal fin appears for any species (shark/marlin/tigershark included). (Confirmed — tigershark and marlin both show a plain tapered body + tail, no fin.)
- [x] 2.5 Confirm the full-color reveal is unaffected. (Pixel-diff, not color-frequency sampling: biting-vs-no-fish showed 81,354 differing pixels in a 600×600 sample, reeling-vs-no-fish showed 34,809, and biting-vs-reeling showed 84,005 — confirms both states draw substantial, genuinely different content.)
- [x] 2.6 Confirm golden glow, Phantom tint, and spook flinch still read correctly against the new shape. (Screenshot with 4 trout side by side: golden shows a clear warm halo, Phantom reads visibly darker/bigger, flinch shows a visibly squeezed/widened body compared to normal — confirmed via zoomed crops of each.)
- [x] 2.7 Remove any temporary debug hook added for verification from `boot.ts`; confirm via `grep -n "__debug" src/boot.ts` returning nothing.
- [x] 2.8 Stop any local verification server started for this change.
