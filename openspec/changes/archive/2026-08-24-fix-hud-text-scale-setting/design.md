## Context

See proposal.md - Why. `drawHUD()` (`render-hud.ts`) currently multiplies
only 2 of its ~8 `text()` calls by `state.settings.hudScale`, at fixed pixel
Y-positions (48, 92, 122, 158 on the right; 48, 92 on the left) that were
tuned for the unscaled sizes. `text()` itself (`render-scene.ts`) is the
shared primitive for *every* text draw in the whole game — title screen,
shop, logbook, settings, HUD, everything — so `hudScale` can't be baked into
`text()` directly without also scaling menus and panels that have nothing
to do with the "HUD" the setting's label refers to.

## Goals / Non-Goals

**Goals:**
- Every element a player would reasonably call "the HUD" (the in-round
  readouts: SCORE, BEST, TIME, COMBO, the keyboard hint, the conditions
  line, the logbook icon) responds to the setting.
- At the largest step (120%), nothing overlaps or gets crowded — vertical
  gaps between stacked lines, and the logbook icon's clearance from SCORE,
  both grow along with the text instead of staying fixed.

**Non-Goals:**
- Not touching `text()`/`font()` globally — this stays scoped to the HUD's
  own draw function, not every screen in the game.
- Not resizing the two session-challenge chips' fixed boxes (176×38) to
  match — see Decisions below for why they're an explicit exception.
- Not changing what the three steps are (85/100/120%) or the settings-panel
  toggle itself — only what responds to them.

## Decisions

**Add one local `hudText(str, x, y, size, color, align, weight)` helper in
`render-hud.ts`** that multiplies `size` by `state.settings.hudScale` before
delegating to the shared `text()`. Replace every `text()` call inside
`drawHUD()` with `hudText()` (dropping the manual `* hs` that only 2 calls
currently have). This is the same "one helper, not N call sites remembering
to opt in" reasoning this session already applied to `pointInRect()` — the
actual bug here (most elements silently not scaling) is exactly the class of
mistake a shared wrapper prevents from recurring the next time someone adds
a HUD element.

**Turn the hardcoded Y-offsets between stacked lines into `hs`-scaled gaps**,
keeping the *first* line of each column at its current fixed anchor (so the
HUD's top edge doesn't drift) and scaling the gap to each line below it:
- Right column: label (`y=48`, unscaled anchor) → number
  (`48 + 44*hs`) → BEST (`+ 30*hs` more) → COMBO (`+ 36*hs` more).
- Left column: label (`y=48`) → number (`48 + 44*hs`).
These base-gap numbers (44/30/36) are the current fixed deltas (92-48,
122-92, 158-122) — this preserves today's exact 100%-scale layout as the
`hs=1` case, so nothing shifts for a player who's never touched the setting.

**Measure the SCORE number's actual rendered width live (`ctx.measureText`)
in `logbookHudButtonRect()`, instead of any hand-tuned constant.**
*(Revised from this design's original decision — see below.)* The function
now sets the exact same scaled font the SCORE `text()` call uses, measures
`String(state.round.score)`, and derives `rightEdge` from that measured
width plus a fixed 12px gap. This makes the clearance correct **by
construction** for any score length or `hudScale` — the gap between the icon
and the score's real left edge is `12` algebraically, always, not just for
whichever cases happen to get tested.

*What this design originally decided instead, and why it was wrong:* the
first version of this decision scaled the old fixed clearance constant
(`92 * hs`) rather than measuring, reasoning that `logbookHudButtonRect()`
is called from both `drawHUD()` (draw) and `boot.ts`'s pointerdown handler
(hit-test), and a live measurement would supposedly need "the same
measurement machinery" duplicated at both call sites. That reasoning was
flawed: both call sites already just call this one shared function — moving
the measurement inside it costs neither call site anything, they still get
one shared, always-agreeing rect exactly as before. The real flaw in the
scaled-constant approach only surfaced during this change's own verification
(task 4.2): 92px was *already* an admitted approximation for "a normal-length
score, NOT the extreme worst case" (this function's original comment) —
scaling that constant by `hs` reproduces the same shortfall proportionally at
every step rather than closing it, so a 5-digit score overlapped the icon at
every `hudScale`, including the unchanged 100% baseline. Measuring directly
was the correct fix from the start.

**Leave the challenge chips' scaling behavior as-is.** They already use
`hudScale` (as a starting-size hint into `chalFit()`'s fit-to-width shrink,
`render-hud.ts`), and that's a deliberately different job than the other HUD
text: their box is fixed-size specifically so two of them always sit in the
same reserved rectangle regardless of which challenges got picked this
session. Growing that box to match `hudScale` would need to either steal
horizontal room from the gap already budgeted to the (now also
scale-aware) logbook icon, or push the whole chip column, for a secondary,
already-non-overflowing element. Not worth the added layout risk for this
change.

## Risks / Trade-offs

- [Scaling the vertical gaps changes the HUD's total height at 120%] →
  Intentional and required — that's what "text fits correctly when big"
  means. Bottom-most element (COMBO) moving down slightly at 120% is
  expected; verify in tasks.md that it still clears the reel panel below it
  in every phase COMBO can show.
- [`hudText()` only helps future HUD code if people remember to use it
  instead of raw `text()`] → Same trust-the-convention risk any shared
  helper has; mitigated by it being the obvious, already-imported name to
  reach for right next to every other `text()` call in the same function.
