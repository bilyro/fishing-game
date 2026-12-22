## Context

See proposal.md for the reference image and motivation. Current state (from `remove-tournament-daily-and-frame-title`):

- `drawTitle()` draws a translucent card (`titleCardMetrics()`) containing three uniform thin pills (❓ HOW TO PLAY, ⚙ SETTINGS, ◀ THE DOCK/REEF ▶ — all `TITLE_TOGGLE_W×H = 260×24`, drawn by one shared `drawTogglePill()` closure), a combo/best-stats text block, a plain pulsing "Press SPACE or tap to start" text line, and a separate `titleShopRect()` button below the card.
- Starting a round is triggered generically: `update.ts`'s `state.phase === "ready"` branch calls `startRound()` on any consumed press that isn't a hit on a specific control rect (Settings/How to Play/Location/Tackle Shop) — a tap anywhere else on the title screen already starts the round today. This fallthrough is untouched by this change.
- `boot.ts`'s pointerdown handler tests each control's rect directly, imported by name from `render-panels.ts` — swapping a rect's shape/position only requires updating what that function returns, not the click-handling logic around it.

## Goals / Non-Goals

**Goals:**
- Give the title screen's two most-frequent actions (starting a round, switching location) the reference's chunky, glossy 3D button treatment, recolored to this game's own gold accent (`#ffdf6b`) instead of the reference's red.
- Move the three secondary controls (How to Play, Settings, Tackle Shop) to small icon buttons on the screen's margins, in a cooler secondary tone, mirroring the reference's icon placement and creating the same warm/cool visual contrast the reference has between its red buttons and green icons.
- Reuse an existing color pair already established in this file (`drawHowToPanel()`'s numbered step badges: `rgba(120,200,255,0.16)` fill, `#8fd4ff` glyph) for the small icons, rather than inventing a new palette entry.

**Non-Goals:**
- No change to what triggers starting a round, opening Settings/Help, or navigating to the shop — only how those controls are drawn and shaped. `boot.ts`'s click-handling logic is untouched beyond importing the new rect functions.
- No true 3D rendering (WebGL, shaders) — the "3D" look is a flat-shading illusion: a darker base shape, a shorter, brighter face rect on top of it (leaving a colored "shadow lip" below), and a translucent highlight band near the top.
- Not reworking the combo/best-catch stats text block — it stays plain centered text below the button stack, as it is today.

## Decisions

**1. Remove the card; the big buttons carry the visual weight instead.** `titleCardMetrics()` and its supporting constants (`TITLE_CARD_TOP`/`PAD`/`W`) are deleted outright. The reference has no card behind its buttons — the buttons' own chunky shape and color is what reads as "not empty," and keeping a card behind them here would be redundant, fighting the new buttons for visual attention instead of framing them.

**2. Two big buttons, stacked center: ▶ PLAY, then the location toggle.** `BIG_BTN_W×H = 360×72`, `BIG_BTN_GAP = 20`, first button top at a fixed `BIG_BTN_TOP = 220` (analogous to the old `TITLE_CARD_TOP` anchor — a fixed screen-relative constant, not vertical-centering on `VH`, so it can never collide with DOCKSIDE/the tagline above it regardless of stack height). PLAY is drawn first/top since it's the single most important action; the location toggle sits directly below it. Both use the identical gold treatment — the reference's three big buttons (Play/Shop/Stats) are all the same red, so there's no basis here for giving one a different color from the other.

**3. The "3D" button draw order, bottom to top:**
   1. A base rounded-rect the button's full `w×h`, filled with a darker bronze shadow tone (`#b9852a`) — this is what shows as the visible "lip" once the face rect above is drawn shorter.
   2. A face rounded-rect, same `x`/`y`/`w` but `h - BIG_BTN_SHADOW_H` (10px shorter), filled with the game's existing gold accent (`#ffdf6b`) — the shorter face leaves the base's bottom 10px showing as a colored shadow band, the classic flat-shaded "chunky button" trick.
   3. A translucent white highlight band (`rgba(255,255,255,0.30)`) across the face's upper ~40%, clipped to the face's own rounded shape — suggests a glossy top reflection without a real gradient/shader.
   4. A `3px` darker bronze border (`#8a5f14`) around the base shape, and the label text, bold (weight 800), in a dark brown (`#3a2410`) rather than white — dark-on-gold reads with better contrast here than the reference's white-on-red, so no separate text drop-shadow/outline is needed for legibility.
  - *Alternative considered*: a real linear gradient fill for the glossy look. Rejected — this codebase's existing button/pill drawing (`drawTogglePill()`, shop cards, etc.) is entirely flat fills and strokes; a gradient would be the first of its kind here for one button style, more visual-code surface area for a look the flat-shaded trick already achieves close enough to convincingly.

**4. Small icon buttons: `64×64`, rounded corners (`radius 16`), reusing `drawHowToPanel()`'s existing badge colors** (`rgba(120,200,255,0.16)` fill, `rgba(143,212,255,0.5)` 2px border, `#8fd4ff` glyph) instead of a new color. ❓ How to Play and ⚙ Settings sit on the left margin, each vertically centered against its nearest big button (How to Play beside PLAY, Settings beside the location toggle) — flanking the button it's thematically closest to (reading the instructions before your first play; the accessibility settings living beside the "session" control). The Tackle Shop icon sits on the right margin, beside PLAY, with the player's coin balance (`★ ` + `state.coins`) drawn as a small text readout just below it — the shop icon shrinks to match the other two, but the coin count they lose from the old labeled pill still needs a visible home, and directly under the icon that opens the shop is the most legible place for it.
  - *Alternative considered*: keep the Tackle Shop button as a wider labeled pill instead of shrinking it to match the other two icons. Rejected — a single differently-shaped control among three otherwise-matching icon buttons would look like an inconsistency, not a deliberate choice, undermining the "small icon buttons" language borrowed from the reference.

**5. No change to click-handling logic, only to rect shapes/positions.** `boot.ts` already tests each control (Settings, How to Play, Location, Tackle Shop) via its own named rect function and falls through to `startRound()` for everything else — this change only updates what each rect function returns (new `x`/`y`/`w`/`h` for the new button/icon shapes) and adds no new rect for PLAY itself, since a tap on PLAY's drawn area already falls through to the existing generic tap-to-start behavior with no rect needed to claim it.

## Risks / Trade-offs

- **A flat-shaded "fake 3D" button can look cheap/janky if the shadow lip is too thick or thin, or the highlight band too strong** → keep the shadow lip small (10px against a 72px-tall button, ~14% of the height) and the highlight subtle (30% opacity white), and confirm visually after implementing rather than assuming the numbers read well — this is exactly the kind of thing that's obvious once on screen but hard to judge from numbers alone.
- **Losing the Tackle Shop pill's inline "★ coins" label could make the coin balance less visible** than it was as part of a wide labeled button → mitigated by decision 4's coin readout directly under the shop icon, in the same gold accent color already used for coins elsewhere, so it's still legible at a glance without needing the old pill's width.
- **Small icon buttons at 64×64 need to stay comfortably tappable on touch devices** (this project's existing `CONFIG.MIN_TOUCH_PX` convention for touch targets) → 64px already comfortably clears typical minimum-touch-target guidance; confirm against `CONFIG.MIN_TOUCH_PX` specifically while implementing rather than assuming 64 is enough by inspection alone.
