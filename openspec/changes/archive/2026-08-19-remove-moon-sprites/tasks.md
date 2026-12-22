## 1. Delete the disliked moon assets

- [x] 1.1 Delete `assets/sky/moon-full.png`, `assets/sky/moon-crescent.png`, `assets/sky/moon-full.jpeg`, `assets/sky/moon-crescent.jpeg`.
- [x] 1.2 Confirm no `.ts` file needed any edit (grep for `moon-full.png`/`moon-crescent.png` string literals — only the two `MOON_SPRITES.*.src` lines in `assets.ts`, unchanged).

## 2. Verification

- [x] 2.1 `npm run build` clean.
- [x] 2.2 Live in-browser check: forced night shows the flat circle fill (no pixel-art moon, no broken-image artifact, no console error) — the pre-`add-moon-phases-night-sky` appearance.
- [x] 2.3 Sun rendering unaffected (untouched code path, not exercised by this deletion).
- [x] 2.4 Star field, including sparkle accents, confirmed unaffected in the same screenshot.
- [x] 2.5 Temp debug hook removed; `grep -n "__state\|__render\|__debug\|__bench" src/*.ts` returns no matches.
