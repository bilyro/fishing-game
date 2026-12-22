## Why

The user provided a reference title screen (a mobile game with big glossy 3D rounded buttons for its primary actions and small square icon buttons on the margins for secondary ones) and asked for this game's title screen to adopt that visual language, recolored to this project's own palette. The current title screen (a single center card of thin, uniform pills — see `remove-tournament-daily-and-frame-title`) still reads as flat and low-contrast; a chunkier, more game-like button treatment is a more deliberate visual direction than another pass at spacing/framing.

## What Changes

- Replace the plain pulsing "Press SPACE or tap to start" text with a big glossy 3D "▶ PLAY" button, and give the location toggle ("◀ THE DOCK/REEF ▶") the same big-button treatment — the two primary, most-frequent actions, stacked center, mirroring the reference's stacked primary-button column.
- Recolor the big-button treatment to this project's own gold/amber accent (`#ffdf6b`, already used for coins, best-catch stats, and every highlighted state) rather than the reference's red — with a lighter top highlight band and a darker bottom shadow band to read as a chunky, pressable 3D button.
- Shrink ❓ How to Play and ⚙ Settings to small square icon buttons on the screen's left margin, and the Tackle Shop entry to a small icon button (with its coin balance shown alongside it) on the right margin — mirroring the reference's side-icon placement, in a cooler secondary tone (the game's existing water-blue, `rgba(207,233,255,...)`) that contrasts with the warm gold of the big buttons.
- Remove the translucent card introduced by `remove-tournament-daily-and-frame-title` — the big buttons' own 3D shape carries the visual weight that card was compensating for; keeping both would be redundant.
- The combo line and best-catch stats line stay as plain centered text below the big-button stack, unchanged in spirit.
- No change to how starting a round is actually triggered: tapping anywhere on the title screen (or pressing SPACE) still starts it, same fallthrough as today — the PLAY button is a strong visual affordance for an interaction that already exists, not a new restricted hit-zone.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
(none — no capability-spec-level behavior changes; see `skip_specs: true` in `.openspec.yaml`)

## Impact

- `src/render-panels.ts`: `drawTitle()` rebuilt around two big 3D buttons (center) and three small icon buttons (left/right margins); `titleCardMetrics()`, `TITLE_CARD_TOP`/`PAD`/`W`, and the uniform `TITLE_TOGGLE_*` pill constants removed; new big-button and small-icon-button draw helpers and rect functions.
- `src/boot.ts`: rect imports updated to the new function names; no change to click-handling *logic*, only to which rect functions it tests against (same controls, new shapes/positions).
- No changes to `state.ts`, `update.ts`, `storage.ts`, or any gameplay logic — this is a purely visual rework of the title screen's existing controls.
