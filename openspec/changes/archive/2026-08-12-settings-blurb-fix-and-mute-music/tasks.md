## 1. Fix the colorblind row's blurb text

- [x] 1.1 In `src/render-panels.ts`'s `drawSettings()`, replace the COLORBLIND-SAFE COLORS blurb string with "Swaps the tier and reel colors for a colorblind-safe palette." (measured at 361px against its 392px budget — fits without needing any shrink).
- [x] 1.2 Leave `settingsBlurbSize()`/the shrink-to-fit mechanism in place unchanged — it's still a useful safety net, this task only fixes the string that was too long for it.

## 2. New persisted setting: mute music

- [x] 2.1 In `src/types.ts`'s `Settings` interface, add `muteMusic: boolean` (with a doc comment matching the style of the other three fields, explaining it silences ambience only, not SFX).
- [x] 2.2 In `src/state.ts`, add `muteMusic: false` to `state.settings`'s initializer.
- [x] 2.3 In `src/types.ts`'s `SaveData`, `src/storage.ts`'s `blankSave()`, `loadSave()` (defensive `typeof === "boolean"` check, same as `colorblind`/`reduceShake`), and `persist()` — add `muteMusic` following the exact existing pattern for the other two boolean settings.
- [x] 2.4 In `src/audio.ts`, add `import { state } from "./state";` and update `scheduleMutePoll()`'s target-gain calculation and `scheduleBlip()`'s play-condition to check `audio.muted || state.settings.muteMusic` instead of just `audio.muted`. Do NOT change `tone()`'s own `audio.muted` check — sound effects stay gated by the master mute only.

## 3. Fourth Settings row

- [x] 3.1 In `src/render-panels.ts`, change `SETTINGS_ROW_COUNT` from 3 to 4 (the card-height formula already sums `SETTINGS_ROWS_H` generically from this constant, so the card grows automatically).
- [x] 3.2 Add a `drawSettingsRowLabel(3, "MUTE MUSIC", "Silences the background music — catch and game sound effects still play.", ...)` call in `drawSettings()`, computing its `maxBlurbW` the same way rows 0/1 do (against `settingsTogglePillRect(3)`).
- [x] 3.3 Add `drawSettingsToggle(settingsTogglePillRect(3), state.settings.muteMusic)`.
- [x] 3.4 In `src/boot.ts`, wire the new toggle's click handling — find wherever rows 0/1's toggle clicks are currently handled and add row 3 the same way (likely a loop over toggle rows, or one more explicit check — match whatever pattern is already there).

## 4. Verification

- [x] 4.1 `npm run build` — `tsc --noEmit` and esbuild both clean.
- [x] 4.2 Verified with a fresh (localStorage-cleared) state — the exact condition that exposed the original bug: colorblind blurb no longer overlaps, MUTE MUSIC renders as a clean 4th row, card grew correctly to fit, no overflow.
- [x] 4.3 Dispatched precise pointer events at the MUTE MUSIC toggle — `state.settings.muteMusic` flipped to `true`, and persisted correctly across a real page reload (`{colorblind:true, reduceShake:true, hudScale:1, muteMusic:true}`).
- [x] 4.4 Verified colorblind, reduce-shake, and mute-music toggles all flip correctly via precise dispatched clicks (HUD-scale pills and close button already re-verified in the prior change today, unaffected by this one).
- [x] 4.5 Verified "M" still toggles `audio.muted` (false→true) correctly.
