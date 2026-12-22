## 1. New scrim functions

- [x] 1.1 Add `drawHelpScrim()` in `render-panels.ts` (gated on `state.helpOpen`, uses `worldBounds()`, opaque `#04090f`).
- [x] 1.2 Add `drawSettingsScrim()` in `render-panels.ts` (gated on `state.settingsOpen`, uses `worldBounds()`, `rgba(3,10,20,0.76)`).
- [x] 1.3 Remove the fixed-width `ctx.fillRect(0, 0, CONFIG.VW, CONFIG.VH)` lines from `drawHelp()`/`drawSettings()`.

## 2. Wire into render() at the correct (late) position

- [x] 2.1 In `render.ts`, close the clip block right after `drawUnlockToast()` (before `drawHelp()`/`drawSettings()` used to sit in it).
- [x] 2.2 Call `drawHelpScrim()` then `drawSettingsScrim()`, unclipped.
- [x] 2.3 Re-open a clip covering `drawHelp()` and `drawSettings()` (their content, unchanged), then continue into the existing `drawLogbookScrim()`/logbook clip as before.
- [x] 2.4 Import `drawHelpScrim`/`drawSettingsScrim` into `render.ts`.

## 3. Verify

- [x] 3.1 `tsc --noEmit` clean, build succeeds.
- [x] 3.2 Resized to 2200x900. Opened Help from the title screen (`?` icon): confirmed via exact `getImageData` sampling across the full canvas width — uniform `4,9,15` (`#04090f`), no seam, no bleed-through.
- [x] 3.3 Started a round, pressed `H` mid-gameplay to open Help over live gameplay (the case that specifically needs the late-ordering fix): confirmed via screenshot the HUD/dock/fish/challenge chips are fully covered, not poking through.
- [x] 3.4 Opened Settings from the title screen (gear icon): confirmed via exact pixel sampling — uniform `8,18,30` across the full width, title screen visibly dimmed underneath through the translucent wash, no seam.
- [x] 3.5 Help and Settings each closed cleanly (`H` toggled Help closed; Settings closed via its own close button) back to whatever was underneath.
