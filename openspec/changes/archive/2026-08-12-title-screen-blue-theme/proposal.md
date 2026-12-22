## Why

Follow-up feedback on the title screen from `title-screen-big-buttons`: the info text below the buttons feels cramped, the icon row (How to Play/Settings/Shop) reads better grouped under the location toggle than flanking the buttons on the margins, the two big buttons should move off gold to a cooler blue, and PLAY's pulsing animation should drop in favor of matching the location toggle's static look — the two "read as the same kind of control" rather than one looking special.

## What Changes

- Recolor `drawBigButton()` (▶ PLAY and ◀ THE DOCK/REEF ▶) from the gold/amber bevel to a blue/teal bevel, with white label text (better contrast on blue than the dark-brown text gold needed).
- Remove PLAY's pulsing alpha animation — it now renders exactly like the location toggle: static, same treatment, no visual distinction between the two big buttons beyond their labels.
- Move the three small icon buttons (❓ How to Play, ⚙ Settings, 🎒 Tackle Shop) from flanking the big buttons on the left/right margins to a single horizontal row directly below ◀ THE DOCK/REEF ▶, in that left-to-right order.
- Increase the spacing in the info-text block below the buttons (the "you cannot see them swimming" line, the combo line, and the best-catch stats line) — both the gap leading into it and the gap between each line grow from the current ~24-26px to ~30px, plus the block now also gets the natural extra separation of sitting below the relocated icon row.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — no capability-spec-level behavior changes; see `skip_specs: true` in `.openspec.yaml`)

## Impact

- `src/render-panels.ts`: `drawBigButton()` recolored; PLAY's pulse wrapper removed from `drawTitle()`; `howToPlayButtonRect()`, `settingsButtonRect()`, `titleShopRect()` repositioned into a row below `locationToggleRect()` instead of flanking `playButtonRect()`/`locationToggleRect()`; the `ICON_GAP`-based flanking math replaced with a row-layout equivalent; the info-text block's offsets increased.
- No changes to `boot.ts` click-handling logic — same rect functions, same names, just new positions (the established pattern from the last two title-screen changes).
- No changes to `state.ts`, `update.ts`, or any gameplay logic.
