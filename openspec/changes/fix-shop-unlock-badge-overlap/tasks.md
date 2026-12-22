## 1. Fix the badge position

- [x] 1.1 In `src/render-panels.ts`'s Reef card block, move the `"UNLOCKED"` text draw (currently `rf.y + 40`) to `rf.y + 18`, matching the not-unlocked branch's sub-label row.
- [x] 1.2 In the same file's Deep Channel card block, apply the identical change (currently `ch.y + 40` → `ch.y + 18`).

## 2. Verify

- [x] 2.1 Run the game with both locations already unlocked (or set `state.unlocks.reef`/`state.unlocks.channel` to true for a manual check) and confirm the "UNLOCKED" badge no longer overlaps either card's description text. Verified via a headless-browser screenshot (seeded `localStorage`'s save with both unlocks true) — both cards now show "UNLOCKED" cleanly separated from the description line, no overlap.
- [x] 2.2 Confirm the not-yet-unlocked state (cost badge, "SPACE to buy"/"not enough coins") is unchanged — this fix should only touch the unlocked branch. Confirmed unchanged (diff only touches the `if (rfUnlocked)`/`if (chUnlocked)` branches). **However**, the verification screenshot revealed this branch has its own, separate overlap bug: when a card is selected and unaffordable, "not enough coins" (y+18) and the "★ <cost>" badge (y+40) both sit close enough to the description text (y+47) to visually collide too — the same class of issue this change fixed, just a different branch, not something introduced by this change. Design.md's claim that this branch "doesn't exhibit the bug" was wrong; out of this change's scope by design, flagged to the user as a separate follow-up.
- [x] 2.3 `npm run build` — confirm clean typecheck/bundle. Clean.
