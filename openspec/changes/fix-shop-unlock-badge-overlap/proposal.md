## Why

In the Tackle Shop, once The Reef or the Deep Channel is unlocked, its
"UNLOCKED" badge visually overlaps the card's description text, making both
illegible (reported with a screenshot — the two lines of text sit stacked
almost on top of each other). This is a pure rendering bug: nothing about
unlock state or shop logic is wrong, only where two text draws land relative
to each other.

## What Changes

- Reposition the "UNLOCKED" badge on both the Reef and Deep Channel shop
  cards so it no longer overlaps the card's description line.
- No change to unlock logic, purchase logic, or any other shop card.

## Capabilities

No spec-level behavior changes — this is a pure visual/layout fix, nothing
about what the shop *does* changes, only where two already-correct pieces of
text are drawn. `skip_specs: true` is set in this change's `.openspec.yaml`.

### New Capabilities
(none)

### Modified Capabilities
(none)

## Impact

- **Files**: `src/render-panels.ts` only (`drawShop()`'s Reef/Deep Channel
  card blocks, roughly lines 667-733).
- **Root cause**: the `"UNLOCKED"` text draws at `y + 40` on both cards,
  only 7px above the description text at `y + 47` — close enough for the two
  to visually collide given their font sizes (18 and 13). The *not-yet-
  unlocked* branch of the same card already avoids this: its equivalent
  top-right label ("SPACE to buy" / "not enough coins") draws at `y + 18`,
  a full 29px clear of the description line. The unlocked branch never
  adopted that same vertical separation when the "UNLOCKED" badge was added.
- **No other screens affected** — this exact card layout (title, description,
  right-aligned badge) is only used for these two location-unlock cards.
