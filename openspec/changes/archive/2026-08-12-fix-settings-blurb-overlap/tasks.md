## 1. Fit-to-width blurb text

- [x] 1.1 Added `settingsBlurbSize(str, maxW)` mirroring `chalTextSize()`: measures at 14px, shrinks proportionally if too wide, floored at `SETTINGS_BLURB_MIN_SIZE = 11`.
- [x] 1.2 `drawSettingsRowLabel()` now takes `maxBlurbW` and uses `settingsBlurbSize()` for the blurb's font size; the header stays at its fixed 17px.
- [x] 1.3 Each of the three `drawSettingsRowLabel()` call sites in `drawSettings()` now passes its own computed `maxBlurbW` (12px gap short of the relevant pill rect's `x` — `settingsTogglePillRect()` for rows 0/1, `settingsScalePillRect(0)` for row 2).

## 2. Verification

- [x] 2.1 `npm run build` — `tsc --noEmit` and esbuild both clean.
- [x] 2.2 Verified: the COLORBLIND-SAFE COLORS blurb (the one from the screenshot) now ends with a clear gap before the OFF/ON pill, no overlap.
- [x] 2.3 Verified the other two rows render unaffected at their normal size.
- [x] 2.4 Dispatched precise pointer events at all five controls (colorblind toggle, reduce-shake toggle, LARGE pill, close button): all four state changes and the close all worked correctly (one initial miscalculation in my own verification-script coordinates, not a game bug — corrected and reconfirmed).
