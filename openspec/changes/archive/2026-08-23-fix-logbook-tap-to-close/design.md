## Context

`boot.ts`'s `pointerdown` handler, `if (state.logOpen) { ... }` block (currently around line 179-193):
```ts
if (state.logOpen) {
  const hit = LOGBOOK_TABS.find((tab) => { ... });
  if (hit) { state.logTab = hit; return; }   // tapping a tab switches it, not closes the logbook
  if (state.logTab === "achievements") {
    const chip = rodCosmeticChipAt(v.x, v.y);
    if (chip >= 0) { state.rodCosmetic = ROD_COSMETICS[chip]!.id; persist(); return; }
  }
  return;
}
```
The existing comment on the tab-hit branch ("not closes the logbook") shows this was a deliberate exclusion for tabs specifically — the fall-through `return;` at the end was clearly meant to be the "anything else closes it" case and simply never got that one line.

## Goals / Non-Goals

**Goal:** the final fall-through in this block actually closes the logbook (`state.logOpen = false`), matching `render.ts:75`'s existing hint text exactly.

**Non-Goal:** not changing the tab-switch or achievement-chip behavior, not touching the Android hardware-back-button handling (already correctly closes the logbook — see `App.addListener("backButton", ...)`), not touching the Help overlay's separate, already-working "H or tap to close" (`render-panels.ts:851`) — that one already closes on any tap (confirmed by inspection of `if (state.helpOpen) { input.pressed = true; input.justPressed = true; return; }`, which lets the tap register in update.ts's help-closing logic).

## Decisions

**Change only the final `return;` to `state.logOpen = false; return;`.** The minimal, correct fix — no new state, no new rects, no new hint text (the hint is already right, just not backed by real behavior).

## Risks / Trade-offs

- [Risk] None meaningful — this is strictly additive to what a tap already didn't do (nothing), and every other branch in the same block already returns before reaching this line, so it can't fire when a tab or chip was actually hit.
