## Context

Current geometry (`src/render-panels.ts`), all in the title screen's virtual-pixel space (1280x720 canvas):

| Control | Rect fn | x | y | w | h |
|---|---|---|---|---|---|
| ⚙ SETTINGS | `settingsButtonRect()` | 1066 | 20 | 168 | 34 |
| 📅 DAILY CATCH | `dailyToggleRect()` | 1116 | 62 | 110 | 44 |
| TOURNAMENT MODE | `tournamentToggleRect()` | 848 | 76 | 260 | 28 |
| THE DOCK (location) | `locationToggleRect()` | 848 | 120 | 260 | 28 |

`dailyToggleRect()`'s own comment says it was fitted into "the one pocket of this crowded corner that is provably still empty at any roster size" — i.e. it was defined in terms of the other three's leftover space, not given its own consistent size. That's the root cause of the inconsistency in the screenshot: three different widths (168 / 110 / 260) and two different heights (34 / 44 / 28) in one visual cluster.

All four rects are read by both the drawing code in `drawTitle()` and by `src/boot.ts`'s `pointerdown` handler (hit-testing) — see proposal.md's Impact section. `locationToggleRect()` anchors 24px above the fixed "WHAT MIGHT BE DOWN THERE" heading (y=172); everything above it in this column has been empty except these four controls.

## Goals / Non-Goals

**Goals:**
- One consistent pill size/style for all four controls.
- Fit the whole cluster in the same vertical budget it already has (roughly y=20 to y=148, ~128px) without encroaching on the heading below or the top of the canvas above.
- Keep each control's existing label text (icon + name + on/off state, plus Daily Catch's date) legible at whatever size is chosen.

**Non-Goals:**
- Changing what any control does, its persisted state, or its keyboard shortcut.
- Redesigning the roster grid, the HOW TO PLAY panel, or anything below y=172.
- A responsive/adaptive layout for other aspect ratios — this screen is already fixed-virtual-resolution like the rest of the game.

## Decisions

**Single vertical column of four identical pills**, top to bottom: SETTINGS, DAILY CATCH, TOURNAMENT MODE, THE DOCK.

- `w = 260` for all four (the width Tournament/Location already use — the widest existing control, so no label needs to shrink to fit).
- `h = 24` for all four (down slightly from Tournament/Location's current 28, to make room for a fourth full-width row in the same vertical budget).
- `gap = 8` between pills.
- Bottom-anchored the same way `locationToggleRect()` already is: the bottom pill's bottom edge stays 24px above the heading (y=148, unchanged from today), and the other three stack upward from there. Top pill lands at y=28 — still comfortably clear of the canvas top (y=0) and matching the existing 46px-margin visual language used elsewhere on this screen.
- A shared `TITLE_TOGGLE_W`/`TITLE_TOGGLE_H`/`TITLE_TOGGLE_GAP` set of constants (or equivalent) replaces each control computing its own size independently, so a fifth control added later sizes itself the same way instead of repeating the "find the leftover gap" pattern `dailyToggleRect()` used.

**Alternatives considered:**
- *2x2 grid* (two half-width columns, two rows): rejected. It would need each pill at ~124px wide, and Daily Catch's label ("📅 DAILY CATCH", plus on/off, plus today's date) is the longest of the four — fitting it at half the current width risks truncation or an unreadably small font, trading one visual problem for another.
- *Keep each control's current width/height, just realign edges*: rejected. It satisfies "aligned" but not "unified" — the proposal specifically asks for one consistent pill look, and the screenshot's core complaint is that these don't look like they belong to the same set.

## Risks / Trade-offs

- **Shrinking height 28→24 may crowd existing label text** → verify each label still reads clearly at h=24 with the current font size before finalizing; drop font size by 1-2px only if needed, on all four uniformly (never just one, or they'd look inconsistent again).
- **Daily Catch's label is the longest of the four and now has less width than before isn't true (it gains width, 110→260) but the same height budget as the others** → this control was previously oversized in one dimension (h=44) to fit two lines; collapsing it to one line (already agreed in proposal.md) at the shared h=24 needs the on/off state and date to read as one short line, e.g. "📅 DAILY CATCH · ON · 8/12" — confirm this fits at w=260 before implementation, same as the other three's existing one-line labels already do.
- **Click hit-testing regression** → since `src/boot.ts` hit-tests these same four rect functions rather than hardcoded coordinates, updating the functions should carry through automatically, but this must be verified by clicking each control after the change (a rect typo would silently make a control unclickable without any build error).
