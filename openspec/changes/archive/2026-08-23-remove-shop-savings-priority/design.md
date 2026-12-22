## Context

`state.shopPriority` ("location" | "gear") is read in exactly one place, `shop-layout.ts`'s `recommendedShopCard()`:
```ts
export function recommendedShopCard(): number {
  if (state.shopPriority === "location") {
    if (!state.unlocks.reef) return REEF_INDEX();
    if (!state.unlocks.channel) return CHANNEL_INDEX();
  }
  const i = UPGRADES.findIndex(u => (state.upgrades[u.id] || 0) < MAX_LEVEL);
  return i >= 0 ? i : GO_INDEX();
}
```
This function is used both to draw a recommendation highlight on a shop card (`render-panels.ts:792`) and to set the shop's default cursor position when it opens (`update.ts:142`, `state.shopSel = recommendedShopCard();`). It is NOT purely decorative on the toggle — removing `state.shopPriority` requires deciding what `recommendedShopCard()` does without it, not just deleting a UI element.

## Goals / Non-Goals

**Goal:** the confusing SAVE toggle and the underlying priority *choice* are gone — the player no longer sees or controls this.

**Non-Goal:** not removing the recommendation-highlight feature itself (which card gets nudged/highlighted in the shop) — the user's ask was specifically about the toggle reading as "delete save," not about wanting no recommendation at all. If that assumption is wrong, it's a one-line follow-up (drop the highlight call in `render-panels.ts` and the `state.shopSel = recommendedShopCard()` default-cursor line in `update.ts`).

## Decisions

**`recommendedShopCard()` keeps working, hardcoded to the toggle's default "location first" order.** This was already the default state every player started with (`shopPriority: "location"` in the blank save) — collapsing to just that branch removes the *choice* (what the user asked for) while preserving existing behavior for the common case (recommend the reef/channel unlock until both are bought, then the next non-maxed upgrade). Simpler than introducing a new signal to replace the removed toggle.

## Risks / Trade-offs

- [Risk] If the user actually wanted the whole recommendation-highlight feature gone too, this under-delivers. → Mitigation: explicitly flagged in proposal.md and this file as a judgment call, not a confirmed decision — easy, small follow-up if wrong.
