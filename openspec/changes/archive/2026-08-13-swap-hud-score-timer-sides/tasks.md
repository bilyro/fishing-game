## 1. Swap SCORE/BEST/COMBO and TIME

- [x] 1.1 In `drawHUD()`, move SCORE/BEST/COMBO to `x:CONFIG.VW-32`, `"right"`-aligned (COMBO via its `ctx.translate`).
- [x] 1.2 Move TIME to `x:32`, `"left"`-aligned.

## 2. Move the challenge chips

- [x] 2.1 Change `CHAL_CHIP.x` from `30` to `CONFIG.VW - 30 - 176`.

## 3. Move the reel panel off the right edge

- [x] 3.1 In `drawReelUI()`, change `barX` from `CONFIG.VW - 260` to `360` — initially tried a literal mirror (`80`), but that overlapped the dock/angler (see design.md); `360` clears the dock with the same ~30px margin the file already uses elsewhere.

## 4. Verify

- [x] 4.1 `tsc --noEmit` clean, build succeeds.
- [x] 4.2 Load the game: confirmed SCORE/BEST/COMBO now read from the right edge, TIME from the left edge, and the two challenge chips sit in a mirrored column on the right — nothing overlapping the top-center mute/help/logbook text.
- [x] 4.3 Hooked and started reeling a fish (via a temporary `window.__forceReeling()` debug hook, since triggering a real bite/strike is slow to automate): confirmed the reel panel appears clear of the dock/angler (fisherman stays visible throughout), doesn't overlap SCORE/BEST/COMBO or the chips, and is itself fully readable (species name, weight, points, strain/catch bars). Hook removed after.
- [x] 4.4 Steering pad's phase guard (`"waiting"`/`"sinking"` only) is unchanged by this edit, and the panel's new position doesn't spatially overlap it anyway (`x:330`–`570` vs pad's `x:40`–`176`).
