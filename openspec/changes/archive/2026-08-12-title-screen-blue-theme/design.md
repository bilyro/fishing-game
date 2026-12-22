## Context

See proposal.md for motivation. Current state (from `title-screen-big-buttons`):

- `drawBigButton()` draws a four-layer flat-shaded bevel in gold (`#b9852a` base, `#ffdf6b` face, white highlight band, `#8a5f14` border, `#3a2410` text) for both `playButtonRect()` and `locationToggleRect()`. PLAY additionally wraps its draw call in a `ctx.save()/globalAlpha = pulse/ctx.restore()`.
- `howToPlayButtonRect()`/`settingsButtonRect()` sit on the left margin (`ICON_GAP = 24` outside `playButtonRect()`/`locationToggleRect()`'s left edge, vertically centered against each); `titleShopRect()` sits on the right margin, mirroring `howToPlayButtonRect()`. All three are `64×64` (`ICON_SIZE`), drawn by `drawIconButton()` in the existing `rgba(120,200,255,0.16)` fill / `#8fd4ff` glyph pair.
- The info-text block (`titleStackBottom() + 40/64/88`) sits directly below the two-button stack today, since nothing else occupies that space.

## Goals / Non-Goals

**Goals:**
- Recolor the big buttons to a blue/teal bevel using values already in this palette family (the icon buttons' own blue, `#8fd4ff`/`rgba(120,200,255,...)`, scaled up to a solid, more saturated pair for a large button face rather than a small translucent badge).
- Make PLAY and the location toggle visually identical in treatment — same color, same static (non-pulsing) rendering — so they read as one matched pair of controls, not one "special" button and one plain one.
- Move the icon row under the location toggle and give the info-text block more breathing room, in the same additive/chained-offset style every title-screen layout change this session has used.

**Non-Goals:**
- No change to what each control does — same click-handling, same rects (by name), same behavior.
- No new color anywhere else in the game (HUD, shop, logbook) — this palette change is scoped to the title screen's two big buttons only.

## Decisions

**1. Big-button palette: `#2a7a9e` base / `#4db8e8` face / `#1d5870` border, white (`#ffffff`) text.** A darker-to-brighter teal-blue pair, keeping the exact same four-layer bevel structure `drawBigButton()` already has (base → shorter face → highlight band → border/text) — only the five color values change, not the drawing technique. White text replaces the gold treatment's dark brown: a bright blue face has better contrast with light text than dark, the reverse of gold's own light-face/dark-text pairing.

**2. PLAY drops its pulse entirely — `drawBigButton(playButtonRect(), "▶ PLAY")` called directly, no alpha wrapper.** The two buttons already share identical shape/size/color once decision 1 lands; removing the one remaining difference (animation) makes them read as a genuinely matched pair, which is what "PLAY should match the location toggle's style" means here — not a new toggle *behavior*, a shared static *look*.

**3. Icon row: a single horizontal row below the location toggle, ❓ → ⚙ → 🎒 left to right, matching the order named in the request.** `ICON_ROW_GAP = 24` between icons (same spacing value already used elsewhere as a "clear separation" gap), row width `3×64 + 2×24 = 240`, centered on `cx`. Row top sits `24px` below `titleStackBottom()`. This replaces the flanking-the-buttons layout entirely — `howToPlayButtonRect()`/`settingsButtonRect()`/`titleShopRect()` all become row-relative instead of button-relative.
  - *Alternative considered*: keep two icons flanking left and one flanking right, just moved down to flank the (now-widowed) empty space below the buttons. Rejected — the request explicitly says "place under Dock," which reads as one group in one place, not a redistributed flanking layout.

**4. Info-text block gets more margin: leading gap `48px` (from the icon row's bottom, up from `40px` off the button stack directly), and `30px` between each line (up from `24-26px`).** Modest increases, not a redesign of the block's own content — "add more margin" is answered by loosening the existing spacing values, not restructuring what's shown.

## Risks / Trade-offs

- **A blue button on a blue-tinted water background could lose contrast against the scene**, unlike gold, which stood out sharply against the dark navy/green scrim. Mitigation: keep the face color bright/saturated (`#4db8e8`) against the scrim's much darker `rgba(3,10,20,0.72)`/`rgba(4,16,13,0.72)` fill, and confirm visually at both Dock and Reef locations (the two scrims tint slightly differently) rather than assuming one check covers both.
- **Removing PLAY's pulse removes the one animated cue that this is "the button to press"** — mitigated by the fact that its top position, "▶" prefix, and label already carry that signal; the reference layout this session started from (and the location toggle sitting right below it, doing nothing on its own) doesn't rely on animation to read as primary.
- **Six elements now stack vertically (title, tagline, 2 buttons, icon row, text block)** where before the icon row split across two margins — confirm the total height still clears `CONFIG.VH` with room to spare, the same check every prior title-screen layout change has run before calling it done.
