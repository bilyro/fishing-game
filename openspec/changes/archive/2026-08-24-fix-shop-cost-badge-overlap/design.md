## Context

See proposal.md - Why. The card layout, top to bottom: title (`y+26`),
badge row (`y+18` or `y+40` depending on which text), description (`y+47`),
inside a 64px-tall card. The `fix-shop-unlock-badge-overlap` change proved
`y+18` is a safe row for a single right-aligned status line — that's what
this fix reuses.

## Goals / Non-Goals

**Goals:**
- Every combination the not-yet-unlocked branch can render — not selected;
  selected+affordable; selected+unaffordable — must keep its text clear of
  the description line.
- Keep the fix localized to this branch; don't touch the now-working
  unlocked branch.

**Non-Goals:**
- Not redesigning the card's visual style or information hierarchy, just
  fixing the collision.
- Not adding a taller card variant — 64px is a deliberate size shared with
  the GO FISHING card in the same row (`shop-layout.ts`'s `shopCardRect()`).

## Decisions

**Combine the cost badge and the sub-label into a single line at `y + 18`**,
instead of two stacked lines. When not selected: just `"★ 350"`. When
selected: `"★ 350 · SPACE to buy"` or `"★ 350 · not enough coins"`, still one
`text()` call, same color logic as today (yellow if affordable, red-ish if
not). This reuses the exact row the unlocked branch's fix already proved
clear of the description text, and removes the second line entirely rather
than trying to fit two lines in a space that's already proven too cramped.

Alternative considered: keep two lines, but shrink both font sizes and
tighten the row gap. Rejected — the card is only 64px tall; two lines at
even a reduced size still leaves little margin for error across different
device pixel ratios/rendering, whereas one line has a wide safety margin.

Alternative considered: move the description text instead of the badge
(e.g. wrap it onto a second, smaller line higher up). Rejected — the
description is the more important, always-shown text; reflowing it around a
conditionally-shown badge is more fragile than fixing the smaller, optional
piece of text.

## Risks / Trade-offs

- [Combined string could feel visually different from the badge-style look
  the "UNLOCKED" state has] → Acceptable: the not-yet-unlocked state was
  never meant to visually match the unlocked one — it's showing a cost plus
  a hint, not a status badge.
- [Localized change, same file/function as the already-fixed unlocked
  branch] → Low regression risk; nothing else reads these draw calls.
