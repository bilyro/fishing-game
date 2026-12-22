## Why

Discovered while verifying `fix-shop-unlock-badge-overlap` (archived separately): on The Reef / Deep Channel shop cards, when a card is selected but not yet affordable (or affordable-and-selected), its "★ &lt;cost&gt;" badge and its "SPACE to buy" / "not enough coins" sub-label sit close enough to the card's description text to visually overlap — the same class of bug that change fixed for the "UNLOCKED" badge, just on the not-yet-unlocked branch, which was wrongly assumed to be unaffected.

## What Changes

- Reposition the cost badge and its conditional sub-label on both cards so neither overlaps the description text, in every combination of selected/not-selected and affordable/not-affordable.
- No change to unlock logic, purchase logic, affordability calculation, or any other shop card.

## Capabilities

Pure visual/layout fix, no behavior change. `skip_specs: true` is set.

### New Capabilities
(none)

### Modified Capabilities
(none)

## Impact

- **Files**: `src/render-panels.ts` only (`drawShop()`'s Reef/Deep Channel
  card blocks, the `else` branch — roughly lines 692-699 and 726-733).
- **Root cause**: the cost badge (`"★ " + cost`, font size 20) draws at
  `y + 40`, the same 7px-from-description distance that caused the
  already-fixed "UNLOCKED" overlap. The sub-label ("SPACE to buy" /
  "not enough coins", font size 13) already draws at the safe `y + 18` row —
  it's the badge, not the sub-label, that collides.
- **Constraint the fix has to work within**: both cards are only 64px tall
  (`shopCardRect()`, `shop-layout.ts`) — much shorter than the 118px gear
  cards — so there's very little vertical room to add a third text row.
  Simply moving the badge to `y + 18` (mirroring the "UNLOCKED" fix) isn't
  enough on its own, since that's the same row the sub-label already
  occupies, and both are right-aligned to the same anchor point.
