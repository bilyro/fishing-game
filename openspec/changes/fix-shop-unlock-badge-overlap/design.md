## Context

See proposal.md - Why. Both cards' unlocked branch currently draws
`"UNLOCKED"` at `y + 40`, right-aligned, font size 18 — the exact same `y`
the *not-yet-unlocked* branch uses for its cost badge (`"★ " + cost`). That
branch gets away with it because a short cost string ("★ 250") doesn't reach
far enough left to cross the description text starting at `x + 20`.
`"UNLOCKED"` is a longer, wider string at a similar font size, and does reach
into that space.

## Goals / Non-Goals

**Goals:**
- Eliminate the visual overlap on both cards in the unlocked state, in both
  light and dark in-game palettes (the game has no separate theme system,
  but the fix shouldn't be tied to any specific card's current colors).
- Keep the fix minimal and localized — this is a coordinate bug, not a
  layout system problem.

**Non-Goals:**
- Not redesigning the shop card layout, the badge's visual style, or any
  other card type (gear/skill cards don't have this badge at all).
- Not touching the not-yet-unlocked branch — it doesn't exhibit the bug.

## Decisions

**Move `"UNLOCKED"` from `y + 40` to `y + 18`** — the same row the
not-unlocked branch already uses for its top-right sub-label
(`"SPACE to buy"` / `"not enough coins"`), which is proven clear of the
description line (29px of separation, no reported overlap there). This slot
is otherwise unused once a card is unlocked (the sub-label only shows in the
not-yet-unlocked, selected state), so there's no new collision to introduce.

Alternative considered: shrink the description text's max width or reflow it
to leave room for the badge on the right. Rejected — more invasive (would
need to either truncate real copy or add wrapping logic to a spot that
currently assumes a single line), for no benefit over just moving the badge
to the row that's already known to work.

Alternative considered: reduce the "UNLOCKED" font size instead of moving it.
Rejected — doesn't fully solve it (still the same y-position, still close
enough to risk overlap on narrower rendering) and makes the badge less
readable as a badge for no structural fix.

## Risks / Trade-offs

- [Moving the badge up could make it feel visually disconnected from the
  card, since y+18 sits closer to the title row] → Mitigation: this is
  exactly the same vertical rhythm the not-yet-unlocked branch already uses
  successfully for its own top-right text — visually consistent with the
  card's own established pattern, not a new arrangement.
- [Low risk of regression elsewhere] → This block only draws on these two
  cards; no shared helper or other screen references this exact code.
