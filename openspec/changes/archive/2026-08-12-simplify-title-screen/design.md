## Context

See proposal.md for motivation. Current state of the pieces this touches:

- **`drawTitle()`** (src/render-panels.ts): a two-column layout built around a 660px-wide HOW TO PLAY panel on the left (`x=46..706`) and a right column centered in the remaining space (`cx = 46 + 660 + (VW-46-660-46)/2 + 8`). Everything else on the right — the four toggle pills, the roster grid, the combo/best-catch stats, the CTA, and (via a separate rect) the TACKLE SHOP button — is positioned relative to that `cx` or relative to the roster's own height (`rosterCaptionY()`).
- **Toggle-pill stack**: four rects (`settingsButtonRect()` → `dailyToggleRect()` → `tournamentToggleRect()` → `locationToggleRect()`), each derived from the one below it, with `TITLE_TOGGLE_GAP=8` between the three session pills and a wider `TITLE_TOGGLE_GROUP_GAP=20` between Settings and Daily Catch (from `title-screen-polish`).
- **Roster** (`drawRoster()` + helpers `titleRosterSpecies()`, `rosterCols()`, `rosterStep()`, `rosterCaptionY()`, plus `ROSTER_SWAY_AMP`/`ROSTER_SWAY_RATE`): used exclusively by the title screen's own roster section — nothing else in the codebase calls any of them (confirmed by grep).
- **Help overlay** (`drawHelp()`): already renders the identical HOW TO PLAY content via `drawHowToPanel((VW-720)/2, 40, 720, "HOW TO PLAY")`, opened by the H key at any time, in or out of a round. This content is not being duplicated by this change, only given an additional, more discoverable entry point.
- **Logbook** (`drawLogbook()`, src/render.ts; `LOGBOOK_TABS`/`LOGBOOK_TAB_LABELS`, src/render-panels.ts): a generic tab shell — `LOGBOOK_TABS` drives the tab bar's draw order, boot.ts's click hit-test, and its ArrowLeft/ArrowRight cycle, all generically. `drawLogbook()` is a simple if/else chain dispatching on `state.logTab` to one drawing function per tab, inside a fixed body area (`LOGBOOK_BODY_TOP=140`, `LOGBOOK_BODY_BOTTOM=700`, `LOGBOOK_LEFT=56`, `LOGBOOK_RIGHT=VW-56`).

## Goals / Non-Goals

**Goals:**
- Reduce the title screen to a single centered column once the two panels it was built around are gone, without inventing a new layout primitive — reuse the existing "each rect derived from the one above/below it" chaining pattern already used by the toggle-pill stack.
- Give "how to play" content two entry points (title-screen button, Logbook tab) with zero new content — both call the existing `drawHowToPanel()` verbatim.
- Delete the roster's now-dead helper functions rather than leaving them unused.

**Non-Goals:**
- No changes to the Help overlay's own content, shape, or the H keybinding.
- No new instructional text beyond what `drawHowToPanel()` already contains.
- No changes to the ambient background scene (water, hills, swimming fish, caustics) — removing the roster grid only removes a foreground UI block; the scene drawn underneath the title's dark scrim is untouched and, if anything, more visible now that less UI sits on top of it.
- Not reworking the Logbook's own visual shell (header, tab-bar styling) beyond adding one more entry to `LOGBOOK_TABS`.

## Decisions

**1. Single centered column, chained top-down.** Replace the two-column `cx` formula with `cx = CONFIG.VW / 2`, and position every remaining element (title, tagline, pill stack, combo/stats lines, CTA, shop button) as a vertical chain — each element's `y` computed from the element above it, the same way `tournamentToggleRect()` is today derived from `locationToggleRect()`. This keeps the one layout idiom this file already uses instead of introducing a second one (e.g. a flex/grid abstraction) for a single screen.

**2. "❓ HOW TO PLAY" joins the pill stack, grouped with ⚙ SETTINGS.** Both are app-level/reference actions rather than session-mode toggles (Daily Catch/Tournament/Location), so the button is drawn with the same `drawTogglePill()` shape and stacked directly above Settings at the tight `TITLE_TOGGLE_GAP`, with `TITLE_TOGGLE_GROUP_GAP` still separating this two-pill group from the three session pills below. This extends the exact grouping concept `title-screen-polish` introduced (rather than inventing a new placement, e.g. a corner icon) and keeps all five controls one consistent stack for click-hit-testing.
  - *Alternative considered*: a small standalone text link near the CTA instead of a pill. Rejected — a plain pill costs no new styling code (reuses `drawTogglePill()` as-is) and reads as more clearly tappable on a touch device than a text link would.

**3. Logbook's new tab reuses `drawHowToPanel()` at its existing 720px width, centered in the body area.** `drawHowToPanel()`'s internal text layout uses fixed pixel offsets from its own `x`, not proportional to `w` — stretching it to the Logbook's full ~1168px body width would just leave dead space on the right, not reflow the text. Center a 720px-wide panel (same width `drawHelp()` already uses) within `LOGBOOK_LEFT..LOGBOOK_RIGHT` instead of inventing a wider layout for this one tab.
  - *Alternative considered*: reflow `drawHowToPanel()` to scale with `w`. Rejected — no other caller needs that, and it would be speculative work for a panel that already reads fine at a fixed width inside a wider frame (exactly how the Help overlay already presents it inside the full VW).

**4. "HOW TO PLAY" is the first Logbook tab, ahead of CREATURES.** `LOGBOOK_TABS` already drives tab order generically (draw order, click order, and Left/Right cycle) with no other code assuming a fixed position, so reordering it costs nothing. Placing orientation content first serves a player opening the logbook for the first time looking for how things work, before the creature-collection tabs.

**5. Delete the roster's dead code outright.** `titleRosterSpecies()`, `rosterCols()`, `rosterStep()`, `rosterCaptionY()`, `drawRoster()`, and `ROSTER_SWAY_AMP`/`ROSTER_SWAY_RATE` are called from nowhere but `drawTitle()`'s own roster section and each other (confirmed by grep across `src/`) — remove them rather than leaving unused code, and update the two comments in `types.ts` that reference `titleRosterSpecies()` by name.

## Risks / Trade-offs

- **A first-time player never sees the controls before their first round** → the old panel was unavoidable; the new button is optional. Mitigation: keep the "❓ HOW TO PLAY" pill visually prominent (same size/weight as every other pill, positioned at the top of the stack, not a small icon in a corner) so it reads as an explicit invitation rather than a hidden feature.
- **Recentering every title-screen rect repeats the click-hit-testing regression class `title-screen-polish` already hit once** (a coordinate shift silently breaking a pointerdown hit test) → same mitigation used there: after implementing, dispatch a precise click at every control's new rect (Settings, How to Play, Daily, Tournament, Location, Tackle Shop) and confirm each one fires, rather than trusting the math alone.
- **`drawHowToPanel()` at 720px may not fit inside the Logbook's 560px-tall body area (`LOGBOOK_BODY_TOP=140` to `LOGBOOK_BODY_BOTTOM=700`)** — `howToPanelHeight()` is content-driven (~490-500px today) and should fit, but the Logbook has no scroll mechanism if it doesn't. Mitigation: verify visually after implementing rather than assuming the estimate; if it overflows, shrink the panel's line spacing is out of scope — instead cap the tab's usable height and confirm before treating this task as done.
