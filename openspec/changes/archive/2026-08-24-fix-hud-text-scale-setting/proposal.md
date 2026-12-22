## Why

The Settings panel's HUD Text Size control (three steps: 85% / 100% / 120%)
is barely functional in practice: `state.settings.hudScale` is only applied
to 2 of the ~8 text elements the in-round HUD actually draws (the SCORE and
TIME labels/numbers), while BEST, the combo popup, the keyboard hint, the
conditions line, and the logbook icon glyph all stay at a fixed size
regardless of the setting. Reported directly: "in setting hud text size
doesn't work make it functional and when text is big it should fit
correctly" — the second half points at a real, separate problem: the two
elements that *do* scale grow at a fixed screen position with no extra room
reserved for them, so at the largest step the SCORE number can grow wide
enough to encroach on the logbook icon beside it (`logbookHudButtonRect()`'s
clearance was hand-tuned assuming the *unscaled* SCORE width).

## What Changes

- Apply `hudScale` consistently to every text element in the in-round HUD
  (SCORE, BEST, TIME, COMBO, the keyboard-shortcut hint, the conditions
  line, the logbook icon glyph) via one shared helper, instead of two
  call sites remembering to multiply by it individually.
- Make the vertical spacing between stacked HUD elements (SCORE label →
  number → BEST → COMBO; TIME label → number) scale proportionally with
  `hudScale`, so enlarging the text grows the gaps between lines too,
  instead of overlapping fixed-position neighbors.
- Make the logbook icon's reserved clearance next to SCORE scale with
  `hudScale` as well, so a large score number at the largest text-size step
  never crowds the icon.
- Explicitly out of scope: the two session-challenge chips (top-right,
  fixed-size boxes) keep their existing fit-to-width behavior unchanged —
  see design.md for why.

## Capabilities

Pure UI/layout fix — makes an existing settings toggle do what its label
already promises, no new or removed capability. `skip_specs: true` is set.

### New Capabilities
(none)

### Modified Capabilities
(none)

## Impact

- **Files**: `src/render-hud.ts` (the HUD's own draw function and the
  logbook-icon rect it shares with `boot.ts`'s hit-test), and `boot.ts`
  only if the logbook rect's signature needs no change (current plan:
  it doesn't — see design.md).
- **No change** to `HUD_SCALE_STEPS`'s actual values (`[0.85, 1, 1.2]`),
  the settings-panel toggle UI, save/load of the setting, or any other
  screen (shop, logbook, title) — this only touches the in-round HUD's own
  draw path.
