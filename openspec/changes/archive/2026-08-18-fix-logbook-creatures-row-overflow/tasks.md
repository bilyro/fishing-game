## 1. Fix the row-layout math

- [x] 1.1 Replaced the fixed `rowsTop`/`rowsBottom` margins in `drawLogbookCreatures()` with the closed-form derivation from design.md (`TOP = LOGBOOK_BODY_TOP + 42`, `BOTTOM = LOGBOOK_BODY_BOTTOM - 6`, `K = 0.65`, `rowH = min(46, (BOTTOM - TOP) / (maxRows - 1 + 2K))`, `rowsTop = TOP + K * rowH`).
- [x] 1.2 `iconCap = rowH * 1.05` and the rest of the row-drawing logic left unchanged.
- [x] 1.3 Confirmed no other code reads the old `rowsTop`/`rowsBottom` names — the only other `rowsTop` in `render.ts` is a distinct local in `drawLogbookAchievements()`.

## 2. Verify

- [x] 2.1 `npm run build` clean.
- [x] 2.2 In-browser with the real (mostly-uncaught) save: the last silhouette row in each column now sits fully clear of the panel's rounded bottom corner — zoomed screenshot confirmed, versus the pre-fix version where it visibly clipped through.
- [x] 2.3 Verified with the full 33-species roster marked caught, using a temporary in-memory debug hook (`window.__state`/`window.__render`, added to `boot.ts`, never touched `localStorage` so the real save was untouched — confirmed `stats.catches` still `0` in the save afterward) rather than editing the save file directly (a first attempt at that got silently overwritten by the game's own autosave-on-navigate). All 33 real sprite icons — including the just-reprocessed `moray.png`/`reefshark.png` — rendered with clear margin in both the first and last row of both columns. Hook fully removed afterward; confirmed via `grep` for `__state`/`__render`/`__bench` returning nothing, then rebuilt clean.
- [x] 2.4 Shown to the user below.
