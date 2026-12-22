## 1. Reposition the chips

- [x] 1.1 Change `CHAL_CHIP.x` from `CONFIG.VW - 30 - 176` to `860`.
- [x] 1.2 Change `CHAL_CHIP.y` from `330` to `48`.

## 2. Verify

- [x] 2.1 `tsc --noEmit` clean, build succeeds.
- [x] 2.2 Load the game: confirmed the two challenge chips now sit immediately left of SCORE/BEST, roughly level with it, no overlap — checked with a longer challenge string ("Land a Brutal-tier fish or ...", truncated with ellipsis as usual).
- [x] 2.3 Confirmed no overlap with the top-center mute/help/logbook text.
- [x] 2.4 Nothing else moved (dock/angler, TIME, steering pad) — only `CHAL_CHIP`'s constants were touched.
