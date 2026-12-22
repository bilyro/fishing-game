## Why

**Bug**: the COLORBLIND-SAFE COLORS row's blurb still overlaps its OFF/ON pill, even after the earlier fix-settings-blurb-overlap change added a shrink-to-fit font size. Root cause, confirmed by directly measuring the actual canvas font metrics: the blurb string ("Swaps the tier difficulty colors and the reel strain/zone colors for a blue/orange-leaning palette.") measures **585px** at 14px, but the row only has **392px** available before its pill. The shrink-to-fit formula would need to scale down to ~9.4px to fit — below the `SETTINGS_BLURB_MIN_SIZE = 11` floor that fix added — so it clamps at 11px, which still measures ~460px and still overlaps. The other two rows' blurbs (403px and 251px against their own 392px/212px budgets) needed only a mild shrink and stayed above the floor, which is why only this one row was still visibly broken.

**Feature**: there's currently no way to mute just the background music — the "M" key (`audio.muted`) mutes ambience AND every game sound effect (catch, jig, bite, snap, etc.) together, and isn't visible/discoverable in the Settings screen at all. Add a dedicated, persisted "mute music" option that silences only the ambient drone/blips added earlier this session, leaving catch/game sound effects audible.

## What Changes

- Shorten the COLORBLIND-SAFE COLORS blurb to copy that actually fits the available width without needing to hit the shrink floor — verified by direct measurement: "Swaps the tier and reel colors for a colorblind-safe palette." measures 361px against the 392px budget (31px of margin, comfortably above needing any shrink at all). The existing shrink-to-fit mechanism (`settingsBlurbSize()`) stays in place as a safety net for any future copy edit, it just won't be relied on to rescue an already-too-long string.
- Add a fourth Settings row, "MUTE MUSIC" — a simple ON/OFF toggle (same visual pattern as REDUCE SCREEN SHAKE), persisted like the other three settings.
- New `state.settings.muteMusic: boolean`, defaulting to `false`.
- `src/audio.ts`'s ambience system (`scheduleMutePoll()`, `scheduleBlip()`) checks this new flag in addition to the existing master `audio.muted` — either one silences the ambient drone/blips. Regular sound effects (`tone()`, and every `sfx*` function built on it) are gated ONLY by the existing `audio.muted` (the "M" key), unaffected by this new setting — muting music does not mute catch sounds.
- The Settings card grows by one row's worth of height to fit the new row — no other layout change; the card-height formula already sums its row count generically, so this is a one-line change to how many rows it counts, not a rework of the metrics approach.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — no capability spec exists for Settings or audio in this project; a bugfix plus a small, established-pattern settings addition, tracked via `skip_specs: true`)

## Impact

- `src/render-panels.ts`: shortened blurb string (row 0); `SETTINGS_ROW_COUNT` becomes 4; a new `drawSettingsRowLabel(3, "MUTE MUSIC", ...)` + toggle call site in `drawSettings()`.
- `src/audio.ts`: import `state` from `./state` (no circular-import risk — `state.ts` does not import `audio.ts`); `scheduleMutePoll()`/`scheduleBlip()` gain an `|| state.settings.muteMusic` check alongside their existing `audio.muted` check.
- `src/types.ts`/`src/state.ts`/`src/storage.ts`: `muteMusic` added to the `Settings` type, `GameState.settings`'s initializer, `SaveData`, `blankSave()`, `loadSave()`'s defensive validation, and `persist()` — following the exact same pattern the other three settings already use.
- `src/boot.ts`: click-handling for the new toggle rect, same pattern as the other three rows.
