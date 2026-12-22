## SCORE/BEST/COMBO ↔ TIME

Both are simple anchor+alignment flips — no size/y changes:

```ts
// SCORE block: x:32 left-aligned  →  x:CONFIG.VW-32 right-aligned
text("SCORE", CONFIG.VW - 32, 48, 18 * hs, "rgba(207,233,255,0.6)", "right", 700);
text(String(state.round.score), CONFIG.VW - 32, 92, 46 * hs, "#ffffff", "right", 800);
text("BEST " + state.best, CONFIG.VW - 32, 122, 18, "rgba(207,233,255,0.55)", "right", 600);
// COMBO: ctx.translate(32, 158) → ctx.translate(CONFIG.VW - 32, 158), align "left" → "right"

// TIME block: x:CONFIG.VW-32 right-aligned  →  x:32 left-aligned
text("TIME", 32, 48, 18 * hs, "rgba(207,233,255,0.6)", "left", 700);
text(String(t), 32, 92, 46 * hs, t <= 10 ? "#ff7a7a" : "#ffffff", "left", 800);
```

## Challenge chips

`CHAL_CHIP.x` moves from a fixed `30` (left edge) to `CONFIG.VW - 30 - 176` (right edge at `CONFIG.VW - 30`, same 176 width) — `chalChipRect()` and `drawChallengeChips()` need no other change, since they already just read `CHAL_CHIP.x`.

The y:330 gap this sits in (between the dock's bottom edge and the steering pad's top edge) was originally chosen for the *left* column specifically because that's where the dock and steering pad both are. On the right column there's no dock and no steering pad — the same y is still clear of the reel panel's new left-side position (see below) and the cast-preview arc (which only ever reaches down to the water's surface, `CONFIG.WATER_TOP = 250`, well above `y:330`, regardless of horizontal position) — so `y:330` stays correct unchanged.

## Reel panel (avoiding the new collision)

`drawReelUI()`'s panel currently spans (derived from `barX = CONFIG.VW - 260`): x `990`–`1230`, y `114`–`616`. Once SCORE/BEST/COMBO (now ending around `x:1248`) and the chips (now `x:1074`–`1250`) move into roughly that same footprint, the panel would sit on top of (or under) them during a fight.

**Revised after visual testing.** The initial plan was a literal mirror to the left (`barX = 80`, giving `panelX ≈ 50`) — but that lands the panel directly on top of `drawDock()`'s sprite (300px wide, starting at the visible left edge), hiding the fisherman for the entire fight. That's worse than the collision it was meant to fix.

Instead, the panel moves to `barX = 360` — just past the dock's right edge, with the same ~30px clearance `panelX = barX - 30` already establishes elsewhere in this file (`panelX = 330`). This keeps the panel fully clear of the dock/angler (visible throughout a fight, unlike the mirrored version), clear of TIME (top-left, narrow) and SCORE/chips (far right), and doesn't need to rely on phase-exclusivity with the steering pad the way the mirrored position would have — it's spatially separate from everything else already.

## Out of scope

The steering pad, the top-center mute/help/logbook text and conditions line, and everything else in `drawHUD()`/`render-hud.ts` not listed above are unaffected.
